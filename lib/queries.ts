import { query, queryOne } from "./db";
import { topicFromMasterIk } from "./evalIk";
import type { DeskripsiRow, IndikatorRow, UserRow } from "./types";

/**
 * Query baca (server-only) — padanan fungsi baca di DescController,
 * IndicatorsController, RensiController, CcdBenchmarkController, dan
 * WalidataController/ResumanController. Soft-delete diabaikan (deleted_at IS NULL).
 */

type Row = Record<string, unknown>;
const sel = (rows: Row[]) => rows;

export function segmentsOf(code: string): string[] {
  return code.split("-");
}

/** Susunan detailcode: tujuan/sasaran/program/kegiatan/subkegiatan untuk satu master_id. */
export async function detailCode(masterIdOrIk: string) {
  const masterId = masterIdOrIk.slice(0, 14);
  const [tj, ss, pg, kg] = segmentsOf(masterId);
  const level = async (where: string, params: unknown[]) => {
    const desc = await queryOne<Row>(
      `SELECT master_id, tj_id, ss_id, pg_id, kg_id, sk_id, deskripsi_1, deskripsi_2 FROM ccd_descs
        WHERE ${where} AND deleted_at IS NULL ORDER BY master_id LIMIT 1`,
      params,
    );
    if (!desc) return { deskripsi_1: "", deskripsi_2: "" } as Row;
    const indicators = await query<Row>(
      `SELECT * FROM ccd_indicators WHERE master_id = $1 AND deleted_at IS NULL ORDER BY master_ik`,
      [desc.master_id],
    );
    return { ...desc, indicators: sel(indicators) };
  };
  const [tujuan, sasaran, program, kegiatan, subkegiatan] = await Promise.all([
    level("tj_id=$1 AND ss_id='00' AND pg_id='00' AND kg_id='00' AND sk_id='00'", [tj]),
    level("tj_id=$1 AND ss_id=$2 AND pg_id='00' AND kg_id='00' AND sk_id='00'", [tj, ss]),
    level("tj_id=$1 AND ss_id=$2 AND pg_id=$3 AND kg_id='00' AND sk_id='00'", [tj, ss, pg]),
    level("tj_id=$1 AND ss_id=$2 AND pg_id=$3 AND kg_id=$4 AND sk_id='00'", [tj, ss, pg, kg]),
    level("master_id=$1", [masterId]),
  ]);
  return { tujuan, sasaran, program, kegiatan, subkegiatan };
}

/** Semua deskripsi (untuk Jelajah Renstra di sisi klien). */
export async function allDescs(): Promise<DeskripsiRow[]> {
  return query<DeskripsiRow>(
    `SELECT master_id, tj_id, ss_id, pg_id, kg_id, sk_id, deskripsi_1, deskripsi_2, tahun
       FROM ccd_descs WHERE deleted_at IS NULL ORDER BY master_id`,
  );
}

export async function getDescription(masterId: string) {
  return queryOne("SELECT deskripsi_1, deskripsi_2 FROM ccd_descs WHERE master_id=$1 AND deleted_at IS NULL", [masterId]);
}

/** getallindikator: { des, ind } untuk halaman view/print/ukur-kinerja/iku. */
export async function getAllIndikator(masterIk: string) {
  const masterId = masterIk.slice(0, 14);
  const [des, ind] = await Promise.all([
    queryOne("SELECT tahun, deskripsi_1, deskripsi_2 FROM ccd_descs WHERE master_id=$1 AND deleted_at IS NULL", [masterId]),
    queryOne<Row>("SELECT * FROM ccd_indicators WHERE master_ik=$1 AND deleted_at IS NULL", [masterIk]),
  ]);
  return { des, ind };
}

export async function getBudgetRow(masterIk: string) {
  return queryOne<Row>("SELECT * FROM ccd_budgets WHERE master_ik=$1", [masterIk]);
}

