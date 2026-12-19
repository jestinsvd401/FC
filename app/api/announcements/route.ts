import { connection, NextResponse } from "next/server";
import { listAnnouncements } from "@/lib/cms";

export async function GET() {
  await connection();
  const items = await listAnnouncements();
  return NextResponse.json({ items });
}
