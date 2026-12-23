import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { site } from "@/data/site";
import { mailConfigured, sendMail, sendMailResult } from "@/lib/mail";
import { NEWSLETTER_TOPIC_IDS } from "@/lib/newsletter";
import { sb } from "@/lib/supabase-rest";

/**
 * Newsletter issues are Markdown files in /content/newsletter. Each starts with a small header:
 *
 *   ---
 *   subject: The subject line
 *   preview: The grey preview text shown beside the subject in an inbox
 *   date: 2026-12-21          (the first morning you get the approval email)
 *   article: article-slug     (optional: the post in /content/writing that {{article_link}} opens)
 *   topics: articles          (who gets it: blog, articles or both, separated by commas)
 *   ---
 *
 * Nothing is sent to subscribers until you approve it from the morning email.
 */

const DIR = path.join(process.cwd(), "content", "newsletter");
const TIME_ZONE = "Africa/Lagos";
const MAX_ATTEMPTS = 3;
const STALE_MS = 30 * 60_000;

export interface IssueFile {
  slug: string;
  subject: string;
  preview: string;
  date: string;
  article: string | null;
  topics: string[];
  body: string;
}

export type IssueStatus = "pending" | "sending" | "sent" | "discarded";

export interface IssueRow {
  slug: string;
  subject: string;
  status: IssueStatus;
  approve_token: string;
  last_notified_at: string | null;
  approved_at: string | null;
  sent_at: string | null;
  sent_count: number;
  failed_count: number;
}

interface Recipient {
  id: string;
  email: string;
  unsubscribe_token: string;
}

interface Delivery {
  subscriber_id: string;
  status: "sending" | "sent" | "failed";
  attempts: number;
  updated_at: string;
}

const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Today's date (YYYY-MM-DD) in Lagos, so "9AM" and "due today" mean your morning, not the server's. */
export const todayInLagos = () => dayFormat.format(new Date());

/* ───────────────────────────── issue files ───────────────────────────── */

