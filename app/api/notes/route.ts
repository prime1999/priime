import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { clientIp, limited } from "@/lib/rate-limit";
import { hasSupabase, sb } from "@/lib/supabase-rest";

export async function POST(request: Request) {
  if (!hasSupabase()) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const ip = clientIp(request);
  if (limited(`note:${ip}`, 3, 60 * 60_000)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  let body: { message?: string; contact?: string; website?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Hidden field only bots fill in: pretend it worked.
  if (body.website) return NextResponse.json({ ok: true });

  const message = String(body.message ?? "").trim();
  const contact = String(body.contact ?? "").trim().slice(0, 120) || null;
  if (message.length < 3 || message.length > 800) return NextResponse.json({ error: "invalid_message" }, { status: 400 });

  const saved = await sb("notes", {
    method: "POST",
    prefer: "return=minimal",
    body: JSON.stringify({
      message,
      contact,
      has_link: /https?:\/\/|www\./i.test(message),
      ip_hash: createHash("sha256").update(ip + (process.env.IP_SALT ?? "priime")).digest("hex").slice(0, 24),
    }),
  });
  return saved.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "save_failed" }, { status: 500 });
}
