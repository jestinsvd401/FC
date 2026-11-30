import { NextResponse } from "next/server";
import { getHeroMedia } from "@/lib/cms";

export async function GET() {
  return NextResponse.json(await getHeroMedia());
}
