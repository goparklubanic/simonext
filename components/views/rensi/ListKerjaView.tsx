interface ListKerjaRow {
  master_ik: string;
  kategori?: string;
  deskripsi?: { deskripsi_1?: string | null } | null;
  indikator?: string;
}

/**
 * Port of views/rensi/list-kerja.blade.php (route "/rensi/list-kerja").
 * Standalone page (own <head> in Blade, ukin.css). Rows dari allIndicators.
 */
export default function ListKerjaView({ rows = [] }: { rows?: ListKerjaRow[] }) {
  return (
    <div className="container">
      <style>{`body{background:#fff;}`}</style>
      <div className="row">
        <div className="col">
          <table className="table table-bordered table-sm align-middle mb-0" id="list-kinerja">
            <thead>
              <tr className="text-center">
                <th className="fw-normal text-xs">ID Indikator</th>
                <th className="text-xs fw-normal">Kategori</th>
                <th className="text-xs fw-normal">Deskripsi kategori</th>
                <th className="text-xs fw-normal">Indikator</th>
                <th className="text-xs fw-normal">Tahun</th>
                <th className="text-xs fw-normal">Triwulan</th>
                <th className="text-xs fw-normal">Target Kinerja</th>
                <th className="text-xs fw-normal">Realisasi Kinerja</th>
                <th className="text-xs fw-normal">Capaian Kinerja</th>
                <th className="text-xs fw-normal">Permasalahan</th>
                <th className="text-xs fw-normal">Solusi</th>
                <th className="text-xs fw-normal">Analisa</th>
                <th className="text-xs fw-normal">Target Keuangan</th>
                <th className="text-xs fw-normal">Realisasi Keuangan</th>
                <th className="text-xs fw-normal">Capaian Keuangan</th>
              </tr>
            </thead>
            <tbody id="indidata">
              {rows.map((d) => (
                <tr key={d.master_ik}>
                  <td>{d.master_ik}</td>
                  <td>{d.kategori}</td>
                  <td>{d.deskripsi?.deskripsi_1 ?? ""}</td>
                  <td>{d.indikator}</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
