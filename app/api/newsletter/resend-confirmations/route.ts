import { NextResponse } from "next/server";
import { mailConfigured } from "@/lib/mail";
import { resendConfirmations } from "@/lib/newsletter-reminders";
import { hasSupabase } from "@/lib/supabase-rest";

export const maxDuration = 300;

/**
 * Owner only: sends the confirmation email again to people who signed up but never confirmed.
 * Protected by the same CRON_SECRET as the morning check. Starts as a dry run unless told otherwise.
 * Run it from GitHub: Actions > "Resend newsletter confirmations" > Run workflow.
 */
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!hasSupabase() || !mailConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  let body: { dryRun?: boolean; limit?: number } = {};
  try {
    body = await request.json();
  } catch {
    /* no body means the safe default: a dry run */
  }

  try {
    return NextResponse.json(await resendConfirmations({ dryRun: body.dryRun !== false, limit: Number(body.limit) || undefined }));
  } catch (error) {
    if (error instanceof Error && error.message === "migration_needed") {
      return NextResponse.json(
        { error: "migration_needed", detail: "Run the 'Confirmation reminders' block at the bottom of supabase/schema.sql in Supabase first." },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