export async function getIndikatorDanBudget(masterIk: string) {
  const [indikator, budget] = await Promise.all([
    queryOne<Row>("SELECT * FROM ccd_indicators WHERE master_ik=$1 AND deleted_at IS NULL", [masterIk]),
    getBudgetRow(masterIk),
  ]);
  return { indikator, budget };
}

export async function getAnalisa(masterIk: string) {
  return queryOne<Row>(
    "SELECT masalah, solusi, analisa FROM ccd_indicators WHERE master_ik=$1 AND deleted_at IS NULL",
    [masterIk],
  );
}

/** Pencarian indikator berawalan teks (getIndi). */
export async function searchIndikator(prefix: string) {
  const escaped = prefix.replace(/[%_\\]/g, "\\$&");
  return query<Row>(
    `SELECT master_ik, indikator FROM ccd_indicators
      WHERE indikator LIKE $1 ESCAPE '\\' AND deleted_at IS NULL ORDER BY master_ik LIMIT 20`,
    [`${escaped}%`],
  );
}

export async function getIndiData(masterIk: string) {
  return query<Row>("SELECT * FROM ccd_indicators WHERE master_ik=$1 AND deleted_at IS NULL", [masterIk]);
}

/** deskripsiMap untuk daftar Sub Kegiatan (sk-list). */
export async function deskripsiMap() {
  const descs = await query<Row>("SELECT master_id, deskripsi_1 FROM ccd_descs WHERE deleted_at IS NULL");
  const descMap = new Map(descs.map((d) => [String(d.master_id), String(d.deskripsi_1)]));
  const indicators = await query<Row>(
    "SELECT master_ik, indikator FROM ccd_indicators WHERE master_ik IS NOT NULL AND deleted_at IS NULL ORDER BY master_ik",
  );
  return indicators
    .filter((i) => /^\d{2}(-\d{2}){5}$/.test(String(i.master_ik)) && !String(i.master_ik).split("-").includes("00"))
    .map((i) => {
      const seg = String(i.master_ik).split("-");
      const skId = seg.slice(0, 5).join("-");
      const kgSeg = [...seg.slice(0, 5)]; kgSeg[4] = "00";
      const pgSeg = [...kgSeg]; pgSeg[3] = "00";
      return {
        program: { id: pgSeg.join("-"), deskripsi: descMap.get(pgSeg.join("-")) ?? "" },
        kegiatan: { id: kgSeg.join("-"), deskripsi: descMap.get(kgSeg.join("-")) ?? "" },
        subkegiatan: { id: skId, deskripsi: descMap.get(skId) ?? "" },
        indikator: { id: String(i.master_ik), deskripsi: String(i.indikator) },
      };
    });
}

/** Data Rencana Aksi (RensiController::rensi) untuk tahun berjalan. */
export async function rensiData() {
  const suffix = new Date().getFullYear() - 2025;
  if (suffix < 1 || suffix > 5) return [];
  const descs = await query<Row>(
    `SELECT master_id, deskripsi_1 AS deskripsi FROM ccd_descs WHERE deleted_at IS NULL ORDER BY master_id`,
  );
  const indicators = await query<Row>(
    `SELECT i.master_id, i.ik_id, i.master_ik, i.indikator, i.satuan, i.iku_penjab,
            i.t${suffix} AS tgt, i.tt${suffix}_tw1 AS ttw1, i.tt${suffix}_tw2 AS ttw2,
            i.tt${suffix}_tw3 AS ttw3, i.tt${suffix}_tw4 AS ttw4,
            b.t${suffix} AS anggaran
       FROM ccd_indicators i LEFT JOIN ccd_budgets b ON b.master_ik = i.master_ik
      WHERE i.deleted_at IS NULL ORDER BY i.master_ik`,
  );
  const byMaster = new Map<string, Row[]>();
  for (const ind of indicators) {
    const key = String(ind.master_id);
    byMaster.set(key, [...(byMaster.get(key) ?? []), { ...ind, budget: ind.anggaran === null ? null : { anggaran: ind.anggaran } }]);
  }
  return descs.map((d) => ({
    master_id: String(d.master_id),
    deskripsi: d.deskripsi as string,
    ketegori: topicFromMasterIk(`${d.master_id}-01`) ?? "Tujuan",
    indicators: (byMaster.get(String(d.master_id)) ?? []) as unknown as Record<string, unknown>[],
  }));
}

