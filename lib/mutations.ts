import { randomUUID } from "node:crypto";
import { query, queryOne } from "./db";
import { hashPassword } from "./auth";
import { HttpError } from "./http-error";

export { HttpError };

/**
 * Operasi tulis (server-only) — padanan mutasi di DescController,
 * IndicatorsController, CcdBenchmarkController, dan ResumanController.
 */

const MASTER_ID_RE = /^\d{2}(-\d{2}){4}$/;
const MASTER_IK_RE = /^\d{2}(-\d{2}){5}$/;
const SEG_RE = /^\d{2}$/;

type Body = Record<string, unknown>;
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const numOrNull = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));

function fail(errors: Record<string, string[]>, message = "Data tidak valid."): never {
  throw new HttpError(422, message, errors);
}

/* ------------------------------------------------------------------ */
/* Deskripsi                                                           */
/* ------------------------------------------------------------------ */

export async function updateDescription(body: Body) {
  const masterId = str(body.master_id);
  const deskripsi1 = str(body.deskripsi_1);
  if (!MASTER_ID_RE.test(masterId)) fail({ master_id: ["Format master_id tidak valid."] });
  if (!deskripsi1 || deskripsi1.length > 300) fail({ deskripsi_1: ["Deskripsi 1 wajib diisi (maks 300 karakter)."] });
  const rows = await query<Record<string, unknown>>(
    "UPDATE ccd_descs SET deskripsi_1=$2, deskripsi_2=$3, updated_at=now() WHERE master_id=$1 AND deleted_at IS NULL RETURNING master_id",
    [masterId, deskripsi1, str(body.deskripsi_2) || null],
  );
  if (rows.length === 0) throw new HttpError(404, "Deskripsi tidak ditemukan.");
  return { message: "success" };
}

const SEG_FIELDS = ["tj_id", "ss_id", "pg_id", "kg_id", "sk_id"] as const;

function descPayload(body: Body, masterId: string, partial: boolean) {
  const segments = masterId.split("-");
  const data: Record<string, unknown> = {};
  for (const [i, field] of SEG_FIELDS.entries()) {
    const v = body[field];
    if (v !== undefined && v !== "" && v !== null) {
      if (!SEG_RE.test(str(v))) fail({ [field]: ["Harus 2 digit angka."] });
      data[field] = str(v);
    } else if (!partial) {
      data[field] = segments[i] ?? "00";
    }
  }
  if (body.deskripsi_1 !== undefined) {
    if (!str(body.deskripsi_1) && !partial) fail({ deskripsi_1: ["Deskripsi 1 wajib diisi."] });
    if (str(body.deskripsi_1)) data.deskripsi_1 = str(body.deskripsi_1);
  } else if (!partial) fail({ deskripsi_1: ["Deskripsi 1 wajib diisi."] });
  if (body.deskripsi_2 !== undefined) data.deskripsi_2 = str(body.deskripsi_2);
  else if (!partial) data.deskripsi_2 = "";
  if (body.tahun !== undefined && body.tahun !== "" && body.tahun !== null) {
    const tahun = Number(body.tahun);
    if (!Number.isInteger(tahun) || tahun < 2000 || tahun > 2100) fail({ tahun: ["Tahun harus antara 2000 dan 2100."] });
    data.tahun = tahun;
  }
  return data;
}

async function applyUpdate(table: string, keyCol: string, keyVal: string, data: Record<string, unknown>) {
  const keys = Object.keys(data);
  if (keys.length === 0) return;
  const sets = keys.map((k, i) => `${k}=$${i + 2}`).join(", ");
  await query(`UPDATE ${table} SET ${sets}, updated_at=now() WHERE ${keyCol}=$1`, [keyVal, ...keys.map((k) => data[k])]);
}

export async function descStore(body: Body) {
  const masterId = str(body.master_id);
  if (!MASTER_ID_RE.test(masterId)) fail({ master_id: ["Format master_id harus TJ-SS-PG-KG-SK (2 digit per segmen)."] });
  const existing = await queryOne("SELECT master_id FROM ccd_descs WHERE master_id=$1", [masterId]);
  if (existing) fail({ master_id: ["Master ID sudah digunakan."] });
  const data: Record<string, unknown> = { master_id: masterId, ...descPayload(body, masterId, false) };
  const cols = Object.keys(data);
  const row = await queryOne<Record<string, unknown>>(
    `INSERT INTO ccd_descs (${cols.join(",")}, created_at, updated_at) VALUES (${cols.map((_, i) => `$${i + 1}`).join(",")}, now(), now()) RETURNING *`,
    cols.map((c) => data[c]),
  );
  return { status: "success", message: "Deskripsi berhasil ditambahkan.", data: row };
}

