import { NextResponse } from "next/server";
import { apiHandler } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { nilaiKinerja, KATEGORI_CONDITIONS } from "@/lib/queries";

/** CcdBenchmarkController::nilaiKinerja */
export async function GET(request: Request) {
  return apiHandler(async () => {
    await requireUser();
    const url = new URL(request.url);
    const kategori = url.searchParams.get("kategori") ?? "";
    const tahun = Number(url.searchParams.get("tahun"));
    const triwulan = Number(url.searchParams.get("triwulan"));
    if (!(kategori in KATEGORI_CONDITIONS) || tahun < 2026 || tahun > 2030 || triwulan < 1 || triwulan > 4) {
      return NextResponse.json({ message: "Filter tidak valid." }, { status: 422 });
    }
    return NextResponse.json(await nilaiKinerja(kategori, tahun, triwulan));
  });
}
