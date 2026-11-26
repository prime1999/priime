import { NextResponse } from "next/server";
import { hasSupabase, sb } from "@/lib/supabase-rest";

const UUID = /^[0-9a-f-]{36}$/i;

/** POST only: email scanners open links automatically, so opening a link must never change anything. */
export async function POST(request: Request) {
  const form = await request.formData();
  const token = String(form.get("token") ?? "");
  const back = new URL("/newsletter/unsubscribe", request.url);

  if (!hasSupabase() || !UUID.test(token)) {
    back.searchParams.set("error", "1");
    return NextResponse.redirect(back, 303);
  }

  const res = await sb(`subscribers?unsubscribe_token=eq.${token}`, { method: "PATCH", body: JSON.stringify({ status: "unsubscribed" }), prefer: "return=representation" });
  const rows = res.ok ? await res.json() : [];
  back.searchParams.set(rows.length ? "done" : "error", "1");
  return NextResponse.redirect(back, 303);
}
