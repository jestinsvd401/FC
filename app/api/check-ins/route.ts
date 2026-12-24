import { NextResponse } from "next/server";
import { checkInSchema } from "@/lib/admin-schemas";
import { getSession } from "@/lib/admin-auth";
import { jsonError, readJson } from "@/lib/http";
import { findStaffByEmail } from "@/lib/staff-data";
import { listCheckIns, resolveHistoryWorkerIds, saveCheckIn } from "@/lib/support-data";
import { visitorKeyFromCookie } from "@/lib/visitor";

async function currentCheckInOwner() {
  const session = await getSession();
  if (session.role === "WORKER" && session.email) {
    const user = await findStaffByEmail(session.email);
    if (user) return { workerId: user.id, visitorKey: undefined };
  }
  return { workerId: undefined, visitorKey: await visitorKeyFromCookie() };
}

export async function GET() {
  try {
    const { workerId, visitorKey } = await currentCheckInOwner();
    const ids = await resolveHistoryWorkerIds(workerId, visitorKey);
    return NextResponse.json(await listCheckIns(ids, visitorKey));
  } catch (error) {
    console.error(error);
    return jsonError("Could not load check-ins", 500);
  }
}

export async function POST(request: Request) {
  try {
    const parsed = await readJson(request, checkInSchema);
    if ("error" in parsed) return parsed.error;
    const { workerId, visitorKey } = await currentCheckInOwner();
    return NextResponse.json(
      await saveCheckIn({
        ...parsed.data,
        workerId,
        visitorKey,
      }),
    );
  } catch (error) {
    console.error(error);
    return jsonError("Could not save check-in", 500);
  }
}
