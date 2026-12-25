import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { descStore } from "@/lib/mutations";

/** DescController::store (walidata) */
export async function POST(request: Request) {
  return apiHandler(async () => {
    await requireRole("walidata");
    const result = await descStore(await readJson(request));
    return NextResponse.json(result, { status: 201 });
  });
}
