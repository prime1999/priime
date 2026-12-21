import { NextResponse } from "next/server";
import { mailConfigured } from "@/lib/mail";
import { runMorningCheck } from "@/lib/newsletter-issues";
import { hasSupabase } from "@/lib/supabase-rest";

// Sending can take a while on a long list, so allow the longest run the host permits.
export const maxDuration = 300;

/**
 * Called every morning by Vercel (see vercel.json). It emails you any newsletter that is due and
 * still waiting for approval. Vercel sends CRON_SECRET as a bearer token; anything else is refused.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!hasSupabase() || !mailConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  return NextResponse.json(await runMorningCheck());
}