/** allIndicators (list-kerja). */
export async function allIndicators() {
  const rows = await query<Row>(
    `SELECT i.master_ik, i.master_id, i.ik_id, i.indikator, i.satuan, i.baseline,
            i.t1,i.t2,i.t3,i.t4,i.t5, i.iku_alasan, i.iku_formulasi, i.iku_tipehitung,
            i.iku_do, i.iku_sumberdata, i.iku_penjab,
            d.deskripsi_1 AS desk_deskripsi_1
       FROM ccd_indicators i LEFT JOIN ccd_descs d ON d.master_id = i.master_id AND d.deleted_at IS NULL
      WHERE i.deleted_at IS NULL ORDER BY i.master_ik`,
  );
  return rows.map((r) => ({
    master_ik: String(r.master_ik),
    kategori: topicFromMasterIk(String(r.master_ik)) ?? "Tujuan",
    deskripsi: { master_id: r.master_id, deskripsi_1: r.desk_deskripsi_1 as string | null },
    indikator: r.indikator as string,
  }));
}

const suffixFor = (tahun: number) => tahun - 2025;
const validYear = (tahun: number) => tahun >= 2026 && tahun <= 2030;

/** Rekap Sub Kegiatan (allSK) — INNER JOIN budgets seperti Laravel. */
export async function rekapSK(tahun: number) {
  if (!validYear(tahun)) return null;
  const s = suffixFor(tahun);
  return query<Row>(
    `SELECT d.master_id, d.deskripsi_1, d.deskripsi_2, i.indikator,
            b.master_ik AS ik_id, b.t${s} AS ta,
            b.ct${s}_tw1 AS ra1, b.ct${s}_tw2 AS ra2, b.ct${s}_tw3 AS ra3, b.ct${s}_tw4 AS ra4,
            i.t${s} AS tk,
            i.ct${s}_tw1 AS rk1, i.ct${s}_tw2 AS rk2, i.ct${s}_tw3 AS rk3, i.ct${s}_tw4 AS rk4
       FROM ccd_indicators i
       JOIN ccd_descs d ON d.master_id = i.master_id
       JOIN ccd_budgets b ON b.master_ik = i.master_ik
      WHERE d.sk_id <> '00' AND i.deleted_at IS NULL AND d.deleted_at IS NULL
      ORDER BY d.master_id`,
  );
}

