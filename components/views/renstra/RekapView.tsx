const STYLE = `
html,body{font-family:'Dosis',sans-serif;background:#fff;}
table{font-size:.85rem;}
table>thead>tr>th,table>tbody>tr>td{border:1px solid black;padding:4px 6px;vertical-align:middle;}
th{text-align:center;background:#f0f0f0;}
.monospace{font-family:'Courier New',monospace;}
`;

export interface RekapRow {
  deskripsi_2?: string | null;
  indikator?: string | null;
  tk?: string | number | null;
  rk1?: string | number | null;
  rk2?: string | number | null;
  rk3?: string | number | null;
  rk4?: string | number | null;
  ta?: string | number | null;
  ra1?: string | number | null;
  ra2?: string | number | null;
  ra3?: string | number | null;
  ra4?: string | number | null;
}

interface RekapViewProps {
  tahun: string;
  /** e.g. "Rekap Sub Kegiatan Tahun 2026" is built from versi + tahun. */
  versi: string;
  /** Second column header, per Blade variant (allkg/allpg/allss say "Kegiatan"). */
  kolomLabel: string;
  /** all-sk shows the budget columns; all-kg/all-pg/all-ss comment them out. */
  tampilkanAnggaran?: boolean;
  rows?: RekapRow[];
}

const num = (v: string | number | null | undefined) => Number(v ?? 0) || 0;
const pct = (total: number, target: number) => (target > 0 ? Number(((total / target) * 100).toFixed(2)) : "");

/**
 * Port of views/renstra/allsk.blade.php and its allkg/allpg/allss variants.
 * Rows dimuat server-side (allSK/allKG/allPG/allSS).
 */
export default function RekapView({ tahun, versi, kolomLabel, tampilkanAnggaran = true, rows = [] }: RekapViewProps) {
  return (
    <div className="container-fluid py-3">
      <style>{STYLE}</style>
      <h2 className="mb-3">
        Rekap {versi} Tahun {tahun}
      </h2>
      <table className="table table-stripped table-sm">
        <thead>
          <tr>
            <th rowSpan={2} style={{ width: 40 }}>
              No
            </th>
            <th rowSpan={2} style={{ minWidth: 200 }}>
              {kolomLabel}
            </th>
            <th rowSpan={2} style={{ minWidth: 200 }}>
              Indikator Kinerja
            </th>
            <th rowSpan={2} style={{ width: 80 }}>
              Target
            </th>
            <th colSpan={4}>Realisasi</th>
            <th rowSpan={2} style={{ width: 90 }}>
              Total Realisasi
            </th>
            <th rowSpan={2} style={{ width: 80 }}>
              Capaian Kerja
            </th>
            <th rowSpan={2} style={{ minWidth: 150 }}>
              Permasalahan
            </th>
            <th rowSpan={2} style={{ minWidth: 150 }}>
              Solusi
            </th>
            <th rowSpan={2} style={{ minWidth: 150 }}>
              Analisis
            </th>
            {tampilkanAnggaran && (
              <>
                <th rowSpan={2} style={{ width: 90 }}>
                  Target Anggaran
                </th>
                <th colSpan={4}>Realisasi Anggaran</th>
                <th rowSpan={2} style={{ width: 100 }}>
                  Total Realisasi Anggaran
                </th>
                <th rowSpan={2} style={{ width: 100 }}>
                  Capaian Anggaran
                </th>
              </>
            )}
          </tr>
          <tr>
            <th>TW1</th>
            <th>TW2</th>
            <th>TW3</th>
            <th>TW4</th>
            {tampilkanAnggaran && (
              <>
                <th>TW1</th>
                <th>TW2</th>
                <th>TW3</th>
                <th>TW4</th>
              </>
            )}
          </tr>
        </thead>
        <tbody id="sk-data">
          {rows.map((r, i) => {
            const trk = num(r.rk1) + num(r.rk2) + num(r.rk3) + num(r.rk4);
            const tra = num(r.ra1) + num(r.ra2) + num(r.ra3) + num(r.ra4);
            return (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{r.deskripsi_2 ?? ""}</td>
                <td>{r.indikator ?? ""}</td>
                <td className="text-end">{r.tk ?? ""}</td>
                <td className="text-end">{r.rk1 ?? ""}</td>
                <td className="text-end">{r.rk2 ?? ""}</td>
                <td className="text-end">{r.rk3 ?? ""}</td>
                <td className="text-end">{r.rk4 ?? ""}</td>
                <td className="text-end">{trk}</td>
                <td className="text-center">{pct(trk, num(r.tk))}</td>
                <td>&nbsp;</td>
                <td>&nbsp;</td>
                <td>&nbsp;</td>
                {tampilkanAnggaran && (
                  <>
                    <td>{r.ta ?? ""}</td>
                    <td>{r.ra1 ?? ""}</td>
                    <td>{r.ra2 ?? ""}</td>
                    <td>{r.ra3 ?? ""}</td>
                    <td>{r.ra4 ?? ""}</td>
                    <td>{tra}</td>
                    <td>{pct(tra, num(r.ta))}</td>
                  </>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
