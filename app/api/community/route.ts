import { NextResponse } from "next/server";
import { listCommunity } from "@/lib/cms";

export async function GET() {
  return NextResponse.json(await listCommunity());
}
