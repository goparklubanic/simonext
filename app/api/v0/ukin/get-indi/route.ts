import { NextResponse } from "next/server";
import { apiHandler, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { searchIndikator } from "@/lib/queries";

/** IndicatorsController::getIndi — pencarian indikator berawalan teks. */
export async function POST(request: Request) {
  return apiHandler(async () => {
    await requireUser();
    const body = await readJson(request);
    const data = String(body.data ?? "");
    if (!data) return NextResponse.json({ message: "data wajib diisi", errors: { data: ["wajib"] } }, { status: 422 });
    const result = await searchIndikator(data);
    return NextResponse.json({ message: "data ditemukan", data: result });
  });
}
