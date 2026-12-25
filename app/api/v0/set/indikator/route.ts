import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { setIndikator } from "@/lib/mutations";

/** DescController::setindikator (staff) */
export async function POST(request: Request) {
  return apiHandler(async () => {
    await requireRole("staff");
    const result = await setIndikator(await readJson(request));
    return NextResponse.json(result);
  });
}
