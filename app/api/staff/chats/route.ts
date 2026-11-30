import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { jsonError } from "@/lib/http";
import { getChatSession, listChatTraces, listMessages } from "@/lib/support-data";

export async function GET(request: Request) {
  const denied = await requireSuperAdmin();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    const loaded = await getChatSession(id);
    if (!loaded.session) return jsonError("Not found", 404);
    return NextResponse.json({
      session: loaded.session,
      messages: await listMessages(id),
      source: loaded.source,
    });
  }
  return NextResponse.json(await listChatTraces());
}