export async function descSave(masterIdParam: string, body: Body) {
  const masterId = masterIdParam || str(body.master_id);
  if (!masterId) throw new HttpError(422, "master_id wajib diisi.");
  const existing = await queryOne("SELECT master_id FROM ccd_descs WHERE master_id=$1 AND deleted_at IS NULL", [masterId]);
  if (!existing) throw new HttpError(404, "Deskripsi tidak ditemukan.");
  await applyUpdate("ccd_descs", "master_id", masterId, descPayload(body, masterId, true));
  const fresh = await queryOne("SELECT * FROM ccd_descs WHERE master_id=$1", [masterId]);
  return { status: "success", message: "Deskripsi berhasil diperbarui.", data: fresh };
}

export async function descDestroy(masterIdParam: string) {
  if (!masterIdParam) throw new HttpError(422, "master_id wajib diisi.");
  const existing = await queryOne<Record<string, unknown>>(
    "SELECT master_id FROM ccd_descs WHERE master_id=$1 AND deleted_at IS NULL",
    [masterIdParam],
  );
  if (!existing) throw new HttpError(404, "Deskripsi tidak ditemukan.");
  const iks = await query<{ master_ik: string }>(
    "SELECT master_ik FROM ccd_indicators WHERE master_id=$1 AND deleted_at IS NULL",
    [masterIdParam],
  );
  if (iks.length > 0) {
    const list = iks.map((r) => `'${String(r.master_ik).replace(/'/g, "")}'`).join(",");
    await query(`DELETE FROM ccd_budgets WHERE master_ik IN (${list})`, []);
    await query("UPDATE ccd_indicators SET deleted_at=now(), updated_at=now() WHERE master_id=$1 AND deleted_at IS NULL", [masterIdParam]);
  }
  await query("UPDATE ccd_descs SET deleted_at=now(), updated_at=now() WHERE master_id=$1", [masterIdParam]);
  return { status: "success", message: "Deskripsi berhasil dihapus." };
}

/* ------------------------------------------------------------------ */
/* Indikator & Anggaran                                                */
/* ------------------------------------------------------------------ */

const IND_TEXT_FIELDS = ["indikator", "satuan", "baseline", "iku_alasan", "iku_formulasi", "iku_tipehitung", "iku_do", "iku_sumberdata", "iku_penjab"] as const;
const IND_NUM_FIELDS = ["t1", "t2", "t3", "t4", "t5", ...[1, 2, 3, 4, 5].flatMap((t) => [1, 2, 3, 4].map((tw) => `tt${t}_tw${tw}`)), ...[1, 2, 3, 4, 5].flatMap((t) => [1, 2, 3, 4].map((tw) => `ct${t}_tw${tw}`))] as const;

const BUDGET_FIELDS = ["t1", "t2", "t3", "t4", "t5", ...[1, 2, 3, 4, 5].flatMap((t) => [1, 2, 3, 4].map((tw) => `tt${t}_tw${tw}`)), ...[1, 2, 3, 4, 5].flatMap((t) => [1, 2, 3, 4].map((tw) => `ct${t}_tw${tw}`))] as const;

export async function upsertBudget(masterIk: string, raw: Body) {
  const data: Record<string, unknown> = {};
  for (const f of BUDGET_FIELDS) if (raw[f] !== undefined) data[f] = numOrNull(raw[f]);
  const existing = await queryOne<Record<string, unknown>>("SELECT budget_hash FROM ccd_budgets WHERE master_ik=$1", [masterIk]);
  if (existing) {
    await applyUpdate("ccd_budgets", "master_ik", masterIk, data);
  } else {
    const cols = ["budget_hash", "master_ik", ...Object.keys(data)];
    await query(
      `INSERT INTO ccd_budgets (${cols.join(",")}, created_at, updated_at) VALUES (${cols.map((_, i) => `$${i + 1}`).join(",")}, now(), now())`,
      [randomUUID(), masterIk, ...Object.values(data)],
    );
  }
  return true;
}

