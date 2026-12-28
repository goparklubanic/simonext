"use client";

import { useEffect, useRef, useState } from "react";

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

interface NilaiKinerjaCetakViewProps {
  kategori: string;
  tahun: string;
  triwulan: string;
}

/** Route "/rensi/nilai-kinerja/cetak" — judul + tabel penilaian kinerja untuk dicetak (data dari /api/v0/ukin/nilai-kinerja). */
export default function NilaiKinerjaCetakView({ kategori, tahun, triwulan }: NilaiKinerjaCetakViewProps) {
  const [rows, setRows] = useState<NilaiRow[] | null>(null);
  const [pjk, setPjk] = useState<PjkMap>({});
  const [error, setError] = useState(false);
  const sudahCetak = useRef(false);

  useEffect(() => {
    let aktif = true;
    const qs = new URLSearchParams({ kategori, tahun, triwulan });
    fetch(`/api/v0/ukin/nilai-kinerja?${qs}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat data");
        return (await res.json()) as { data?: NilaiRow[]; pjk?: PjkMap };
      })
      .then((json) => {
        if (!aktif) return;
        setRows(json.data ?? []);
        setPjk(json.pjk ?? {});
      })
      .catch(() => {
        if (!aktif) return;
        setRows([]);
        setError(true);
      });
    return () => {
      aktif = false;
    };
  }, [kategori, tahun, triwulan]);

  // Padanan onload(window.print()): cetak setelah data selesai dimuat, bukan saat masih "Memuat data...".
  useEffect(() => {
    if (rows === null || sudahCetak.current) return;
    const cetak = () => {
      sudahCetak.current = true;
      window.print();
    };
    if (document.readyState === "complete") {
      cetak();
    } else {
      window.addEventListener("load", cetak, { once: true });
    }
    return () => window.removeEventListener("load", cetak);
  }, [rows]);

  return (
    <div className="row mt-2 ff-dosis">
      <div className="col-sm-12 mx-auto">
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
