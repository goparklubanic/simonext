import Link from "next/link";
import { SENTINEL_MASTER_IK } from "@/lib/evalIk";

interface UkurKinerjaViewProps {
  masterIk: string;
  topic: string | null;
  des?: Record<string, unknown> | null;
  ind?: Record<string, unknown> | null;
}

const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));

/** Port of views/rensi/ukur-kinerja.blade.php (route "/rensi/ukur-kinerja/{master_ik}"). */
export default function UkurKinerjaView({ masterIk, topic, des, ind }: UkurKinerjaViewProps) {
  const currentYear = new Date().getFullYear();
  const suffix = currentYear - 2025;
  const rows: Array<[string, string, string]> = [
    [`Nama ${topic ?? ""}`, "nama", s(des?.deskripsi_1)],
    ["Indikator", "indikator", s(ind?.indikator)],
    ["Alasan Pemilihan Indikator", "iku_alasan", s(ind?.iku_alasan)],
    ["Formulasi Pengukuran", "iku_formulasi", s(ind?.iku_formulasi)],
    ["Tipe Perhitungan", "iku_tipehitung", s(ind?.iku_tipehitung)],
    ["Definisi Operasional", "iku_do", s(ind?.iku_do)],
    ["Penanggungjawab", "penanggungjawab", s(ind?.iku_penjab)],
    ["Sumber Data", "iku_sumberdata", s(ind?.iku_sumberdata)],
    ["Target Tahunan", "tg_tahunan", suffix >= 1 && suffix <= 5 ? s(ind?.[`t${suffix}`]) : ""],
  ];

  return (
    <div className="row mt-2 ff-dosis">
      <div className="col-sm-10 mx-auto">
        {masterIk === SENTINEL_MASTER_IK && (
          <section className="bg-white rouded p-3 mb-3">
            <h4>Cari Sub Kegiatan</h4>
            <Link href="/rensi/sk-list" className="btn btn-success rounded">
              Cari Data!
            </Link>
          </section>
        )}
        <section className="bg-white rounded-3 p-3 mb-2">
          <h3>Pengukuran Kinerja Tahun {currentYear}</h3>
          <table className="table table-sm mb-0">
            <tbody>
              {rows.map(([label, id, value], i) => (
                <tr key={id}>
                  <td className="title" style={i === 0 ? { width: "25%" } : undefined}>
                    {label}
                  </td>
                  <td id={id}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="bg-white rounded-3 p-3 mb-2">
          <div className="d-flex flex-wrap gap-2 justify-content-center">
            {[1, 2, 3, 4].map((tw) => (
              <Link
                key={tw}
                href={`/rensi/ukur-kinerja/${masterIk}/${tw}`}
                className="btn btn-primary btn-sm"
              >
                Input Tri Wulan {tw}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