function parse(raw: string) {
  const match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  let body = raw;
  if (match) {
    for (const line of match[1].split("\n")) {
      const i = line.indexOf(":");
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    body = match[2];
  }
  return { meta, body: body.trim() };
}

function load(file: string): IssueFile | null {
  try {
    const { meta, body } = parse(fs.readFileSync(path.join(DIR, file), "utf8"));
    if (!meta.subject || !meta.date || !body) return null;
    const topics = (meta.topics ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter((t) => NEWSLETTER_TOPIC_IDS.includes(t));
    return {
      slug: file.replace(/\.md$/, ""),
      subject: meta.subject,
      preview: meta.preview ?? "",
      date: meta.date,
      article: meta.article || null,
      topics: topics.length ? topics : NEWSLETTER_TOPIC_IDS,
      body,
    };
  } catch {
    return null;
  }
}

export function listIssueFiles(): IssueFile[] {
  let files: string[] = [];
  try {
    files = fs.readdirSync(DIR).filter((f) => f.endsWith(".md"));
  } catch {
    return [];
  }
  return files
    .map(load)
    .filter((i): i is IssueFile => !!i)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getIssueFile(slug: string): IssueFile | null {
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(slug)) return null;
  return load(`${slug}.md`);
}

/* ───────────────────────────── rendering ───────────────────────────── */

/** The link readers get: the article opening in its own sheet over the desktop. */
export const articleLink = (issue: IssueFile) =>
  issue.article ? `${site.url}/read/${issue.article}` : site.url;

const fillTokens = (issue: IssueFile) =>
  issue.body
    .replaceAll("{{article_link}}", articleLink(issue))
    .replaceAll("{{site_url}}", site.url);

/** Email clients ignore most stylesheets, so the styling goes inline on each element. */
function styleHtml(html: string) {
  return html
    .replace(
      /<p>/g,
      '<p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#1d2a30;">',
    )
    .replace(
      /<a /g,
      '<a style="color:#8a5a00;text-decoration:underline;font-weight:600;" ',
    )
    .replace(/<strong>/g, '<strong style="color:#0f1b20;">')
    .replace(
      /<ul>/g,
      '<ul style="margin:0 0 16px;padding-left:22px;font-size:16px;line-height:1.65;color:#1d2a30;">',
    )
    .replace(
      /<ol>/g,
      '<ol style="margin:0 0 16px;padding-left:22px;font-size:16px;line-height:1.65;color:#1d2a30;">',
    )
    .replace(
      /<h2>/g,
      '<h2 style="margin:24px 0 10px;font-size:20px;line-height:1.3;color:#0f1b20;">',
    )
    .replace(
      /<hr>/g,
      '<hr style="border:none;border-top:1px solid #e4ddcc;margin:24px 0;">',
    );
}

export function renderBodyHtml(issue: IssueFile) {
  return styleHtml(
    marked.parse(fillTokens(issue), { async: false, gfm: true }) as string,
  );
}

export function renderEmailHtml(
  issue: IssueFile,
  opts: { unsubscribeUrl?: string } = {},
) {
  const footer = opts.unsubscribeUrl
    ? `You're receiving this because you subscribed to ${escapeHtml(site.newsletter.name)}.<br><a href="${opts.unsubscribeUrl}" style="color:#6b6558;">Unsubscribe</a>`
    : `You're receiving this because you subscribed to ${escapeHtml(site.newsletter.name)}.`;

  return `<!doctype html><html lang="en"><body style="margin:0;padding:0;background:#f3efe6;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(issue.preview)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3efe6;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<tr><td style="height:6px;background:#f2b632;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:22px 32px 0;font-size:14px;font-weight:700;color:#0f1b20;">${escapeHtml(site.newsletter.name)}</td></tr>
<tr><td style="padding:18px 32px 8px;">${renderBodyHtml(issue)}</td></tr>
<tr><td style="padding:16px 32px 28px;border-top:1px solid #e4ddcc;font-size:12px;line-height:1.6;color:#6b6558;">${footer}<br><a href="${site.url}" style="color:#6b6558;">${escapeHtml(site.url.replace(/^https?:\/\//, ""))}</a></td></tr>
</table>
</td></tr></table></body></html>`;
}

export function renderEmailText(issue: IssueFile, unsubscribeUrl?: string) {
  const plain = fillTokens(issue)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1: $2")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1");
  return `${plain}\n\n--\nYou're receiving this because you subscribed to ${site.newsletter.name}.${unsubscribeUrl ? `\nUnsubscribe: ${unsubscribeUrl}` : ""}\n`;
}

/* ───────────────────────────── database ───────────────────────────── */

async function rows<T>(res: Response): Promise<T[]> {
  return res.ok ? ((await res.json()) as T[]) : [];
}

const ISSUE_COLUMNS =
  "slug,subject,status,approve_token,last_notified_at,approved_at,sent_at,sent_count,failed_count";

export async function getIssueRowBySlug(slug: string) {
  return (
    (
      await rows<IssueRow>(
        await sb(
          `newsletter_issues?slug=eq.${encodeURIComponent(slug)}&select=${ISSUE_COLUMNS}`,
        ),
      )
    )[0] ?? null
  );
}

export async function getIssueRowByToken(token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return null;
  return (
    (
      await rows<IssueRow>(
        await sb(
          `newsletter_issues?approve_token=eq.${token}&select=${ISSUE_COLUMNS}`,
        ),
      )
    )[0] ?? null
  );
}

/** Creates the row the first time an issue is due. Safe to call again. */
async function ensureIssueRow(file: IssueFile) {
  await sb("newsletter_issues?on_conflict=slug", {
    method: "POST",
    body: JSON.stringify({ slug: file.slug, subject: file.subject }),
    prefer: "resolution=ignore-duplicates,return=minimal",
  });
  return getIssueRowBySlug(file.slug);
}

/** Everyone who confirmed their email and chose at least one of the issue's topics. */
export async function fetchAudience(topics: string[]): Promise<Recipient[]> {
  const wanted = topics.length ? topics : NEWSLETTER_TOPIC_IDS;
  const overlap = encodeURIComponent(`{${wanted.join(",")}}`);
  const out: Recipient[] = [];
  for (let offset = 0; ; offset += 1000) {
    const res = await sb(
      `subscribers?status=eq.confirmed&topics=ov.${overlap}&select=id,email,unsubscribe_token&order=created_at.asc&limit=1000&offset=${offset}`,
    );
    if (!res.ok) throw new Error("subscribers_unavailable");
    const page = (await res.json()) as Recipient[];
    out.push(...page);
    if (page.length < 1000) break;
  }
  return out;
}

async function fetchDeliveries(slug: string): Promise<Delivery[]> {
  const out: Delivery[] = [];
  for (let offset = 0; ; offset += 1000) {
    const res = await sb(
      `newsletter_deliveries?issue_slug=eq.${encodeURIComponent(slug)}&select=subscriber_id,status,attempts,updated_at&order=created_at.asc&limit=1000&offset=${offset}`,
    );
    if (!res.ok) throw new Error("deliveries_unavailable");
    const page = (await res.json()) as Delivery[];
    out.push(...page);
    if (page.length < 1000) break;
  }
  return out;
}

export async function getProgress(slug: string) {
  const all = await fetchDeliveries(slug);
  return {
    sent: all.filter((d) => d.status === "sent").length,
    failed: all.filter((d) => d.status === "failed").length,
    inFlight: all.filter((d) => d.status === "sending").length,
  };
}

export async function discardIssue(token: string) {
  const res = await sb(
    `newsletter_issues?approve_token=eq.${token}&status=eq.pending`,
    {
      method: "PATCH",
      body: JSON.stringify({ status: "discarded" }),
      prefer: "return=representation",
    },
  );
  return (await rows<IssueRow>(res)).length > 0;
}

/** Moves a pending issue to "sending". Only one caller can win, so a double click can't send twice. */
export async function approveIssue(token: string) {
  const res = await sb(
    `newsletter_issues?approve_token=eq.${token}&status=eq.pending`,
    {
      method: "PATCH",
      body: JSON.stringify({
        status: "sending",
        approved_at: new Date().toISOString(),
      }),
      prefer: "return=representation",
    },
  );
  return (await rows<IssueRow>(res))[0] ?? null;
}

/* ───────────────────────────── sending ───────────────────────────── */

/**
 * Takes the right to send to one subscriber. Returns false if someone else already holds it,
 * it was already sent, or it has failed too many times. This is what keeps anyone from getting
 * the same issue twice, even if two requests run at once.
 */
async function claimDelivery(
  slug: string,
  subscriberId: string,
  existing: Delivery | undefined,
) {
  const where = `issue_slug=eq.${encodeURIComponent(slug)}&subscriber_id=eq.${subscriberId}`;
  const now = new Date().toISOString();

  if (!existing) {
    const res = await sb(
      "newsletter_deliveries?on_conflict=issue_slug,subscriber_id",
      {
        method: "POST",
        body: JSON.stringify({
          issue_slug: slug,
          subscriber_id: subscriberId,
          status: "sending",
          attempts: 1,
        }),
        prefer: "resolution=ignore-duplicates,return=representation",
      },
    );
    return (await rows<unknown>(res)).length > 0;
  }
  if (existing.attempts >= MAX_ATTEMPTS) return false;

  if (existing.status === "failed") {
    const res = await sb(`newsletter_deliveries?${where}&status=eq.failed`, {
      method: "PATCH",
      body: JSON.stringify({
        status: "sending",
        attempts: existing.attempts + 1,
        error: null,
        updated_at: now,
      }),
      prefer: "return=representation",
    });
    return (await rows<unknown>(res)).length > 0;
  }

  if (existing.status === "sending") {
    // A send that started long ago and never finished (the function was cut off).
    const stale = encodeURIComponent(
      new Date(Date.now() - STALE_MS).toISOString(),
    );
    const res = await sb(
      `newsletter_deliveries?${where}&status=eq.sending&updated_at=lt.${stale}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          attempts: existing.attempts + 1,
          updated_at: now,
        }),
        prefer: "return=representation",
      },
    );
    return (await rows<unknown>(res)).length > 0;
  }
  return false;
}

async function finishDelivery(
  slug: string,
  subscriberId: string,
  result: { ok: true } | { ok: false; error: string },
) {
  await sb(
    `newsletter_deliveries?issue_slug=eq.${encodeURIComponent(slug)}&subscriber_id=eq.${subscriberId}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        status: result.ok ? "sent" : "failed",
        error: result.ok ? null : result.error,
        updated_at: new Date().toISOString(),
      }),
      prefer: "return=minimal",
    },
  );
}

