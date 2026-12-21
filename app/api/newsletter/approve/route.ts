import { after, NextResponse } from "next/server";
import { approveIssue, discardIssue, getIssueRowByToken, sendIssue } from "@/lib/newsletter-issues";
import { hasSupabase } from "@/lib/supabase-rest";

export const maxDuration = 300;

/**
 * POST only: email scanners open links automatically, so opening the approval link must never
 * send anything. The review page has the buttons that post here.
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const token = String(form.get("token") ?? "");
  const action = String(form.get("action") ?? "");
  const back = new URL("/newsletter/approve", request.url);
  back.searchParams.set("token", token);

  if (!hasSupabase() || !/^[0-9a-f-]{36}$/i.test(token)) {
    back.searchParams.delete("token");
    back.searchParams.set("error", "1");
    return NextResponse.redirect(back, 303);
  }

  if (action === "discard") {
    back.searchParams.set(await discardIssue(token) ? "discarded" : "error", "1");
    return NextResponse.redirect(back, 303);
  }

  if (action === "approve") {
    const issue = await approveIssue(token);
    if (!issue) {
      back.searchParams.set("error", "1");
      return NextResponse.redirect(back, 303);
    }
    // Reply straight away and keep sending in the background.
    after(() => sendIssue(issue.slug));
    back.searchParams.set("started", "1");
    return NextResponse.redirect(back, 303);
  }

  if (action === "resume") {
    const issue = await getIssueRowByToken(token);
    if (!issue || issue.status !== "sending") {
      back.searchParams.set("error", "1");
      return NextResponse.redirect(back, 303);
    }
    after(() => sendIssue(issue.slug));
    back.searchParams.set("started", "1");
    return NextResponse.redirect(back, 303);
  }

  back.searchParams.set("error", "1");
  return NextResponse.redirect(back, 303);
}
