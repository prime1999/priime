/**
 * Sends one email through Resend (https://resend.com).
 *   RESEND_API_KEY     your key
 *   NEWSLETTER_FROM    e.g. "The Priime Letter <letter@yourdomain.com>" (a domain you verified)
 * Returns false when it isn't configured, so signup can still work without it.
 */
export const mailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.NEWSLETTER_FROM);

export async function sendMail(to: string, subject: string, html: string, text: string) {
  if (!mailConfigured()) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.NEWSLETTER_FROM, to, subject, html, text }),
  });
  return res.ok;
}
