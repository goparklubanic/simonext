import ExcelJS from "exceljs";

/**
 * Builder export penilaian kinerja (server-only): memetakan baris
 * nilaiKinerja() ke baris datar spreadsheet, lalu menulisnya sebagai
 * XLSX atau CSV lewat ExcelJS. Kolom mengikuti tabel penilaian kinerja.
 */

export interface NilaiKinerjaExportRow {
  master_ik: unknown;
  deskripsi?: unknown;
  indikator?: unknown;
  triwulan?: unknown;
  kinerja: { target: unknown; realisasi: unknown; capaian: unknown };
  permasalahan?: unknown;
  solusi?: unknown;
  analisis?: unknown;
  keuangan: { target: unknown; realisasi: unknown; capaian: unknown };
}

export type NilaiKinerjaPjkMap = Record<
  string,
  { bidang?: string; penjab?: string; kodepok?: string }
>;

export type ExportFormat = "csv" | "xlsx";

/** Nilai numerik Neon kembali sebagai string; kosong/tidak valid -> null (sel kosong). */
function numOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function strOrEmpty(v: unknown): string {
  return v === null || v === undefined ? "" : String(v);
}

const COLUMNS: { header: string; key: string; width: number }[] = [
  { header: "Bidang", key: "bidang", width: 18 },
  { header: "Kode Pokok", key: "kodepok", width: 20 },
  { header: "Master IK", key: "master_ik", width: 24 },
  { header: "Deskripsi", key: "deskripsi", width: 42 },
  { header: "Indikator", key: "indikator", width: 42 },
  { header: "Triwulan", key: "triwulan", width: 10 },
  { header: "Kinerja - Target", key: "kinerjaTarget", width: 17 },
  { header: "Kinerja - Realisasi", key: "kinerjaRealisasi", width: 19 },
  { header: "Kinerja - Capaian (%)", key: "kinerjaCapaian", width: 21 },
  { header: "Permasalahan", key: "permasalahan", width: 36 },
  { header: "Solusi", key: "solusi", width: 36 },
  { header: "Analisis Ketercapaian", key: "analisis", width: 36 },
  { header: "Keuangan - Target", key: "keuanganTarget", width: 19 },
  { header: "Keuangan - Realisasi", key: "keuanganRealisasi", width: 21 },
  { header: "Keuangan - Capaian (%)", key: "keuanganCapaian", width: 23 },
];

function buildWorkbook(rows: NilaiKinerjaExportRow[], pjk: NilaiKinerjaPjkMap): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Penilaian Kinerja");
  ws.columns = COLUMNS as unknown as ExcelJS.Column[];
  ws.addRows(
    rows.map((row) => {
      const masterIk = strOrEmpty(row.master_ik);
      const p = pjk[masterIk] ?? {};
      return {
        bidang: p.bidang ?? p.penjab ?? "-",
        kodepok: p.kodepok ?? "-",
        master_ik: masterIk,
        deskripsi: strOrEmpty(row.deskripsi),
        indikator: strOrEmpty(row.indikator),
        triwulan: numOrNull(row.triwulan),
        kinerjaTarget: numOrNull(row.kinerja.target),
        kinerjaRealisasi: numOrNull(row.kinerja.realisasi),
        kinerjaCapaian: numOrNull(row.kinerja.capaian),
        permasalahan: strOrEmpty(row.permasalahan),
        solusi: strOrEmpty(row.solusi),
        analisis: strOrEmpty(row.analisis),
        keuanganTarget: numOrNull(row.keuangan.target),
        keuanganRealisasi: numOrNull(row.keuangan.realisasi),
        keuanganCapaian: numOrNull(row.keuangan.capaian),
      };
    }),
  );
  ws.getRow(1).font = { bold: true };
  ws.views = [{ state: "frozen", ySplit: 1 }];
  return wb;
}

/** XLSX: Buffer workbook. CSV: Buffer UTF-8 + BOM, delimiter ";" agar langsung rapi di Excel locale Indonesia. */
export async function buildNilaiKinerjaExport(
  rows: NilaiKinerjaExportRow[],
  pjk: NilaiKinerjaPjkMap,
  format: ExportFormat,
): Promise<Buffer> {
  const wb = buildWorkbook(rows, pjk);
  if (format === "xlsx") {
    return Buffer.from(await wb.xlsx.writeBuffer());
  }
  const csv = await wb.csv.writeBuffer({
    sheetName: "Penilaian Kinerja",
    formatterOptions: { delimiter: ";" },
  });
  return Buffer.concat([Buffer.from("\ufeff", "utf8"), Buffer.from(csv)]);
}
