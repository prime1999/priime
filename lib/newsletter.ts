import { site } from "@/data/site";
import { mailConfigured, sendMail } from "@/lib/mail";
import { sb } from "@/lib/supabase-rest";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const NEWSLETTER_TOPIC_IDS = site.newsletter.topics.map((t) => t.id);

export type SubscribeResult =
  | { ok: true; message: string }
  | { ok: false; error: "save_failed" };

export const MAX_CONFIRMATION_EMAILS = 3;

const topicSentence = (topics: string[]) => {
  const names = site.newsletter.topics.filter((t) => topics.includes(t.id)).map((t) => t.label.toLowerCase());
  return names.length ? names.join(" and ") : "updates";
};

export const confirmationLink = (token: string) => `${site.url}/newsletter/confirm?token=${token}`;

/**
 * The double opt-in email. People who open the link land on a page with one more button to press, and
 * many stop before pressing it, so the email says so plainly. `reminder` is the wording used when
 * someone asked to join earlier but has not confirmed yet.
 */
export async function sendConfirmationEmail(email: string, token: string, topics: string[], reminder = false) {
  const link = confirmationLink(token);
  const name = site.newsletter.name;
  const about = topicSentence(topics);
  const intro = reminder
    ? `A little while ago you asked to receive ${name} (${about}), but you haven't confirmed yet. In case the first email didn't reach you, or you didn't get to finish, here it is again.`
    : `You asked to receive ${name} (${about}). One more step and you're in.`;
  const subject = reminder ? `Reminder: confirm your subscription to ${name}` : `Confirm your subscription to ${name}`;

  const html = `<!doctype html><html lang="en"><body style="margin:0;padding:0;background:#f3efe6;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3efe6;padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1d2a30;">
<tr><td style="height:6px;background:#f2b632;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:26px 32px 8px;">
<p style="margin:0 0 16px;font-size:16px;line-height:1.65;">Hi,</p>
<p style="margin:0 0 20px;font-size:16px;line-height:1.65;">${intro}</p>
<p style="margin:0 0 20px;"><a href="${link}" style="display:inline-block;background:#f2b632;color:#1a1300;font-weight:700;text-decoration:none;padding:13px 24px;border-radius:8px;font-size:16px;">Confirm my subscription</a></p>
<p style="margin:0 0 16px;font-size:15px;line-height:1.65;"><strong>One thing to know:</strong> the button opens a page on ${site.url.replace(/^https?:\/\//, "")}. Press <strong>Confirm subscription</strong> on that page to finish. Nothing is confirmed until you do.</p>
<p style="margin:0 0 16px;font-size:14px;line-height:1.65;color:#6b6558;">If the button doesn't work, copy this link into your browser:<br>${link}</p>
<p style="margin:0 0 8px;font-size:14px;line-height:1.65;color:#6b6558;">If you didn't ask for this, ignore this email and you won't be added.</p>
</td></tr>
<tr><td style="padding:14px 32px 24px;border-top:1px solid #e4ddcc;font-size:12px;color:#6b6558;">${name}</td></tr>
</table></td></tr></table></body></html>`;

  const text = `${intro}\n\nConfirm your subscription: ${link}\n\nThe link opens a page on ${site.url}. Press "Confirm subscription" on that page to finish. Nothing is confirmed until you do.\n\nIf you didn't ask for this, ignore this email and you won't be added.\n`;
  return sendMail(email, subject, html, text);
}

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
  // Someone who is still pending keeps their token, so the link in an earlier email still works.
  const token = existing?.status === "pending" && existing.confirm_token ? existing.confirm_token : crypto.randomUUID();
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

  const sent = await sendConfirmationEmail(email, token, topics);
  if (sent) {
    // Best effort: records when the email went out, so reminders can be spaced and capped.
    await sb(`subscribers?email=eq.${encodeURIComponent(email)}`, {
      method: "PATCH",
      body: JSON.stringify({ confirmation_sent_at: new Date().toISOString(), confirmation_count: 1 }),
      prefer: "return=minimal",
    });
  }
  return {
    ok: true,
    message: sent
      ? "Almost done. Check your inbox and confirm your email."
      : "You're on the list. We couldn't send the confirmation email yet.",
  };
}
