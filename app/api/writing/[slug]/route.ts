import { NextResponse } from "next/server";
import { getPost } from "@/lib/writing";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;
  const post = await getPost(slug);
  return post
    ? NextResponse.json({ post })
    : NextResponse.json({ error: "not_found" }, { status: 404 });
}
