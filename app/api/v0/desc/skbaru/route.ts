import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { skBaru } from "@/lib/mutations";

/** DescController::skbaru (walidata) */
export async function POST(request: Request) {
  return apiHandler(async () => {
    await requireRole("walidata");
    const result = await skBaru(await readJson(request));
    return NextResponse.json(result);
  });
}
