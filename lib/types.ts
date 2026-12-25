/** Row shapes mirroring the Blade loops in walidata/* and resuman/*. */

export interface DeskripsiRow {
  master_id: string;
  tj_id?: string;
  ss_id?: string;
  pg_id?: string;
  kg_id?: string;
  sk_id?: string;
  deskripsi_1: string;
  deskripsi_2?: string;
  tahun?: number | string;
}

export interface IndikatorRow {
  master_ik: string;
  master_id?: string;
  ik_id?: string;
  indikator: string;
  satuan?: string;
  baseline?: number | string;
  t1?: number | string;
  t2?: number | string;
  t3?: number | string;
  t4?: number | string;
  t5?: number | string;
  iku_alasan?: string;
  iku_formulasi?: string;
  iku_tipehitung?: string;
  iku_do?: string;
  iku_sumberdata?: string;
  iku_penjab?: string;
}

export interface UserRow {
  id: number | string;
  name: string;
  email: string;
  role?: string;
  created_at?: string;
  updated_at?: string;
}