/** DescController::setindikator — form edit indikator (staff). */
export async function setIndikator(body: Body) {
  const masterIk = str(body.master_ik);
  if (!MASTER_IK_RE.test(masterIk)) fail({ master_ik: ["Format master_ik tidak valid."] });
  const exists = await queryOne("SELECT master_ik FROM ccd_indicators WHERE master_ik=$1 AND deleted_at IS NULL", [masterIk]);
  if (!exists) fail({ master_ik: ["Indikator tidak ditemukan."] });

  const indicatorData: Record<string, unknown> = {};
  const budgetData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    if (key.startsWith("vat")) budgetData[key.replace("vat", "t")] = value;
    else if (key.startsWith("cat")) budgetData[key.replace("cat", "ct")] = value;
    else if (key !== "_token" && key !== "_method") indicatorData[key] = value;
  }

  const allowedText = new Set<string>([...IND_TEXT_FIELDS, "ik_id"]);
  const allowedNum = new Set<string>(["t1", "t2", "t3", "t4", "t5", ...IND_NUM_FIELDS.filter((f) => f.startsWith("ct"))]);
  const upd: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(indicatorData)) {
    if (k === "master_ik") continue;
    if (allowedText.has(k)) upd[k] = v === "" ? null : str(v);
    else if (allowedNum.has(k)) upd[k] = numOrNull(v);
  }
  await applyUpdate("ccd_indicators", "master_ik", masterIk, upd);
  const ok = await upsertBudget(masterIk, budgetData);
  return { message: ok ? "success" : "budget failed" };
}

/** IndicatorsController::indi_update — form target kinerja walidata. */
export async function indiUpdate(body: Body) {
  const masterIk = str(body.master_ik);
  if (!MASTER_IK_RE.test(masterIk)) fail({ master_ik: ["Format master_ik tidak valid."] });
  const exists = await queryOne("SELECT master_ik FROM ccd_indicators WHERE master_ik=$1 AND deleted_at IS NULL", [masterIk]);
  if (!exists) throw new HttpError(404, "Indikator tidak ditemukan.");
  const upd: Record<string, unknown> = {};
  for (const f of IND_TEXT_FIELDS) if (body[f] !== undefined) upd[f] = body[f] === "" ? null : str(body[f]);
  if (body.ik_id !== undefined) upd.ik_id = str(body.ik_id);
  for (const f of IND_NUM_FIELDS) if (body[f] !== undefined) upd[f] = numOrNull(body[f]);
  await applyUpdate("ccd_indicators", "master_ik", masterIk, upd);
  const fresh = await queryOne("SELECT * FROM ccd_indicators WHERE master_ik=$1 AND deleted_at IS NULL", [masterIk]);
  return { success: true, data: fresh };
}

export async function setAnalisa(masterIk: string, body: Body) {
  const rows = await query<Record<string, unknown>>(
    "UPDATE ccd_indicators SET masalah=$2, solusi=$3, analisa=$4, updated_at=now() WHERE master_ik=$1 AND deleted_at IS NULL RETURNING master_ik",
    [masterIk, str(body.masalah) || null, str(body.solusi) || null, str(body.analisa) || null],
  );
  return rows.length > 0
    ? { status: "success", message: "Data berhasil disimpan" }
    : { status: "failded", message: "Data gagal disimpan" };
}

function indicatorPayload(body: Body, partial: boolean) {
  const data: Record<string, unknown> = {};
  for (const f of IND_TEXT_FIELDS) {
    if (body[f] !== undefined) data[f] = body[f] === "" ? null : str(body[f]);
    else if (!partial && f === "indikator") fail({ indikator: ["Indikator wajib diisi."] });
    else if (!partial && f === "satuan") fail({ satuan: ["Satuan wajib diisi."] });
  }
  if (body.ik_id !== undefined) data.ik_id = str(body.ik_id);
  for (const f of ["t1", "t2", "t3", "t4", "t5"] as const) if (body[f] !== undefined) data[f] = numOrNull(body[f]);
  if (body.master_id !== undefined) data.master_id = str(body.master_id);
  return data;
}

