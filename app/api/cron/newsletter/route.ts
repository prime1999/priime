import { NextResponse } from "next/server";
import { mailConfigured } from "@/lib/mail";
import { runMorningCheck } from "@/lib/newsletter-issues";
import { hasSupabase } from "@/lib/supabase-rest";

// Sending can take a while on a long list, so allow the longest run the host permits.
export const maxDuration = 300;

/**
 * Called every morning by GitHub Actions (and by Vercel's cron as a backup). It emails you any newsletter
 * that is due and still waiting for approval. The caller sends CRON_SECRET as a bearer token; anything
 * else is refused. Add ?force=1 to email every waiting newsletter right now, whatever the date and
 * even if you were already emailed today (this is what the "force" box on the workflow does).
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!hasSupabase() || !mailConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const force = new URL(request.url).searchParams.get("force") === "1";
  return NextResponse.json(await runMorningCheck({ force }));
}