async function rekapLevel(
  tahun: number,
  where: string,
  prefixLen: number,
): Promise<Array<Record<string, unknown> & { indicators: Record<string, unknown>[] }> | null> {
  if (!validYear(tahun)) return null;
  const s = suffixFor(tahun);
  const descs = await query<Row>(
    `SELECT master_id, deskripsi_1, deskripsi_2 FROM ccd_descs
      WHERE ${where} AND deleted_at IS NULL ORDER BY master_id`,
  );
  if (descs.length === 0) return descs.map((d) => ({ ...d, indicators: [] }));
  const indicators = await query<Row>(
    `SELECT i.master_id, i.master_ik, i.indikator,
            i.t${s} AS tk,
            i.ct${s}_tw1 AS rk1, i.ct${s}_tw2 AS rk2, i.ct${s}_tw3 AS rk3, i.ct${s}_tw4 AS rk4,
            (SELECT SUM(b.t${s}) FROM ccd_budgets b WHERE b.master_ik LIKE SUBSTRING(i.master_ik,1,${prefixLen}) || '%') AS ta,
            (SELECT SUM(b.ct${s}_tw1) FROM ccd_budgets b WHERE b.master_ik LIKE SUBSTRING(i.master_ik,1,${prefixLen}) || '%') AS ra1,
            (SELECT SUM(b.ct${s}_tw2) FROM ccd_budgets b WHERE b.master_ik LIKE SUBSTRING(i.master_ik,1,${prefixLen}) || '%') AS ra2,
            (SELECT SUM(b.ct${s}_tw3) FROM ccd_budgets b WHERE b.master_ik LIKE SUBSTRING(i.master_ik,1,${prefixLen}) || '%') AS ra3,
            (SELECT SUM(b.ct${s}_tw4) FROM ccd_budgets b WHERE b.master_ik LIKE SUBSTRING(i.master_ik,1,${prefixLen}) || '%') AS ra4
       FROM ccd_indicators i
      WHERE i.deleted_at IS NULL AND i.master_id IN (${descs.map((d) => `'${String(d.master_id).replace(/'/g, "")}'`).join(",")})
      ORDER BY i.master_ik`,
  );
  const byMaster = new Map<string, Row[]>();
  for (const ind of indicators) {
    const key = String(ind.master_id);
    byMaster.set(key, [...(byMaster.get(key) ?? []), ind]);
  }
  return descs.map((d) => ({ ...d, indicators: byMaster.get(String(d.master_id)) ?? [] } as Record<string, unknown> & { indicators: Record<string, unknown>[] }));
}

export const rekapKG = (tahun: number) => rekapLevel(tahun, "sk_id='00' AND kg_id<>'00'", 11);
export const rekapPG = (tahun: number) => rekapLevel(tahun, "sk_id='00' AND kg_id='00' AND pg_id<>'00'", 8);
export const rekapSS = (tahun: number) => rekapLevel(tahun, "sk_id='00' AND kg_id='00' AND pg_id='00' AND ss_id<>'00'", 5);

/** Daftar kegiatan untuk finder Sub Kegiatan Baru (lstsk). */
export async function listKegiatan(): Promise<Array<{ master_id: string; deskripsi_1: string }>> {
  return query<{ master_id: string; deskripsi_1: string }>(
    `SELECT master_id, deskripsi_1 FROM ccd_descs
      WHERE tj_id<>'00' AND ss_id<>'00' AND pg_id<>'00' AND kg_id<>'00' AND sk_id='00' AND deleted_at IS NULL
      ORDER BY master_id`,
  );
}

export async function skMax(masterId: string): Promise<number> {
  const row = await queryOne<Row>(
    `SELECT COALESCE(MAX(sk_id::int), 0) + 1 AS next_sk FROM ccd_descs WHERE master_id LIKE $1 AND deleted_at IS NULL`,
    [`${masterId.slice(0, 11)}%`],
  );
  return Number(row?.next_sk ?? 1);
}

/* ------------------------------------------------------------------ */
/* Benchmarks / Nilai Kinerja                                          */
/* ------------------------------------------------------------------ */

export async function getBenchmark(masterIk: string, tahun: number, triwulan: number) {
  return queryOne<Row>(
    "SELECT * FROM ccd_benchmarks WHERE master_ik=$1 AND tahun=$2 AND triwulan=$3 AND deleted_at IS NULL",
    [masterIk, tahun, triwulan],
  );
}

export const KATEGORI_CONDITIONS: Record<string, [string, string, string][]> = {
  Sasaran: [["tj_id", "!=", "00"], ["ss_id", "!=", "00"], ["pg_id", "=", "00"], ["kg_id", "=", "00"], ["sk_id", "=", "00"]],
  Program: [["tj_id", "!=", "00"], ["ss_id", "!=", "00"], ["pg_id", "!=", "00"], ["kg_id", "=", "00"], ["sk_id", "=", "00"]],
  Kegiatan: [["tj_id", "!=", "00"], ["ss_id", "!=", "00"], ["pg_id", "!=", "00"], ["kg_id", "!=", "00"], ["sk_id", "=", "00"]],
  "Sub Kegiatan": [["tj_id", "!=", "00"], ["ss_id", "!=", "00"], ["pg_id", "!=", "00"], ["kg_id", "!=", "00"], ["sk_id", "!=", "00"]],
};

/** Peta bidang & kode pokok per master_ik (CcdBenchmarkController::mapkodepenjab). */
export const PENJAB_MAP: Record<string, { penjab: string; kodepok: string }> = {
  "01-02-03-01-01-01": { penjab: "PORA", kodepok: "2.19.04.2.01.0002" },
  "01-02-03-01-00-01": { penjab: "PORA", kodepok: "2.19.04.2.01" },
  "01-02-03-00-00-01": { penjab: "PORA", kodepok: "2.19.04" },
  "01-02-01-03-01-01": { penjab: "PORA", kodepok: "2.19.03.2.04.0005" },
  "01-02-01-03-00-01": { penjab: "PORA", kodepok: "2.19.03.2.04" },
  "01-02-01-02-01-01": { penjab: "PORA", kodepok: "2.19.03.2.03.0007" },
  "01-02-01-02-00-01": { penjab: "PORA", kodepok: "2.19.03.2.03" },
  "01-02-01-01-01-01": { penjab: "PORA", kodepok: "2.19.03.2.02.0006" },
  "01-02-01-01-00-01": { penjab: "PORA", kodepok: "2.19.03.2.02" },
  "01-02-01-00-00-01": { penjab: "PORA", kodepok: "2.19.03" },
  "01-02-02-02-01-01": { penjab: "PORA", kodepok: "2.19.02.2.02.0003" },
  "01-02-02-02-00-01": { penjab: "PORA", kodepok: "2.19.02.2.02" },
  "01-02-02-01-02-01": { penjab: "PORA", kodepok: "2.19.02.2.01.0015" },
  "01-02-02-01-01-01": { penjab: "PORA", kodepok: "2.19.02.2.01.0013" },
  "01-02-02-01-00-01": { penjab: "PORA", kodepok: "2.19.02.2.01" },
  "01-02-02-00-00-01": { penjab: "PORA", kodepok: "2.19.02" },
  "01-01-02-01-02-01": { penjab: "PTK", kodepok: "1.01.04.2.01.0002" },
  "01-01-02-01-01-01": { penjab: "PTK", kodepok: "1.01.04.2.01.0001" },
  "01-01-02-01-00-01": { penjab: "PTK", kodepok: "1.01.04.2.01" },
  "01-01-02-01-00-02": { penjab: "PTK", kodepok: "1.01.04.2.01" },
  "01-01-02-00-00-01": { penjab: "PTK", kodepok: "1.01.04" },
  "01-01-01-02-05-01": { penjab: "DIKMAS", kodepok: "1.01.02.2.04.0046" },
  "01-01-01-02-04-01": { penjab: "DIKMAS", kodepok: "1.01.02.2.04.0018" },
  "01-01-01-02-03-01": { penjab: "DIKMAS", kodepok: "1.01.02.2.04.0017" },
  "01-01-01-02-01-01": { penjab: "DIKMAS", kodepok: "1.01.02.2.04.0010" },
  "01-01-01-02-02-01": { penjab: "DIKMAS", kodepok: "1.01.02.2.04.00" },
  "01-01-01-02-00-01": { penjab: "DIKMAS", kodepok: "1.01.02.2.04" },
  "01-01-01-01-08-01": { penjab: "PAUD", kodepok: "1.01.02.2.03.0046" },
  "01-01-01-01-07-01": { penjab: "PAUD", kodepok: "1.01.02.2.03.0045" },
  "01-01-01-01-06-01": { penjab: "PAUD", kodepok: "1.01.02.2.03.0039" },
  "01-01-01-01-05-01": { penjab: "PAUD", kodepok: "1.01.02.2.03.0026" },
  "01-01-01-01-04-01": { penjab: "PAUD", kodepok: "1.01.02.2.03.0018" },
  "01-01-01-01-03-01": { penjab: "PAUD", kodepok: "1.01.02.2.03.0016" },
  "01-01-01-01-01-01": { penjab: "PAUD", kodepok: "1.01.02.2.03.0002" },
  "01-01-01-01-02-01": { penjab: "PAUD", kodepok: "1.01.02.2.03.00" },
  "01-01-01-01-00-01": { penjab: "PAUD", kodepok: "1.01.02.2.03" },
  "01-01-01-01-00-02": { penjab: "PAUD", kodepok: "1.01.02.2.03" },
  "01-01-01-04-00-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02" },
  "01-01-01-04-00-02": { penjab: "SEKMEN", kodepok: "1.01.02.2.02" },
  "01-01-01-04-00-03": { penjab: "SEKMEN", kodepok: "1.01.02.2.02" },
  "01-01-01-03-16-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0055" },
  "01-01-01-03-15-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0054" },
  "01-01-01-03-14-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0051" },
  "01-01-01-03-13-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0050" },
  "01-01-01-03-12-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0049" },
  "01-01-01-03-11-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0048" },
  "01-01-01-03-10-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0047" },
  "01-01-01-03-09-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0039" },
  "01-01-01-03-17-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0038" },
  "01-01-01-03-08-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0029" },
  "01-01-01-03-07-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0028" },
  "01-01-01-03-06-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0025" },
  "01-01-01-03-04-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0014" },
  "01-01-01-03-03-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0011" },
  "01-01-01-03-02-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01.0006" },
  "01-01-01-03-00-01": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01" },
  "01-01-01-03-00-02": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01" },
  "01-01-01-03-00-03": { penjab: "SEKOLAH DASAR", kodepok: "1.01.02.2.01" },
  "01-01-01-00-00-01": { penjab: "-", kodepok: "1.01.02" },
  "01-03-01-04-03-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.09.0010" },
  "01-03-01-04-02-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.09.0009" },
  "01-03-01-04-01-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.09.0002" },
  "01-03-01-04-00-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.09" },
  "01-03-01-03-02-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.08.0004" },
  "01-03-01-03-01-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.08.0002" },
  "01-03-01-03-00-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.08" },
  "01-03-01-05-03-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.07.0010" },
  "01-03-01-05-00-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.07" },
  "01-03-01-02-04-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.06.0004" },
  "01-03-01-02-03-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.06.0003" },
  "01-03-01-02-02-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.06.0002" },
  "01-03-01-02-01-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.06.0001" },
  "01-03-01-02-00-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.06" },
  "01-03-01-01-03-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.02.0007" },
  "01-03-01-01-02-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.02.0003" },
  "01-03-01-01-01-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.02.0001" },
  "01-03-01-01-00-01": { penjab: "SEKRETARIAT", kodepok: "1.01.01.2.02" },
  "01-03-02-01-03-01": { penjab: "PEP", kodepok: "1.01.01.2.01.0007" },
  "01-03-02-01-02-01": { penjab: "PEP", kodepok: "1.01.01.2.01.0006" },
  "01-03-02-01-01-01": { penjab: "PEP", kodepok: "1.01.01.2.01.0001" },
  "01-03-02-01-00-01": { penjab: "PEP", kodepok: "1.01.01.2.01" },
  "01-03-02-00-00-01": { penjab: "PEP", kodepok: "1.01.01" },
  "01-01-01-04-14-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.0067" },
  "01-01-01-04-13-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.0060" },
  "01-01-01-04-16-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.0059" },
  "01-01-01-04-12-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.0058" },
  "01-01-01-04-11-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.0052" },
  "01-01-01-04-10-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.0042" },
  "01-01-01-04-08-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.0038" },
  "01-01-01-04-07-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.0014" },
  "01-01-01-04-04-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.0024" },
  "01-01-01-04-03-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.0014" },
  "01-01-01-04-02-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.0012" },
  "01-01-01-04-01-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.00" },
  "01-01-01-04-05-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.00" },
  "01-01-01-04-06-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.00" },
  "01-01-01-04-09-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.00" },
  "01-01-01-04-15-01": { penjab: "SEKMEN", kodepok: "1.01.02.2.02.00" },
};

export async function nilaiKinerja(kategori: string, tahun: number, triwulan: number) {
  const conds = KATEGORI_CONDITIONS[kategori] ?? [];
  const where = conds.map(([col, op, val]) => `d.${col} ${op} '${val}'`).join(" AND ");
  const rows = await query<Row>(
    `SELECT b.id, b.master_ik, b.tahun, b.triwulan, b.targ_kinerja, b.real_kinerja, b.capn_kinerja,
            b.targ_finance, b.real_finance, b.capn_keuangan, b.masalah, b.solusi, b.analisa,
            i.master_id AS desc_master_id, i.indikator, d.deskripsi_1 AS deskripsi, d.deskripsi_2 AS deskripsi_2
       FROM ccd_benchmarks b
       JOIN ccd_indicators i ON i.master_ik = b.master_ik
       JOIN ccd_descs d ON d.master_id = i.master_id
      WHERE b.tahun = $1 AND b.triwulan = $2 AND b.deleted_at IS NULL AND d.deleted_at IS NULL ${where ? `AND ${where}` : ""}
      ORDER BY d.master_id, i.master_ik`,
    [tahun, triwulan],
  );
  return {
    success: true,
    filters: { kategori, tahun, triwulan },
    data: rows.map((b) => ({
      id: b.id,
      master_id: b.desc_master_id,
      master_ik: b.master_ik,
      deskripsi: b.deskripsi,
      indikator: b.indikator,
      triwulan: b.triwulan,
      kinerja: { target: b.targ_kinerja, realisasi: b.real_kinerja, capaian: b.capn_kinerja },
      permasalahan: b.masalah,
      solusi: b.solusi,
      analisis: b.analisa,
      keuangan: { target: b.targ_finance, realisasi: b.real_finance, capaian: b.capn_keuangan },
    })),
    pjk: PENJAB_MAP,
  };
}

/* ------------------------------------------------------------------ */
/* Walidata & Resuman                                                  */
/* ------------------------------------------------------------------ */

export async function walidataDescs(): Promise<DeskripsiRow[]> {
  return query<DeskripsiRow>(
    "SELECT master_id, tj_id, ss_id, pg_id, kg_id, sk_id, deskripsi_1, deskripsi_2, tahun FROM ccd_descs WHERE deleted_at IS NULL ORDER BY master_id",
  );
}

export async function walidataIndicators(): Promise<IndikatorRow[]> {
  return query<IndikatorRow>(
    "SELECT * FROM ccd_indicators WHERE deleted_at IS NULL ORDER BY master_ik",
  );
}

export interface UsersPage {
  rows: UserRow[];
  total: number;
  page: number;
  perPage: number;
}

export async function usersList(opts: { q?: string; role?: string; page?: number; perPage?: number }): Promise<UsersPage> {
  const perPage = opts.perPage ?? 10;
  const page = Math.max(1, opts.page ?? 1);
  const conds: string[] = [];
  const params: unknown[] = [];
  if (opts.q) {
    params.push(`%${opts.q}%`);
    conds.push(`(name ILIKE $${params.length} OR email ILIKE $${params.length})`);
  }
  if (opts.role) {
    params.push(opts.role);
    conds.push(`role = $${params.length}`);
  }
  const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
  const totalRow = await queryOne<Row>(`SELECT COUNT(*)::int AS c FROM users ${where}`, params);
  params.push(perPage, (page - 1) * perPage);
  const rows = await query<UserRow>(
    `SELECT id, name, email, role,
            to_char(created_at, 'DD-MM-YYYY HH24:MI') AS created_at,
            to_char(updated_at, 'DD-MM-YYYY HH24:MI') AS updated_at
       FROM users ${where} ORDER BY id LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  return { rows: rows.map((r) => ({ ...r, id: Number(r.id) })), total: Number(totalRow?.c ?? 0), page, perPage };
}

export async function userById(id: number): Promise<UserRow | null> {
  const row = await queryOne<UserRow>(
    `SELECT id, name, email, role,
            to_char(created_at, 'DD-MM-YYYY HH24:MI') AS created_at,
            to_char(updated_at, 'DD-MM-YYYY HH24:MI') AS updated_at
       FROM users WHERE id = $1`,
    [id],
  );
  return row ? { ...row, id: Number(row.id) } : null;
}
