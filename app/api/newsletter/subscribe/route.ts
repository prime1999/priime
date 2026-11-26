import { NextResponse } from "next/server";
import { site } from "@/data/site";
import { mailConfigured, sendMail } from "@/lib/mail";
import { clientIp, limited } from "@/lib/rate-limit";
import { hasSupabase, sb } from "@/lib/supabase-rest";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TOPIC_IDS = site.newsletter.topics.map((t) => t.id);

export async function POST(request: Request) {
  if (!hasSupabase()) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (limited(`sub:${clientIp(request)}`, 5, 60 * 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: { email?: string; topics?: string[]; website?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Hidden field only bots fill in: pretend it worked.
  if (body.website) return NextResponse.json({ ok: true, message: "You're on the list." });

  const email = String(body.email ?? "").trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 200) {
    return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  }
  const topics = (Array.isArray(body.topics) ? body.topics : TOPIC_IDS).filter((t) => TOPIC_IDS.includes(t));
  if (topics.length === 0) return NextResponse.json({ error: "no_topics" }, { status: 400 });

  // Existing subscriber?
  const found = await sb(`subscribers?email=eq.${encodeURIComponent(email)}&select=id,status,confirm_token`);
  const rows: { id: string; status: string; confirm_token: string }[] = found.ok ? await found.json() : [];
  const existing = rows[0];

  if (existing?.status === "confirmed") {
    await sb(`subscribers?id=eq.${existing.id}`, { method: "PATCH", body: JSON.stringify({ topics }) });
    return NextResponse.json({ ok: true, message: "You're already subscribed. Your choices are updated." });
  }

  const doubleOptIn = mailConfigured();
  const token = crypto.randomUUID();
  const record = {
    email,
    topics,
    status: doubleOptIn ? "pending" : "confirmed",
    confirm_token: token,
    confirmed_at: doubleOptIn ? null : new Date().toISOString(),
  };

  const saved = existing
    ? await sb(`subscribers?id=eq.${existing.id}`, { method: "PATCH", body: JSON.stringify(record) })
    : await sb("subscribers", { method: "POST", body: JSON.stringify(record), prefer: "return=minimal" });
  if (!saved.ok) return NextResponse.json({ error: "save_failed" }, { status: 500 });

  if (!doubleOptIn) return NextResponse.json({ ok: true, message: "You're on the list. Thank you." });

  const link = `${site.url}/newsletter/confirm?token=${token}`;
  const sent = await sendMail(
    email,
    `Confirm your subscription to ${site.newsletter.name}`,
    `<p>Hi,</p><p>Please confirm that you'd like to receive ${site.newsletter.name}.</p><p><a href="${link}">Confirm my subscription</a></p><p>If you didn't ask for this, you can ignore this email.</p>`,
    `Please confirm your subscription to ${site.newsletter.name}: ${link}\n\nIf you didn't ask for this, ignore this email.`,
  );
  return NextResponse.json({
    ok: true,
    message: sent ? "Almost done. Check your inbox and confirm your email." : "You're on the list. We couldn't send the confirmation email yet.",
  });
}
