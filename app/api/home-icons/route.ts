import { NextResponse } from "next/server";
import { listHomeIcons } from "@/lib/cms";

export async function GET() {
  const items = await listHomeIcons();
  return NextResponse.json({ items });
}
