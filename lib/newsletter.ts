import { site } from "@/data/site";
import { mailConfigured, sendMail } from "@/lib/mail";
import { sb } from "@/lib/supabase-rest";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const NEWSLETTER_TOPIC_IDS = site.newsletter.topics.map((t) => t.id);

export type SubscribeResult =
  | { ok: true; message: string }
  | { ok: false; error: "save_failed" };

/**
 * Adds an email to the newsletter list, or updates its topics if it is already there.
 * Sends the double opt-in email when mail is configured. Shared by the newsletter form
 * and the webinar registration, so consent always ends up in the `subscribers` table.
 */
export async function subscribeEmail(email: string, topics: string[]): Promise<SubscribeResult> {
  const found = await sb(`subscribers?email=eq.${encodeURIComponent(email)}&select=id,status,confirm_token`);
  const rows: { id: string; status: string; confirm_token: string }[] = found.ok ? await found.json() : [];
  const existing = rows[0];

  if (existing?.status === "confirmed") {
    await sb(`subscribers?id=eq.${existing.id}`, { method: "PATCH", body: JSON.stringify({ topics }) });
    return { ok: true, message: "You're already subscribed. Your choices are updated." };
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
  if (!saved.ok) return { ok: false, error: "save_failed" };

  if (!doubleOptIn) return { ok: true, message: "You're on the list. Thank you." };

  const link = `${site.url}/newsletter/confirm?token=${token}`;
  const sent = await sendMail(
    email,
    `Confirm your subscription to ${site.newsletter.name}`,
    `<p>Hi,</p><p>Please confirm that you'd like to receive ${site.newsletter.name}.</p><p><a href="${link}">Confirm my subscription</a></p><p>If you didn't ask for this, you can ignore this email.</p>`,
    `Please confirm your subscription to ${site.newsletter.name}: ${link}\n\nIf you didn't ask for this, ignore this email.`,
  );
  return {
    ok: true,
    message: sent
      ? "Almost done. Check your inbox and confirm your email."
      : "You're on the list. We couldn't send the confirmation email yet.",
  };
}
