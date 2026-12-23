
import { NextResponse } from "next/server";
import { mailConfigured } from "@/lib/mail";
import { resendConfirmations } from "@/lib/newsletter-reminders";
import { hasSupabase } from "@/lib/supabase-rest";

export const maxDuration = 300;

interface RequestBody {
  dryRun?: boolean;
  limit?: number;
  force?: boolean;
}

/**
 * Owner-only endpoint for resending newsletter confirmations.
 *
 * Protected by CRON_SECRET.
 *
 * dryRun:
 *   true  = Count eligible subscribers without sending.
 *   false = Actually send emails.
 *
 * force:
 *   true  = Bypass the 3-day waiting period.
 *   false = Enforce the 3-day waiting period.
 *
 * The maximum confirmation email count is always enforced.
 */
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (
    !secret ||
    request.headers.get("authorization") !== `Bearer ${secret}`
  ) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!hasSupabase() || !mailConfigured()) {
    return NextResponse.json(
      { error: "not_configured" },
      { status: 503 },
    );
  }

  let body: RequestBody = {};

  try {
    body = await request.json();
  } catch {
    // No body means the safe default: dry run.
  }

  try {
    const report = await resendConfirmations({
      dryRun: body.dryRun !== false,
      limit: Number(body.limit) || undefined,
      force: body.force === true,
    });

    return NextResponse.json(report);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "migration_needed"
    ) {
      return NextResponse.json(
        {
          error: "migration_needed",
          detail:
            "Run the 'Confirmation reminders' block at the bottom of supabase/schema.sql in Supabase first.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "failed" },
      { status: 500 },
    );
  }
}