export interface SendReport {
  ok: boolean;
  done: boolean;
  sent: number;
  failed: number;
  remaining: number;
  error?: string;
}

/**
 * Sends an approved issue to everyone who should get it, one email each, each with their own
 * unsubscribe link. It stops when the time budget runs out and picks up where it left off the next
 * time it is called, so a long list or a Gmail daily limit can't cause duplicates or lost emails.
 */
export async function sendIssue(
  slug: string,
  budgetMs = 240_000,
): Promise<SendReport> {
  const file = getIssueFile(slug);
  if (!file)
    return {
      ok: false,
      done: false,
      sent: 0,
      failed: 0,
      remaining: 0,
      error: "issue_file_missing",
    };
  if (!mailConfigured())
    return {
      ok: false,
      done: false,
      sent: 0,
      failed: 0,
      remaining: 0,
      error: "mail_not_configured",
    };

  const started = Date.now();
  try {
    const recipients = await fetchAudience(file.topics);
    const before = new Map(
      (await fetchDeliveries(slug)).map((d) => [d.subscriber_id, d]),
    );

    for (const person of recipients) {
      const existing = before.get(person.id);
      if (existing?.status === "sent") continue;
      if (Date.now() - started > budgetMs) break;
      if (!(await claimDelivery(slug, person.id, existing))) continue;

      const unsubscribeUrl = `${site.url}/newsletter/unsubscribe?token=${person.unsubscribe_token}`;
      const result = await sendMailResult(
        person.email,
        file.subject,
        renderEmailHtml(file, { unsubscribeUrl }),
        renderEmailText(file, unsubscribeUrl),
        { headers: { "List-Unsubscribe": `<${unsubscribeUrl}>` } },
      );
      await finishDelivery(slug, person.id, result);
      await sleep(150);
    }

    const after = new Map(
      (await fetchDeliveries(slug)).map((d) => [d.subscriber_id, d]),
    );
    const sent = recipients.filter(
      (p) => after.get(p.id)?.status === "sent",
    ).length;
    const failed = recipients.filter((p) => {
      const d = after.get(p.id);
      return d?.status === "failed" && d.attempts >= MAX_ATTEMPTS;
    }).length;
    const remaining = recipients.filter((p) => {
      const d = after.get(p.id);
      return (
        !d ||
        d.status === "sending" ||
        (d.status === "failed" && d.attempts < MAX_ATTEMPTS)
      );
    }).length;
    const done = remaining === 0;

    await sb(
      `newsletter_issues?slug=eq.${encodeURIComponent(slug)}&status=eq.sending`,
      {
        method: "PATCH",
        body: JSON.stringify({
          sent_count: sent,
          failed_count: failed,
          ...(done
            ? { status: "sent", sent_at: new Date().toISOString() }
            : {}),
        }),
        prefer: "return=minimal",
      },
    );
    return { ok: true, done, sent, failed, remaining };
  } catch (error) {
    return {
      ok: false,
      done: false,
      sent: 0,
      failed: 0,
      remaining: 0,
      error: error instanceof Error ? error.message : "send_failed",
    };
  }
}

