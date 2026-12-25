import { Fragment } from "react";

interface RensiIndicator {
  indikator?: string | null;
  satuan?: string | null;
  tgt?: string | number | null;
  ttw1?: string | number | null;
  ttw2?: string | number | null;
  ttw3?: string | number | null;
  ttw4?: string | number | null;
  iku_penjab?: string | null;
  budget?: { anggaran?: string | number | null } | null;
}

export interface RensiNode {
  master_id: string;
  deskripsi?: string | null;
  ketegori?: string | null;
  indicators?: RensiIndicator[];
}

const toIdr = (v: string | number | null | undefined) =>
  v === null || v === undefined || v === "" ? "" : Number(v).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = (v: string | number | null | undefined) =>
  v === null || v === undefined || v === "" ? "" : Number(v).toLocaleString("id-ID");

/** Port of views/rensi/index.blade.php (route "/rensi"). Rows rendered server-side from RensiController::rensi data. */
export default function IndexView({ nodes = [] }: { nodes?: RensiNode[] }) {
  return (
    <div className="row">
      <div className="col px-5">
        <table id="hierarchyTable" className="table table-bordered table-striped">
          <thead className="align-middle">
            <tr>
              <th rowSpan={2}>TUJUAN / SASARAN STRATEGIS / PROGRAM / KEGIATAN / SUB KEGIATAN</th>
              <th rowSpan={2}>SATUAN</th>
              <th rowSpan={2}>TARGET</th>
              <th rowSpan={2}>ANGGARAN</th>
              <th colSpan={4} className="text-center">
                TARGET PER TRI WULAN
              </th>
              <th rowSpan={2}>PENANGGUNG JAWAB</th>
            </tr>
            <tr>
              <th>I</th>
              <th>II</th>
              <th>III</th>
              <th>IV</th>
            </tr>
          </thead>
          <tbody id="hierarchyBody">
            {nodes.map((node) => (
              <Fragment key={node.master_id}>
                <tr className="row-kategori">
                  <td>
                    <strong>{node.ketegori ?? ""}</strong>
                  </td>
                  <td /><td /><td /><td /><td /><td /><td /><td />
                </tr>
                <tr className="row-deskripsi">
                  <td>{node.deskripsi ?? ""}</td>
                  <td /><td /><td /><td /><td /><td /><td /><td />
                </tr>
                {(node.indicators ?? []).map((ind, j) => (
                  <tr className="row-indikator" key={`${node.master_id}-${j}`}>
                    <td>{ind.indikator ?? ""}</td>
                    <td>{ind.satuan ?? ""}</td>
                    <td className="text-end">{num(ind.tgt)}</td>
                    <td className="text-end">{toIdr(ind.budget?.anggaran)}</td>
                    <td className="text-end">{num(ind.ttw1)}</td>
                    <td className="text-end">{num(ind.ttw2)}</td>
                    <td className="text-end">{num(ind.ttw3)}</td>
                    <td className="text-end">{num(ind.ttw4)}</td>
                    <td className="text-end">{ind.iku_penjab ?? ""}</td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
