import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { updateDescription } from "@/lib/mutations";

/** DescController::setdesctiption (staff) */
export async function POST(request: Request) {
  return apiHandler(async () => {
    await requireRole("staff");
    const result = await updateDescription(await readJson(request));
    return NextResponse.json(result);
  });
}
