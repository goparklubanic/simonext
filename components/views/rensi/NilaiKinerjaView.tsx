"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface NilaiRow {
  master_ik: string;
  deskripsi?: string;
  indikator?: string;
  triwulan?: number;
  kinerja: { target: unknown; realisasi: unknown; capaian: unknown };
  permasalahan?: string;
  solusi?: string;
  analisis?: string;
  keuangan: { target: unknown; realisasi: unknown; capaian: unknown };
}

type PjkMap = Record<string, { bidang?: string; penjab?: string; kodepok?: string }>;

const fmtAngka = (v: unknown) => {
  if (v === null || v === undefined || v === "") return "-";
  return Number(v).toLocaleString("id-ID", { maximumFractionDigits: 2 });
};
const fmtCapaian = (v: unknown) => (v === null || v === undefined || v === "" ? "-" : `${fmtAngka(v)}%`);

/** Port of views/rensi/nilai-kinerja.blade.php (route "/rensi/nilai-kinerja"). */
export default function NilaiKinerjaView() {
  const currentYear = new Date().getFullYear();
  const [kategori, setKategori] = useState("Sasaran");
  const [tahun, setTahun] = useState(String(currentYear));
  const [triwulan, setTriwulan] = useState("1");
  const [rows, setRows] = useState<NilaiRow[] | null>(null);
  const [pjk, setPjk] = useState<PjkMap>({});
  const [error, setError] = useState(false);
  const [tampilCetak, setTampilCetak] = useState(false);

  const muat = useCallback(async () => {
    setError(false);
    const qs = new URLSearchParams({ kategori, tahun, triwulan });
    const res = await fetch(`/api/v0/ukin/nilai-kinerja?${qs}`).catch(() => null);
    if (!res?.ok) {
      setRows([]);
      setError(true);
      return;
    }
    const json = (await res.json()) as { data?: NilaiRow[]; pjk?: PjkMap };
    setRows(json.data ?? []);
    setPjk(json.pjk ?? {});
  }, [kategori, tahun, triwulan]);

  useEffect(() => {
    void muat();
    // muat hanya saat mount (perilaku Blade: muatData() saat halaman dibuka)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="row mt-2 ff-dosis">
      <div className="col-sm-12 mx-auto">
        <section className="bg-white rounded-3 p-3 mb-2">
          <div className="row g-3">
            <div className="col-md-3">
              <label htmlFor="kategori" className="form-label fw-bold">
                Kategori
              </label>
              <select
                className="form-select"
                id="kategori"
                value={kategori}
                onChange={(e) => {
                  setKategori(e.target.value);
                  setTampilCetak(false);
                }}
              >
                <option value="Sasaran">Sasaran</option>
                <option value="Program">Program</option>
                <option value="Kegiatan">Kegiatan</option>
                <option value="Sub Kegiatan">Sub Kegiatan</option>
              </select>
            </div>
            <div className="col-md-3">
              <label htmlFor="tahun" className="form-label fw-bold">
                Tahun
              </label>
              <select
                className="form-select"
                id="tahun"
                value={tahun}
                onChange={(e) => {
                  setTahun(e.target.value);
                  setTampilCetak(false);
                }}
              >
                {[2026, 2027, 2028, 2029, 2030].map((th) => (
                  <option key={th} value={th}>
                    {th}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label htmlFor="triwulan" className="form-label fw-bold">
                Triwulan
              </label>
              <select
                className="form-select"
                id="triwulan"
                value={triwulan}
                onChange={(e) => {
                  setTriwulan(e.target.value);
                  setTampilCetak(false);
                }}
              >
                {[1, 2, 3, 4].map((tw) => (
                  <option key={tw} value={tw}>
                    {tw}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3 d-flex align-items-end gap-2">
              <button
                type="button"
                id="btn-tampilkan"
                className="btn btn-primary flex-fill"
                onClick={() => {
                  setTampilCetak(true);
                  void muat();
                }}
              >
                Tampilkan
              </button>
              {tampilCetak && (
                <Link
                  id="btn-cetak"
                  className="btn btn-dark flex-fill"
                  href={`/rensi/nilai-kinerja/cetak?${new URLSearchParams({ kategori, tahun, triwulan })}`}
                >
                  Cetak
                </Link>
              )}
            </div>
          </div>
        </section>

        <section className="bg-white rounded-3 p-3 mb-2">
          <h3 id="judul-penilaian" className="mb-1">
            Penilaian Kinerja {kategori} Tahun {tahun}
          </h3>
          <p className="mb-1">Dinas Pendidikan Kepemudaan dan Olahraga Kabupaten Banjarnegara</p>
          <p className="mb-0" id="label-triwulan">
            Triwulan {triwulan}
          </p>
        </section>

        <section className="bg-white rounded-3 p-3 mb-2">
          <div className="table-responsive">
            <table className="table table-bordered table-sm align-middle mb-0">
              <thead className="text-center">
                <tr>
                  <th rowSpan={2}>Bidang &amp; Kode</th>
                  <th rowSpan={2}>Deskripsi</th>
                  <th rowSpan={2}>Indikator</th>
                  <th rowSpan={2}>Triwulan</th>
                  <th colSpan={3}>Kinerja</th>
                  <th rowSpan={2}>Permasalahan</th>
                  <th rowSpan={2}>Solusi</th>
                  <th rowSpan={2}>Analisis Ketercapaian</th>
                  <th colSpan={3}>Keuangan</th>
                </tr>
                <tr>
                  <th>Target</th>
                  <th>Realisasi</th>
                  <th>Capaian</th>
                  <th>Target</th>
                  <th>Realisasi</th>
                  <th>Capaian</th>
                </tr>
              </thead>
              <tbody id="nilai-kinerja-body">
                {error ? (
                  <tr>
                    <td colSpan={12} className="text-center text-danger">
                      Gagal memuat data.
                    </td>
                  </tr>
                ) : rows === null ? (
                  <tr>
                    <td colSpan={12} className="text-center text-muted">
                      Memuat data...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="text-center text-muted">
                      Belum ada data.
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => {
                    const p = pjk[row.master_ik] ?? {};
                    return (
                      <tr key={`${row.master_ik}-${row.triwulan}`}>
                        <td>
                          {p.bidang ?? p.penjab ?? "-"}
                          <br />
                          <br />
                          {p.kodepok ?? "-"}
                          <br />
                          <br />
                          {row.master_ik}
                        </td>
                        <td>{row.deskripsi}</td>
                        <td>{row.indikator}</td>
                        <td className="text-center">{row.triwulan}</td>
                        <td className="text-end">{fmtAngka(row.kinerja.target)}</td>
                        <td className="text-end">{fmtAngka(row.kinerja.realisasi)}</td>
                        <td className="text-end">{fmtCapaian(row.kinerja.capaian)}</td>
                        <td>{row.permasalahan}</td>
                        <td>{row.solusi}</td>
                        <td>{row.analisis}</td>
                        <td className="text-end">{fmtAngka(row.keuangan.target)}</td>
                        <td className="text-end">{fmtAngka(row.keuangan.realisasi)}</td>
                        <td className="text-end">{fmtCapaian(row.keuangan.capaian)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
