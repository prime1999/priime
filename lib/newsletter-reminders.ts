import { MAX_CONFIRMATION_EMAILS, sendConfirmationEmail } from "@/lib/newsletter";
import { sb } from "@/lib/supabase-rest";

/** At least this long between two emails to the same person. */
const GAP_MS = 3 * 24 * 60 * 60_000;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Pending {
  id: string;
  email: string;
  topics: string[];
  confirm_token: string | null;
  confirmation_sent_at: string | null;
  confirmation_count: number;
}

export interface ResendReport {
  dryRun: boolean;
  /** Everyone who signed up and has not confirmed. */
  pending: number;
  /** Of those, how many can be emailed now. */
  eligible: number;
  sent: number;
  failed: number;
  /** Emailed in the last 3 days, so left alone for now. */
  tooRecent: number;
  /** Already had the most confirmation emails we allow. */
  maxedOut: number;
  /** Still to do. Run again later (or tomorrow, if Gmail's daily limit is the reason). */
  remaining: number;
}

/**
 * Sends the confirmation email again to people who signed up but never confirmed. Each person gets at
 * most MAX_CONFIRMATION_EMAILS in total, at least 3 days apart, so nobody is pestered. Safe to run more
 * than once. Never returns email addresses, only counts, so the result is safe to show in a log.
 */
export async function resendConfirmations(options: { dryRun?: boolean; limit?: number; budgetMs?: number } = {}): Promise<ResendReport> {
  const dryRun = options.dryRun ?? true;
  const limit = Math.max(1, Math.min(options.limit ?? 100, 400));
  const started = Date.now();
  const budgetMs = options.budgetMs ?? 240_000;

  const pending: Pending[] = [];
  for (let offset = 0; ; offset += 1000) {
    const res = await sb(
      `subscribers?status=eq.pending&select=id,email,topics,confirm_token,confirmation_sent_at,confirmation_count&order=created_at.asc&limit=1000&offset=${offset}`,
    );
    // The two columns come from the migration at the bottom of supabase/schema.sql.
    if (!res.ok) throw new Error("migration_needed");
    const page = (await res.json()) as Pending[];
    pending.push(...page);
    if (page.length < 1000) break;
  }

  let maxedOut = 0;
  let tooRecent = 0;
  const eligible: Pending[] = [];
  for (const p of pending) {
    if ((p.confirmation_count ?? 0) >= MAX_CONFIRMATION_EMAILS) maxedOut++;
    else if (p.confirmation_sent_at && Date.now() - Date.parse(p.confirmation_sent_at) < GAP_MS) tooRecent++;
    else eligible.push(p);
  }

  const report: ResendReport = {
    dryRun,
    pending: pending.length,
    eligible: eligible.length,
    sent: 0,
    failed: 0,
    tooRecent,
    maxedOut,
    remaining: eligible.length,
  };
  if (dryRun) return report;

  for (const p of eligible.slice(0, limit)) {
    if (Date.now() - started > budgetMs) break;
    const count = p.confirmation_count ?? 0;
    const token = p.confirm_token ?? crypto.randomUUID();

    // Take this person first. Only one run can, so overlapping runs never double-email anyone.
    const claim = await sb(`subscribers?id=eq.${p.id}&status=eq.pending&confirmation_count=eq.${count}`, {
      method: "PATCH",
      body: JSON.stringify({ confirmation_count: count + 1, confirmation_sent_at: new Date().toISOString(), confirm_token: token }),
      prefer: "return=representation",
    });
    if (!claim.ok || ((await claim.json()) as unknown[]).length === 0) continue;

    const ok = await sendConfirmationEmail(p.email, token, p.topics, true);
    if (ok) {
      report.sent++;
    } else {
      report.failed++;
      // Give the turn back so the next run tries again.
      await sb(`subscribers?id=eq.${p.id}`, {
        method: "PATCH",
        body: JSON.stringify({ confirmation_count: count, confirmation_sent_at: p.confirmation_sent_at }),
        prefer: "return=minimal",
      });
    }
    await sleep(150);
  }
  report.remaining = report.eligible - report.sent;
  return report;
}
