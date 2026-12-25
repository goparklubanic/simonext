import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { indicatorStore } from "@/lib/mutations";

/** IndicatorsController::store (walidata) */
export async function POST(request: Request) {
  return apiHandler(async () => {
    await requireRole("walidata");
    const result = await indicatorStore(await readJson(request));
    return NextResponse.json(result, { status: 201 });
  });
}
