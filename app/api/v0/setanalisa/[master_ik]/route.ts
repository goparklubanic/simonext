import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { setAnalisa } from "@/lib/mutations";

/** DescController::setAnalisa (staff) */
export async function PATCH(request: Request, { params }: { params: Promise<{ master_ik: string }> }) {
  return apiHandler(async () => {
    await requireRole("staff");
    const { master_ik } = await params;
    const result = await setAnalisa(master_ik, await readJson(request));
    return NextResponse.json(result);
  });
}
