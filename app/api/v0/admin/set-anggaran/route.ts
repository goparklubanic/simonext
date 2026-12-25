import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { setAnggaran } from "@/lib/mutations";

/** Form Anggaran walidata (walidata) — upsert ccd_budgets. */
export async function POST(request: Request) {
  return apiHandler(async () => {
    await requireRole("walidata");
    const result = await setAnggaran(await readJson(request));
    return NextResponse.json(result);
  });
}
