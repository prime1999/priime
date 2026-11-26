import { NextResponse } from "next/server";
import { findShow, getShowFeed } from "@/lib/podcast";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ show: string }> },
) {
  const { show: id } = await ctx.params;
  const show = findShow(id);
  if (!show) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const feed = await getShowFeed(show);
  if (!feed)
    return NextResponse.json({ error: "feed_unavailable" }, { status: 502 });

  return NextResponse.json(feed);
}
