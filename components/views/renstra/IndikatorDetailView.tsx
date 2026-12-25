import Link from "next/link";
import BackLink from "@/components/BackLink";

const PRINT_STYLE = `
html,body{font-family:'Dosis',sans-serif!important;background:#fff;}
h2,p{padding:0;margin:0;}
table>thead>tr>th,table>tbody>tr>td{font-size:1rem;padding:0;border:1px solid black;}
table{margin:1px;}
`;

type Row = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const rupiah = (v: unknown) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(v ?? 0));

interface IndikatorDetailViewProps {
  masterIk: string;
  topic: string | null;
  /** "view" = indi_view (app layout, plan rows only); "print" = indi_print (standalone, all rows). */
  variant?: "view" | "print";
  des?: Row | null;
  ind?: Row | null;
  budget?: Row | null;
  parents?: Record<string, Row>;
}

function YearTable({
  years,
  thPrefix,
  tdPrefix,
  capPrefix,
  tdClassName,
  showCapaianTw = false,
  ind,
  budget,
  money = false,
}: {
  years: number[];
  thPrefix: string;
  tdPrefix: string;
  capPrefix: string;
  tdClassName?: string;
  showCapaianTw?: boolean;
  ind: Row | null;
  budget: Row | null;
  money?: boolean;
}) {
  const src = money ? budget : ind;
  const val = (field: string) => {
    const v = src?.[field];
    if (v === null || v === undefined || v === "") return "";
    return money ? rupiah(v) : s(v);
  };
  const capaianRows = showCapaianTw
    ? [1, 2, 3, 4].map((tw) => (
        <tr className="text-center" key={tw}>
          <td className="fw-bold text-start">Capaian TW{tw}</td>
          {[1, 2, 3, 4, 5].map((i) => (
            <td key={i} id={`${capPrefix}${i}_tw${tw}`} className={tdClassName}>
              {val(`ct${i}_tw${tw}`)}
            </td>
          ))}
        </tr>
      ))
    : null;

  return (
    <table className="table table-striped table-sm mt-2">
      <thead>
        <tr className="text-center">
          <th className="text-start fw-bold tbr-first-col">Tahun</th>
          {years.map((y, i) => (
            <th key={y} id={`${thPrefix}${i + 1}`}>
              {y}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr className="text-center">
          <td className="fw-bold text-start">Rencana</td>
          {[1, 2, 3, 4, 5].map((i) => (
            <td key={i} id={`${tdPrefix}${i}`} className={tdClassName}>
              {val(`t${i}`)}
            </td>
          ))}
        </tr>
        {capaianRows}
      </tbody>
    </table>
  );
}

/**
 * Port of views/renstra/indi_view.blade.php and indi_print.blade.php.
 * Data dimuat server-side (getallindikator + budget + detailcode).
 */
export default function IndikatorDetailView({ masterIk, topic, variant = "view", des, ind, budget, parents }: IndikatorDetailViewProps) {
  const isPrint = variant === "print";
  const showAnggaran = topic === "Sub Kegiatan";
  const baseYear = Number(des?.tahun ?? 2025) || 2025;
  const years = [1, 2, 3, 4, 5].map((i) => baseYear + i);
  const topicKey = (topic ?? "").toLowerCase().replace(/\s/g, "");
  const parentEntries = Object.entries(parents ?? {}).filter(
    ([key, lvl]) => key.replace(/\s/g, "") !== topicKey && lvl?.master_id,
  );

  const body = (
    <>
      {!isPrint && (
        <div className="row">
          <div className="col col-title">
            <h2>{topic}</h2>
            <p className="fw-bold">{masterIk}</p>
          </div>
        </div>
      )}
      <div className="row mt-2 ff-dosis">
        <div className={isPrint ? "col-sm-12" : "col-sm-8 mx-auto"}>
          <section className="bg-white rounded-3 p-3 mb-2 px-2" id="parent-info">
            {parentEntries.map(([key, lvl], idx) => (
              <div key={key}>
                {!isPrint && <hr />}
                <table className="table table-sm">
                  <tbody>
                    <tr>
                      <td className="title" style={{ width: 200 }}>
                        {key}
                      </td>
                      <td>{isPrint ? s(lvl.deskripsi_2) : s(lvl.deskripsi_1)}</td>
                    </tr>
                    <tr>
                      <td className="title">Indikator</td>
                      <td>
                        <ul className="list-group">
                          {Array.isArray(lvl.indicators) && lvl.indicators.length > 0
                            ? (lvl.indicators as Row[]).map((pi, i) => (
                                <li key={i} className="list-group-item py-0">
                                  {s(pi.indikator)}
                                </li>
                              ))
                            : "-"}
                        </ul>
                      </td>
                    </tr>
                  </tbody>
                </table>
                {isPrint && idx < parentEntries.length - 1 && <hr />}
              </div>
            ))}
          </section>

          <section className="bg-white rounded-3 p-3 mb-2">
            <p className="title">{topic}</p>
            <p className="deskripsi" id="des_1">- {s(des?.deskripsi_1)}</p>
            <p className="deskripsi" id="des_2">- {s(des?.deskripsi_2)}</p>
          </section>

          <section className="bg-white rounded-3 p-3 mb-2">
            <table className="table table-sm">
              <tbody>
                <tr>
                  <td className="title">Indikator</td>
                  <td id="indikator">{s(ind?.indikator)}</td>
                </tr>
                <tr>
                  <td className="title">Satuan</td>
                  <td id="satuan">{s(ind?.satuan)}</td>
                </tr>
                <tr>
                  <td className="title">Baseline</td>
                  <td id="baseline">{s(ind?.baseline)}</td>
                </tr>
                <tr>
                  <td className="title">Target</td>
                  <td>&nbsp;</td>
                </tr>
              </tbody>
            </table>
            <YearTable years={years} thPrefix="t" tdPrefix="vt" capPrefix="cvt" showCapaianTw={isPrint} ind={ind ?? null} budget={null} />
            {showAnggaran && (
              <>
                <div>Anggaran</div>
                <YearTable
                  years={years}
                  thPrefix="at"
                  tdPrefix="vat"
                  capPrefix="cat"
                  tdClassName="text-end monospace fsz-6"
                  showCapaianTw={isPrint}
                  ind={null}
                  budget={budget ?? null}
                  money
                />
              </>
            )}
          </section>

          <section className={`bg-white rounded-3 p-3 mb-2${isPrint ? "" : " d-none"}`}>
            <p className="title">Indikator Kinerja {isPrint ? "Umum" : "Utama"}</p>
            <table className="table table-sm">
              <tbody>
                <tr>
                  <td>Alasan</td>
                  <td id="iku_alasan">{s(ind?.iku_alasan)}</td>
                </tr>
                <tr>
                  <td>Formulasi</td>
                  <td id="iku_formulasi">{s(ind?.iku_formulasi)}</td>
                </tr>
                <tr>
                  <td>Tipe Hitung</td>
                  <td id="iku_tipehitung">{s(ind?.iku_tipehitung)}</td>
                </tr>
                <tr>
                  <td>Definisi Operasional</td>
                  <td id="iku_do">{s(ind?.iku_do)}</td>
                </tr>
                <tr>
                  <td>Sumber Data</td>
                  <td id="iku_sumberdata">{s(ind?.iku_sumberdata)}</td>
                </tr>
              </tbody>
            </table>
          </section>

          {!isPrint && (
            <section className="bg-white rounded-3 p-3 mb-2 text-center">
              <Link href={`/renstra/print/${masterIk}`} target="_blank" className="btn btn-sm btn-dark">
                Cetak
              </Link>{" "}
              <BackLink className="btn btn-sm btn-danger">Kembali</BackLink>
            </section>
          )}
        </div>
      </div>
    </>
  );

  if (isPrint) {
    return (
      <div className="container-fluid">
        <style>{PRINT_STYLE}</style>
        <div className="row">
          <div className="col">
            <h2>{topic}</h2>
            <p className="fw-bold">{masterIk}</p>
          </div>
        </div>
        {body}
      </div>
    );
  }
  return body;
}
