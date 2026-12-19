import { connection, NextResponse } from "next/server";
import { listCommunity } from "@/lib/cms";

export async function GET() {
  await connection();
  return NextResponse.json(await listCommunity());
}