export async function indicatorStore(body: Body) {
  const masterIk = str(body.master_ik);
  const masterId = str(body.master_id);
  if (!MASTER_IK_RE.test(masterIk)) fail({ master_ik: ["Format master_ik harus TJ-SS-PG-KG-SK-IK."] });
  if (!MASTER_ID_RE.test(masterId)) fail({ master_id: ["Format master_id tidak valid."] });
  if (masterIk.slice(0, 14) !== masterId) fail({ master_id: ["master_id harus sama dengan 5 segmen pertama master_ik."] });
  const dup = await queryOne("SELECT master_ik FROM ccd_indicators WHERE master_ik=$1", [masterIk]);
  if (dup) fail({ master_ik: ["Master IK sudah digunakan."] });
  const descExists = await queryOne("SELECT master_id FROM ccd_descs WHERE master_id=$1 AND deleted_at IS NULL", [masterId]);
  if (!descExists) fail({ master_id: ["Master ID tidak ditemukan."] });
  const data = indicatorPayload(body, false);
  if (!data.ik_id) data.ik_id = masterIk.slice(-2);
  data.master_ik = masterIk;
  data.master_id = masterId;
  const cols = Object.keys(data);
  const row = await queryOne<Record<string, unknown>>(
    `INSERT INTO ccd_indicators (${cols.join(",")}, created_at, updated_at) VALUES (${cols.map((_, i) => `$${i + 1}`).join(",")}, now(), now()) RETURNING *`,
    cols.map((c) => data[c]),
  );
  return { status: "success", message: "Indikator berhasil ditambahkan.", data: row };
}

export async function indicatorSave(masterIkParam: string, body: Body) {
  const masterIk = masterIkParam || str(body.master_ik);
  if (!masterIk) throw new HttpError(422, "master_ik wajib diisi.");
  const exists = await queryOne("SELECT master_ik FROM ccd_indicators WHERE master_ik=$1 AND deleted_at IS NULL", [masterIk]);
  if (!exists) throw new HttpError(404, "Indikator tidak ditemukan.");
  const data = indicatorPayload(body, true);
  delete data.master_id;
  if (data.ik_id === "" || data.ik_id === null) data.ik_id = masterIk.slice(-2);
  await applyUpdate("ccd_indicators", "master_ik", masterIk, data);
  const fresh = await queryOne("SELECT * FROM ccd_indicators WHERE master_ik=$1 AND deleted_at IS NULL", [masterIk]);
  return { status: "success", message: "Indikator berhasil diperbarui.", data: fresh };
}

export async function indicatorDestroy(masterIk: string) {
  if (!masterIk) throw new HttpError(422, "master_ik wajib diisi.");
  const rows = await query<Record<string, unknown>>(
    "UPDATE ccd_indicators SET deleted_at=now(), updated_at=now() WHERE master_ik=$1 AND deleted_at IS NULL RETURNING master_ik",
    [masterIk],
  );
  if (rows.length === 0) throw new HttpError(404, "Indikator tidak ditemukan.");
  return { status: "success", message: "Indikator berhasil dihapus." };
}

/** Form Anggaran walidata (set-anggaran) — upsert ccd_budgets. */
export async function setAnggaran(body: Body) {
  const masterIk = str(body.master_ik);
  if (!MASTER_IK_RE.test(masterIk)) fail({ master_ik: ["Format master_ik tidak valid."] });
  const exists = await queryOne("SELECT master_ik FROM ccd_indicators WHERE master_ik=$1 AND deleted_at IS NULL", [masterIk]);
  if (!exists) fail({ master_ik: ["Indikator tidak ditemukan."] });
  await upsertBudget(masterIk, body);
  return { success: true, message: "Data anggaran berhasil disimpan." };
}