/* ───────────────────────────── the morning email ───────────────────────────── */

export const ownerEmail = () =>
  process.env.NEWSLETTER_OWNER_EMAIL || process.env.GMAIL_USER || site.email;

export const approveUrl = (token: string) =>
  `${site.url}/newsletter/approve?token=${token}`;

async function notifyOwner(file: IssueFile, row: IssueRow) {
  const audience = await fetchAudience(file.topics)
    .then((a) => a.length)
    .catch(() => null);
  const link = approveUrl(row.approve_token);
  const people =
    audience === null
      ? "your confirmed subscribers"
      : `${audience} confirmed subscriber${audience === 1 ? "" : "s"}`;

  const html = `<!doctype html><html lang="en"><body style="margin:0;padding:0;background:#f3efe6;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3efe6;padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<tr><td style="background:#0f1b20;color:#ffffff;padding:22px 28px;border-radius:12px 12px 0 0;">
<div style="font-size:13px;color:#f2b632;font-weight:700;">Waiting for your approval</div>
<div style="font-size:22px;font-weight:700;margin-top:6px;line-height:1.3;">${escapeHtml(file.subject)}</div>
<div style="font-size:14px;color:#c9d3d6;margin-top:8px;">It will go to ${escapeHtml(people)}. Nothing is sent until you approve it.</div>
<div style="margin-top:18px;"><a href="${link}" style="display:inline-block;background:#f2b632;color:#1a1300;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:8px;font-size:15px;">Review and approve</a></div>
</td></tr>
<tr><td style="background:#ffffff;padding:24px 28px;border-radius:0 0 12px 12px;">
<div style="font-size:12px;color:#6b6558;margin-bottom:14px;">Preview of the email. You confirm on the next page.</div>
${renderBodyHtml(file)}
<div style="border-top:1px solid #e4ddcc;margin-top:20px;padding-top:14px;font-size:12px;color:#6b6558;line-height:1.6;">Not ready? Ignore this email and you'll get it again tomorrow morning. To stop the reminders, open the review page and choose Discard.</div>
</td></tr></table></td></tr></table></body></html>`;

  const text = `Waiting for your approval: ${file.subject}\n\nIt will go to ${people}. Nothing is sent until you approve it.\n\nReview and approve: ${link}\n\nNot ready? Ignore this email and you'll get it again tomorrow morning.\n\n--- Preview ---\n\n${renderEmailText(file)}`;

  return sendMail(
    ownerEmail(),
    `Approve newsletter: ${file.subject}`,
    html,
    text,
  );
}

