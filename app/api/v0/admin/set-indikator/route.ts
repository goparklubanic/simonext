import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { indiUpdate } from "@/lib/mutations";

/** IndicatorsController::indi_update (walidata) */
export async function PATCH(request: Request) {
  return apiHandler(async () => {
    await requireRole("walidata");
    const result = await indiUpdate(await readJson(request));
    return NextResponse.json(result);
  });
}
