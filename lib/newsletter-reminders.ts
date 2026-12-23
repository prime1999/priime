
import {
  MAX_CONFIRMATION_EMAILS,
  sendConfirmationEmail,
} from "@/lib/newsletter";
import { sb } from "@/lib/supabase-rest";

/** At least this long between two emails to the same person. */
const GAP_MS = 3 * 24 * 60 * 60_000;

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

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
  pending: number;
  eligible: number;
  sent: number;
  failed: number;
  tooRecent: number;
  maxedOut: number;
  remaining: number;
}

interface ResendOptions {
  dryRun?: boolean;
  limit?: number;
  budgetMs?: number;
  force?: boolean;
}

/**
 * Sends confirmation emails again to people who signed up but
 * have not confirmed their subscriptions.
 *
 * force:
 * - false: Enforces the 3-day waiting period.
 * - true: Bypasses the 3-day waiting period.
 *
 * The maximum confirmation email count is always enforced.
 */
export async function resendConfirmations(
  options: ResendOptions = {},
): Promise<ResendReport> {
  const dryRun = options.dryRun ?? true;
  const force = options.force ?? false;

  const limit = Math.max(
    1,
    Math.min(options.limit ?? 100, 400),
  );

  const started = Date.now();
  const budgetMs = options.budgetMs ?? 240_000;

  const pending: Pending[] = [];

  // Fetch all pending subscribers.
  for (let offset = 0; ; offset += 1000) {
    const res = await sb(
      `subscribers?status=eq.pending&select=id,email,topics,confirm_token,confirmation_sent_at,confirmation_count&order=created_at.asc&limit=1000&offset=${offset}`,
    );

    if (!res.ok) {
      throw new Error("migration_needed");
    }

    const page = (await res.json()) as Pending[];

    pending.push(...page);

    if (page.length < 1000) {
      break;
    }
  }

  let maxedOut = 0;
  let tooRecent = 0;

  const eligible: Pending[] = [];

  // Determine who can receive another confirmation email.
  for (const p of pending) {
    const count = p.confirmation_count ?? 0;

    // The maximum email count is never bypassed.
    if (count >= MAX_CONFIRMATION_EMAILS) {
      maxedOut++;
      continue;
    }

    // Manual force bypasses only the 3-day waiting period.
    if (
      !force &&
      p.confirmation_sent_at &&
      Date.now() - Date.parse(p.confirmation_sent_at) < GAP_MS
    ) {
      tooRecent++;
      continue;
    }

    eligible.push(p);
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

  // Stop here if this is a dry run.
  if (dryRun) {
    return report;
  }

  // Send emails.
  for (const p of eligible.slice(0, limit)) {
    if (Date.now() - started > budgetMs) {
      break;
    }

    const count = p.confirmation_count ?? 0;
    const token = p.confirm_token ?? crypto.randomUUID();

    // Claim this subscriber before sending.
    // Prevents overlapping runs from sending duplicate emails.
    const claim = await sb(
      `subscribers?id=eq.${p.id}&status=eq.pending&confirmation_count=eq.${count}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          confirmation_count: count + 1,
          confirmation_sent_at: new Date().toISOString(),
          confirm_token: token,
        }),
        prefer: "return=representation",
      },
    );

    if (!claim.ok) {
      report.failed++;
      continue;
    }

    const claimedRows = (await claim.json()) as unknown[];

    if (claimedRows.length === 0) {
      continue;
    }

    const ok = await sendConfirmationEmail(
      p.email,
      token,
      p.topics,
      true,
    );

    if (ok) {
      report.sent++;
    } else {
      report.failed++;

      // Roll back the claim so a future run can retry.
      await sb(`subscribers?id=eq.${p.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          confirmation_count: count,
          confirmation_sent_at: p.confirmation_sent_at,
        }),
        prefer: "return=minimal",
      });
    }

    await sleep(150);
  }

  report.remaining = report.eligible - report.sent;

  return report;
}