/** DescController::skbaru — buat Sub Kegiatan baru (+ indikator pertama + anggaran). */
export async function skBaru(body: Body) {
  const deskripsi = (body.deskripsi ?? {}) as Body;
  const indikator = (body.indikator ?? {}) as Body;
  const budget = (body.budget ?? {}) as Body;
  const masterId = str(deskripsi.master_id);
  const errors: Record<string, string[]> = {};
  if (!MASTER_ID_RE.test(masterId)) errors.master_id = ["Format master_id tidak valid."];
  if (!str(deskripsi.deskripsi_1)) errors.deskripsi_1 = ["Deskripsi wajib diisi."];
  if (!str(indikator.indikator)) errors.indikator = ["Indikator wajib diisi."];
  if (!str(indikator.satuan)) errors.satuan = ["Satuan wajib diisi."];
  if (Object.keys(errors).length) fail(errors, "Data sub kegiatan tidak valid.");

  const seg = masterId.split("-");
  const masterIk = `${masterId}-01`;
  const descData = {
    master_id: masterId,
    tj_id: str(deskripsi.tj_id) || seg[0],
    ss_id: str(deskripsi.ss_id) || seg[1],
    pg_id: str(deskripsi.pg_id) || seg[2],
    kg_id: str(deskripsi.kg_id) || seg[3],
    sk_id: str(deskripsi.sk_id) || seg[4],
    deskripsi_1: str(deskripsi.deskripsi_1),
    deskripsi_2: str(deskripsi.deskripsi_2),
  };
  const indData: Record<string, unknown> = {
    master_ik: masterIk,
    master_id: masterId,
    ik_id: "01",
    indikator: str(indikator.indikator),
    baseline: indikator.baseline === "" || indikator.baseline === undefined ? null : str(indikator.baseline),
    satuan: str(indikator.satuan),
    t1: numOrNull(indikator.t1), t2: numOrNull(indikator.t2), t3: numOrNull(indikator.t3),
    t4: numOrNull(indikator.t4), t5: numOrNull(indikator.t5),
    iku_alasan: str(indikator.iku_alasan) || null,
    iku_tipehitung: str(indikator.iku_tipehitung ?? indikator.tipehitung) || null,
    iku_formulasi: str(indikator.iku_formulasi ?? indikator.formulasi) || null,
    iku_do: str(indikator.iku_do ?? indikator.do) || null,
    iku_penjab: str(indikator.iku_penjab) || null,
    iku_sumberdata: str(indikator.iku_sumberdata ?? indikator.sumberdata) || null,
  };

  const cols = Object.keys(descData);
  await query(
    `INSERT INTO ccd_descs (${cols.join(",")}, created_at, updated_at) VALUES (${cols.map((_, i) => `$${i + 1}`).join(",")}, now(), now())
     ON CONFLICT (master_id) DO UPDATE SET ${cols.filter((c) => c !== "master_id").map((c) => `${c}=EXCLUDED.${c}`).join(",")}, updated_at=now(), deleted_at=NULL`,
    cols.map((c) => descData[c as keyof typeof descData]),
  );
  const icols = Object.keys(indData);
  await query(
    `INSERT INTO ccd_indicators (${icols.join(",")}, created_at, updated_at) VALUES (${icols.map((_, i) => `$${i + 1}`).join(",")}, now(), now())
     ON CONFLICT (master_ik) DO UPDATE SET ${icols.filter((c) => c !== "master_ik").map((c) => `${c}=EXCLUDED.${c}`).join(",")}, updated_at=now(), deleted_at=NULL`,
    icols.map((c) => indData[c]),
  );
  await upsertBudget(masterIk, budget);
  return { status: "success", message: "Data sub kegiatan berhasil disimpan.", data: { desk: descData, indi: indData } };
}

/* ------------------------------------------------------------------ */
/* Benchmark (ukur kinerja)                                            */
/* ------------------------------------------------------------------ */

