import { NextResponse } from "next/server";
import { getAllPosts, toSummary } from "@/lib/writing";

export function GET() {
  return NextResponse.json({ posts: getAllPosts().map(toSummary) });
}
