import { NextResponse } from "next/server";
import { listAnnouncements } from "@/lib/cms";

export async function GET(request: Request) {
  const language = new URL(request.url).searchParams.get("language") ?? undefined;
  const items = await listAnnouncements({ publishedOnly: true, language });
  return NextResponse.json({ items });
}
