import { NextResponse } from "next/server";
import { listNavMenu } from "@/lib/cms";
import { jsonError } from "@/lib/http";

export async function GET() {
  try {
    return NextResponse.json({ items: await listNavMenu() });
  } catch (error) {
    console.error(error);
    return jsonError("Could not load menu", 500);
  }
}
