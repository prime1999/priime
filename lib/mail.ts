import nodemailer, { type Transporter } from "nodemailer";

/**
 * Sends email through Gmail SMTP. Set these in .env.local (and in Vercel):
 *   GMAIL_USER          the Gmail address that sends, e.g. priime@gmail.com
 *   GMAIL_APP_PASSWORD  a 16-character Google App Password (NOT your normal password)
 *   MAIL_FROM_NAME      optional display name, e.g. "Priime"
 * Gmail always sends from the authenticated account, so the From address is GMAIL_USER.
 * Returns false when it isn't configured or sending fails, so signup still works.
 */
export const mailConfigured = () => Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

let transporter: Transporter | null = null;

function getTransporter() {
  transporter ??= nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.GMAIL_USER,
      // Google shows app passwords with spaces ("abcd efgh ijkl mnop"); they must go without.
      pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, ""),
    },
  });
  return transporter;
}

export interface SendOptions {
  /** Extra headers, such as List-Unsubscribe. */
  headers?: Record<string, string>;
  /** Reply-To address. */
  replyTo?: string;
}

/** Like sendMail, but says why it failed. Used where a failure has to be recorded. */
export async function sendMailResult(
  to: string,
  subject: string,
  html: string,
  text: string,
  options: SendOptions = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!mailConfigured()) return { ok: false, error: "mail_not_configured" };
  try {
    await getTransporter().sendMail({
      from: { name: process.env.MAIL_FROM_NAME || "Priime", address: process.env.GMAIL_USER as string },
      to,
      subject,
      html,
      text,
      ...(options.headers ? { headers: options.headers } : {}),
      ...(options.replyTo ? { replyTo: options.replyTo } : {}),
    });
    return { ok: true };
  } catch (error) {
    // Never log the password; the message alone says what Gmail refused.
    const message = error instanceof Error ? error.message : String(error);
    console.error("[mail] Gmail SMTP send failed:", message);
    return { ok: false, error: message.slice(0, 300) };
  }
}

export async function sendMail(to: string, subject: string, html: string, text: string, options: SendOptions = {}) {
  return (await sendMailResult(to, subject, html, text, options)).ok;
}
