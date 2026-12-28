import { NextResponse } from "next/server";
import { apiHandler } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { buildNilaiKinerjaExport, type ExportFormat } from "@/lib/export-nilai-kinerja";
import { nilaiKinerja, KATEGORI_CONDITIONS } from "@/lib/queries";

/** Unduhan penilaian kinerja sebagai CSV/XLSX dari data nilaiKinerja (kategori, tahun, triwulan). */
export async function GET(request: Request) {
  return apiHandler(async () => {
    await requireUser();
    const url = new URL(request.url);
    const kategori = url.searchParams.get("kategori") ?? "";
    const tahun = Number(url.searchParams.get("tahun"));
    const triwulan = Number(url.searchParams.get("triwulan"));
    const formatParam = url.searchParams.get("format") ?? "";
    if (!(kategori in KATEGORI_CONDITIONS) || tahun < 2026 || tahun > 2030 || triwulan < 1 || triwulan > 4) {
      return NextResponse.json({ message: "Filter tidak valid." }, { status: 422 });
    }
    if (formatParam !== "csv" && formatParam !== "xlsx") {
      return NextResponse.json({ message: "Format tidak valid." }, { status: 422 });
    }
    const format: ExportFormat = formatParam;
    const { data, pjk } = await nilaiKinerja(kategori, tahun, triwulan);
    const body = await buildNilaiKinerjaExport(data, pjk, format);
    const slug = kategori.toLowerCase().replace(/\s+/g, "-");
    const filename = `penilaian-kinerja-${slug}-${tahun}-tw${triwulan}.${format}`;
    return new Response(new Uint8Array(body), {
      headers: {
        "Content-Type":
          format === "xlsx"
            ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            : "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  });
}
