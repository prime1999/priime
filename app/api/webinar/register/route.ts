import { NextResponse } from "next/server";
import { site } from "@/data/site";
import { EMAIL_PATTERN, NEWSLETTER_TOPIC_IDS, subscribeEmail } from "@/lib/newsletter";
import { mailConfigured, sendMail } from "@/lib/mail";
import { buildWebinarEmail } from "@/lib/webinar-email";
import { clientIp, limited } from "@/lib/rate-limit";
import { hasSupabase, sb } from "@/lib/supabase-rest";

const w = site.webinar;
const ids = (list: { id: string }[]) => list.map((x) => x.id);
const LEVELS = ids(w.levels);
const EXPERIENCE = ids(w.experience);
const TOPICS = ids(w.topics);
const SOURCES = ids(w.sources);

interface Body {
  fullName?: string;
  email?: string;
  phone?: string;
  country?: string;
  level?: string;
  experience?: string;
  topics?: string[];
  expectations?: string;
  heardFrom?: string;
  heardFromOther?: string;
  newsletter?: boolean;
  hp?: string;
}

const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

export async function POST(request: Request) {
  if (!hasSupabase()) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (limited(`webinar:${clientIp(request)}`, 8, 60 * 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: Body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Hidden field only bots fill in: pretend it worked. Logged, so a wrongly caught person is visible.
  if (body.hp) {
    console.warn("[webinar] spam trap was filled; registration ignored");
    return NextResponse.json({ ok: true });
  }

  const fullName = text(body.fullName, 120);
  const email = text(body.email, 200).toLowerCase();
  const phone = text(body.phone, 40);
  const country = text(body.country, 80);
  const heardFromOther = text(body.heardFromOther, 200);

  // One error code per field, so the form can point at the right input.
  const fields: Record<string, string> = {};
  if (fullName.length < 2) fields.fullName = "Enter your full name.";
  if (!EMAIL_PATTERN.test(email)) fields.email = "That email doesn't look right.";
  if (phone && !/^[+\d][\d\s().-]{5,}$/.test(phone)) fields.phone = "Enter a valid phone number, or leave it empty.";
  if (!country) fields.country = "Choose your country.";
  if (!LEVELS.includes(String(body.level))) fields.level = "Choose the option that describes you.";
  if (!EXPERIENCE.includes(String(body.experience))) fields.experience = "Choose how long you've been programming.";
  if (!SOURCES.includes(String(body.heardFrom))) fields.heardFrom = "Tell us how you heard about the webinar.";
  if (body.heardFrom === "other" && !heardFromOther) fields.heardFromOther = "Tell us where you heard about the webinar.";
  if (Object.keys(fields).length > 0) return NextResponse.json({ error: "invalid", fields }, { status: 400 });

  const topics = (Array.isArray(body.topics) ? body.topics : []).filter((t) => TOPICS.includes(t));
  const expectations = text(body.expectations, 1000);

  // Registration. Registering again with the same email updates the answers.
  const saved = await sb("webinar_registrations?on_conflict=event,email", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: JSON.stringify({
      event: w.eventId,
      full_name: fullName,
      email,
      phone: phone || null,
      country,
      level: body.level,
      experience: body.experience,
      topics,
      expectations: expectations || null,
      heard_from: body.heardFrom,
      heard_from_other: body.heardFrom === "other" ? heardFromOther : null,
      updated_at: new Date().toISOString(),
    }),
  });
  if (!saved.ok) {
    // Shows in your Vercel logs: usually a missing table, a wrong key or a column mismatch.
    console.error("[webinar] Supabase save failed:", saved.status, await saved.text().catch(() => ""));
    return NextResponse.json({ error: "save_failed" }, { status: 500 });
  }

  // Event email goes to every registrant, whatever they chose about the newsletter.
  let emailed = false;
  if (!mailConfigured()) console.warn("[webinar] email not sent: GMAIL_USER or GMAIL_APP_PASSWORD is missing");
  if (mailConfigured()) {
    const mail = buildWebinarEmail(fullName);
    emailed = await sendMail(email, mail.subject, mail.html, mail.text);
  }

  // Newsletter consent is a separate record in the subscribers table, never in the registration.
  // A failure here must not undo a registration that already succeeded.
  let newsletter: "subscribed" | "failed" | "no" = "no";
  if (body.newsletter === true) {
    try {
      const result = await subscribeEmail(email, NEWSLETTER_TOPIC_IDS);
      newsletter = result.ok ? "subscribed" : "failed";
    } catch {
      newsletter = "failed";
    }
  }

  return NextResponse.json({ ok: true, emailed, newsletter });
}

