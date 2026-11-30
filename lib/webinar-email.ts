import { site } from "@/data/site";
import { greetingName, whatsAppLink } from "@/lib/whatsapp";

const w = site.webinar;

const esc = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

const INK = "#0a0a0a";
const MUTED = "#555555";
const LINE = "#e3e3e3";
const FONT = "'Courier New', Courier, monospace"; // echoes the flyer's typewriter look, safe in every mail app
const SANS = "Helvetica, Arial, sans-serif";

/** The registration confirmation: subject, HTML (table layout, inline styles) and a plain-text twin. */
export function buildWebinarEmail(fullName: string) {
  const first = fullName.trim().split(/\s+/)[0] || "there";
  const time = w.timezone ? `${w.time} ${w.timezone}` : w.time;
  const wa = whatsAppLink(w.whatsappNumber, w.whatsappMessage.replace("{name}", greetingName(fullName)));

  const details: [string, string][] = [
    ["Date", `${w.dates} (3 days)`],
    ["Time", `${time}, each day`],
    ["Where", w.location],
    ["Format", "Live 3-day webinar"],
    ["Cost", "Free"],
  ];

  const row = (label: string, value: string) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid ${LINE};font:700 12px ${FONT};letter-spacing:1px;text-transform:uppercase;color:${MUTED};width:90px;vertical-align:top;">${esc(label)}</td>
          <td style="padding:12px 0;border-bottom:1px solid ${LINE};font:600 15px ${SANS};color:${INK};">${esc(value)}</td>
        </tr>`;

  const dayRow = (day: string, topic: string) => `
        <tr>
          <td style="padding:10px 14px;background:${INK};color:#ffffff;font:700 12px ${FONT};letter-spacing:1px;text-transform:uppercase;width:70px;">${esc(day)}</td>
          <td style="padding:10px 14px;background:#f4f4f4;font:600 15px ${SANS};color:${INK};">${esc(topic)}</td>
        </tr>
        <tr><td colspan="2" style="height:6px;line-height:6px;font-size:0;">&nbsp;</td></tr>`;

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(w.title)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f4;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">You're in. ${esc(w.dates)}, ${esc(time)}, ${esc(w.location)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;">
<tr><td align="center" style="padding:24px 12px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid ${LINE};">

    <!-- header -->
    <tr><td style="background:${INK};padding:22px 32px;font:800 22px ${FONT};letter-spacing:4px;color:#ffffff;">PRIIME</td></tr>

    <!-- hero -->
    <tr><td style="padding:36px 32px 8px;">
      <p style="margin:0 0 10px;font:700 12px ${FONT};letter-spacing:2px;text-transform:uppercase;color:${MUTED};">You're registered</p>
      <h1 style="margin:0;font:800 32px/1.1 ${SANS};color:${INK};letter-spacing:-0.5px;">${esc(w.title)}</h1>
      <p style="margin:18px 0 0;font:400 16px/1.6 ${SANS};color:${INK};">Hi ${esc(first)}, your seat is saved. Here is everything you need to know.</p>
    </td></tr>

    <!-- quote -->
    <tr><td style="padding:20px 32px 8px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="border-left:4px solid ${INK};padding:4px 0 4px 18px;font:italic 400 19px/1.45 Georgia,'Times New Roman',serif;color:${INK};">&ldquo;${esc(w.quote)}&rdquo;${w.quoteBy ? `<br><span style="display:inline-block;margin-top:10px;font:700 12px ${FONT};letter-spacing:1px;text-transform:uppercase;color:${MUTED};font-style:normal;">&mdash; ${esc(w.quoteBy)}</span>` : ""}</td>
      </tr></table>
    </td></tr>

    <!-- details -->
    <tr><td style="padding:24px 32px 0;">
      <h2 style="margin:0 0 4px;font:800 13px ${FONT};letter-spacing:2px;text-transform:uppercase;color:${INK};">The details</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:2px solid ${INK};">${details.map(([l, v]) => row(l, v)).join("")}
      </table>
    </td></tr>

    <!-- about -->
    <tr><td style="padding:28px 32px 0;">
      <h2 style="margin:0 0 10px;font:800 13px ${FONT};letter-spacing:2px;text-transform:uppercase;color:${INK};">What it's about</h2>
      <p style="margin:0 0 14px;font:400 15px/1.65 ${SANS};color:${INK};">${esc(w.summary)}</p>
      <p style="margin:0;font:400 15px/1.65 ${SANS};color:${INK};"><strong>The big question:</strong> ${esc(w.bigQuestion)}</p>
    </td></tr>

    <!-- key topics -->
    <tr><td style="padding:28px 32px 0;">
      <h2 style="margin:0 0 12px;font:800 13px ${FONT};letter-spacing:2px;text-transform:uppercase;color:${INK};">Key topics</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${w.days.map((d) => dayRow(d.day, d.topic)).join("")}
      </table>
    </td></tr>

    <!-- next steps -->
    <tr><td style="padding:22px 32px 0;">
      <h2 style="margin:0 0 10px;font:800 13px ${FONT};letter-spacing:2px;text-transform:uppercase;color:${INK};">What happens next</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr><td style="padding:4px 0;font:400 15px/1.6 ${SANS};color:${INK};">1.&nbsp; Save <strong>${esc(w.dates)}</strong>, <strong>${esc(time)}</strong> in your calendar.</td></tr>
        <tr><td style="padding:4px 0;font:400 15px/1.6 ${SANS};color:${INK};">2.&nbsp; We'll email your Google Meet link before the first session.</td></tr>
        <tr><td style="padding:4px 0;font:400 15px/1.6 ${SANS};color:${INK};">3.&nbsp; Reminders will follow, so you won't miss a day.</td></tr>
      </table>
    </td></tr>

    <!-- whatsapp -->
    <tr><td align="center" style="padding:30px 32px 6px;">
      <a href="${esc(wa)}" style="display:inline-block;background:${INK};color:#ffffff;text-decoration:none;font:700 15px ${SANS};padding:14px 28px;border-radius:8px;border-bottom:3px solid #000000;">Continue on WhatsApp</a>
      <p style="margin:10px 0 0;font:400 13px ${SANS};color:${MUTED};">Message us to get updates there too.</p>
    </td></tr>

    <!-- footer -->
    <tr><td style="padding:30px 32px 32px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${LINE};"><tr>
        <td style="padding-top:18px;font:400 12px/1.7 ${SANS};color:${MUTED};">
          Event page: <a href="${esc(w.pageUrl)}" style="color:${INK};">${esc(w.pageUrl.replace("https://", ""))}</a><br>
          You got this email because you registered for ${esc(w.title)}. It's about the event only; it doesn't sign you up to anything else.
        </td>
      </tr></table>
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    `PRIIME | You're registered`,
    ``,
    w.title.toUpperCase(),
    ``,
    `Hi ${first}, your seat is saved. Here is everything you need to know.`,
    ``,
    `"${w.quote}"${w.quoteBy ? `\n  - ${w.quoteBy}` : ""}`,
    ``,
    `THE DETAILS`,
    ...details.map(([l, v]) => `${l.padEnd(7)} ${v}`),
    ``,
    `WHAT IT'S ABOUT`,
    w.summary,
    `The big question: ${w.bigQuestion}`,
    ``,
    `KEY TOPICS`,
    ...w.days.map((d) => `${d.day}: ${d.topic}`),
    ``,
    `WHAT HAPPENS NEXT`,
    `1. Save ${w.dates}, ${time} in your calendar.`,
    `2. We'll email your Google Meet link before the first session.`,
    `3. Reminders will follow, so you won't miss a day.`,
    ``,
    `Continue on WhatsApp: ${wa}`,
    ``,
    `Event page: ${w.pageUrl}`,
  ].join("\n");

  return { subject: `You're in: ${w.title}, ${w.dates}`, html, text };
}