/**
 * Takes today's notification for an issue. Only one run can win, so if two triggers fire at the same
 * time (GitHub Actions and Vercel's own cron, say) you still get exactly one email.
 */
async function claimToday(slug: string, today: string) {
  // Lagos is UTC+1 all year (no daylight saving), so midnight there is 23:00 UTC the day before.
  const dayStart = new Date(`${today}T00:00:00+01:00`).toISOString();
  const res = await sb(
    `newsletter_issues?slug=eq.${encodeURIComponent(slug)}&status=eq.pending&or=(last_notified_at.is.null,last_notified_at.lt.${encodeURIComponent(dayStart)})`,
    {
      method: "PATCH",
      body: JSON.stringify({ last_notified_at: new Date().toISOString() }),
      prefer: "return=representation",
    },
  );
  return (await rows<IssueRow>(res)).length > 0;
}

/** Gives the claim back if the email could not be sent, so the next run tries again. */
async function releaseClaim(slug: string, previous: string | null) {
  await sb(`newsletter_issues?slug=eq.${encodeURIComponent(slug)}`, {
    method: "PATCH",
    body: JSON.stringify({ last_notified_at: previous }),
    prefer: "return=minimal",
  });
}

/**
 * Runs every morning (triggered by GitHub Actions, with Vercel's own cron as a backup). Emails you each
 * issue that is due and still waiting for approval (once a day, until you approve or discard it), then
 * carries on with any send that was cut short. Safe to trigger more than once a day.
 */
export async function runMorningCheck(options: { force?: boolean } = {}) {
  // force: email me every waiting newsletter now, even if I was already emailed today or its date hasn't come yet.
  // It only sends the approval request to you. Subscribers still get nothing until you approve.
  const force = options.force === true;
  const today = todayInLagos();
  const notified: string[] = [];
  const alreadyToday: string[] = [];
  const failed: string[] = [];

  for (const file of listIssueFiles()) {
    if (!force && file.date > today) continue;
    const row = await ensureIssueRow(file);
    if (!row || row.status !== "pending") continue;
    if (!force && !(await claimToday(file.slug, today))) {
      alreadyToday.push(file.slug);
      continue;
    }
    if (await notifyOwner(file, row)) {
      if (force) {
        await sb(`newsletter_issues?slug=eq.${encodeURIComponent(file.slug)}`, {
          method: "PATCH",
          body: JSON.stringify({ last_notified_at: new Date().toISOString() }),
          prefer: "return=minimal",
        });
      }
      notified.push(file.slug);
    } else {
      if (!force) await releaseClaim(file.slug, row.last_notified_at);
      failed.push(file.slug);
    }
  }

  const sending = await rows<{ slug: string }>(
    await sb("newsletter_issues?status=eq.sending&select=slug"),
  );
  const resumed: { slug: string; report: SendReport }[] = [];
  for (const { slug } of sending)
    resumed.push({ slug, report: await sendIssue(slug) });

  return { today, forced: force, notified, alreadyToday, failed, resumed };
}