export async function saveBenchmark(body: Body) {
  const masterIk = str(body.master_ik);
  const tahun = Number(body.tahun);
  const triwulan = Number(body.triwulan);
  const errors: Record<string, string[]> = {};
  if (!masterIk) errors.master_ik = ["master_ik wajib diisi."];
  if (!Number.isInteger(tahun)) errors.tahun = ["Tahun tidak valid."];
  if (!Number.isInteger(triwulan) || triwulan < 1 || triwulan > 4) errors.triwulan = ["Triwulan harus 1-4."];
  for (const f of ["targ_kinerja", "real_kinerja", "capn_kinerja", "capn_keuangan"] as const) {
    if (body[f] === undefined || body[f] === "" || Number.isNaN(Number(body[f]))) errors[f] = ["Harus angka."];
  }
  for (const f of ["targ_finance", "real_finance"] as const) {
    if (body[f] === undefined || body[f] === "") errors[f] = ["Wajib diisi."];
  }
  for (const f of ["masalah", "solusi", "analisa"] as const) {
    if (!str(body[f])) errors[f] = ["Wajib diisi."];
  }
  if (Object.keys(errors).length) fail(errors);
  const exists = await queryOne("SELECT master_ik FROM ccd_indicators WHERE master_ik=$1 AND deleted_at IS NULL", [masterIk]);
  if (!exists) fail({ master_ik: ["master_ik tidak ditemukan."] });

  const values = [
    masterIk, tahun, triwulan,
    numOrNull(body.targ_kinerja), numOrNull(body.real_kinerja), numOrNull(body.capn_kinerja),
    Math.trunc(Number(body.targ_finance)), Math.trunc(Number(body.real_finance)), numOrNull(body.capn_keuangan),
    str(body.masalah), str(body.solusi), str(body.analisa),
  ];
  const existed = await queryOne(
    "SELECT id FROM ccd_benchmarks WHERE master_ik=$1 AND tahun=$2 AND triwulan=$3",
    [masterIk, tahun, triwulan],
  );
  const row = await queryOne<Record<string, unknown>>(
    `INSERT INTO ccd_benchmarks (id, master_ik, tahun, triwulan, targ_kinerja, real_kinerja, capn_kinerja,
        targ_finance, real_finance, capn_keuangan, masalah, solusi, analisa, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, now(), now())
     ON CONFLICT (master_ik, tahun, triwulan) DO UPDATE SET
        targ_kinerja=EXCLUDED.targ_kinerja, real_kinerja=EXCLUDED.real_kinerja, capn_kinerja=EXCLUDED.capn_kinerja,
        targ_finance=EXCLUDED.targ_finance, real_finance=EXCLUDED.real_finance, capn_keuangan=EXCLUDED.capn_keuangan,
        masalah=EXCLUDED.masalah, solusi=EXCLUDED.solusi, analisa=EXCLUDED.analisa, updated_at=now(), deleted_at=NULL
     RETURNING *`,
    [randomUUID(), ...values],
  );
  return { message: existed ? "Benchmark updated successfully" : "Benchmark created successfully", data: row };
}

/* ------------------------------------------------------------------ */
/* User (resuman)                                                      */
/* ------------------------------------------------------------------ */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function userCreate(body: Body) {
  const name = str(body.name);
  const email = str(body.email);
  const password = str(body.password);
  const role = str(body.role) || null;
  const errors: Record<string, string[]> = {};
  if (!name) errors.name = ["Nama wajib diisi."];
  if (!EMAIL_RE.test(email)) errors.email = ["Format email tidak valid."];
  if (password.length < 6) errors.password = ["Password minimal 6 karakter."];
  if (email) {
    const dup = await queryOne("SELECT id FROM users WHERE email=$1", [email]);
    if (dup) errors.email = ["Email sudah digunakan."];
  }
  if (Object.keys(errors).length) fail(errors);
  const row = await queryOne<Record<string, unknown>>(
    "INSERT INTO users (name, email, password, role, created_at, updated_at) VALUES ($1,$2,$3,$4,now(),now()) RETURNING id,name,email,role",
    [name, email, await hashPassword(password), role],
  );
  return row;
}

export async function userUpdate(id: number, body: Body) {
  const name = str(body.name);
  const email = str(body.email);
  const password = str(body.password);
  const role = str(body.role) || null;
  const errors: Record<string, string[]> = {};
  if (!name) errors.name = ["Nama wajib diisi."];
  if (!EMAIL_RE.test(email)) errors.email = ["Format email tidak valid."];
  if (password && password.length < 6) errors.password = ["Password minimal 6 karakter."];
  if (email) {
    const dup = await queryOne<Record<string, unknown>>("SELECT id FROM users WHERE email=$1 AND id<>$2", [email, id]);
    if (dup) errors.email = ["Email sudah digunakan."];
  }
  if (Object.keys(errors).length) fail(errors);
  if (password) {
    await query("UPDATE users SET name=$2,email=$3,role=$4,password=$5,updated_at=now() WHERE id=$1", [id, name, email, role, await hashPassword(password)]);
  } else {
    await query("UPDATE users SET name=$2,email=$3,role=$4,updated_at=now() WHERE id=$1", [id, name, email, role]);
  }
}

export async function userDelete(id: number, currentUserId: number) {
  if (id === currentUserId) throw new HttpError(422, "Anda tidak dapat menghapus akun yang sedang digunakan.");
  await queryOne("DELETE FROM users WHERE id=$1 RETURNING id", [id]);
}
