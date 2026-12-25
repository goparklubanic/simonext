import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { saveBenchmark } from "@/lib/mutations";

/** CcdBenchmarkController::save (staff) — upsert capaian per triwulan. */
export async function POST(request: Request) {
  return apiHandler(async () => {
    await requireRole("staff");
    const result = await saveBenchmark(await readJson(request));
    return NextResponse.json(result);
  });
}
