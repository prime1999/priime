import { NextResponse } from "next/server";
import { EMAIL_PATTERN, NEWSLETTER_TOPIC_IDS, subscribeEmail } from "@/lib/newsletter";
import { clientIp, limited } from "@/lib/rate-limit";
import { hasSupabase } from "@/lib/supabase-rest";

export async function POST(request: Request) {
  if (!hasSupabase()) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (limited(`sub:${clientIp(request)}`, 5, 60 * 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: { email?: string; topics?: string[]; hp?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Hidden field only bots fill in: pretend it worked.
  if (body.hp) return NextResponse.json({ ok: true, message: "You're on the list." });

  const email = String(body.email ?? "").trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email) || email.length > 200) {
    return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  }
  const topics = (Array.isArray(body.topics) ? body.topics : NEWSLETTER_TOPIC_IDS).filter((t) =>
    NEWSLETTER_TOPIC_IDS.includes(t),
  );
  if (topics.length === 0) return NextResponse.json({ error: "no_topics" }, { status: 400 });

  const result = await subscribeEmail(email, topics);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 500 });
  return NextResponse.json({ ok: true, message: result.message });
}
