import { NextResponse } from "next/server";
import { getAllPosts, toSummary } from "@/lib/writing";

export async function GET() {
  return NextResponse.json({ posts: (await getAllPosts()).map(toSummary) });
}
