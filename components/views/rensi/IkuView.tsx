"use client";

import { useState } from "react";
import Link from "next/link";
import { SENTINEL_MASTER_IK } from "@/lib/evalIk";

type Row = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));

interface IkuViewProps {
  masterIk: string;
  des?: Row | null;
  ind?: Row | null;
  parents?: Record<string, Row>;
}

const PREFIXES = ["Rata", "Harapan", "Persentase", "Angka", "Indeks", "Jumlah", "Peningkatan", "Numerasi", "Terlaksananya", "Nilai"];

/** Port of views/rensi/iku.blade.php (route "/rensi/iku/{master_ik}"). */
export default function IkuView({ masterIk, des, ind, parents }: IkuViewProps) {
  const currentYear = new Date().getFullYear();
  const isSentinel = masterIk === SENTINEL_MASTER_IK;
  const [results, setResults] = useState<Row[] | null>(null);

  async function cari(value: string) {
    const res = await fetch("/api/v0/ukin/get-indi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: value }),
    }).catch(() => null);
    if (res?.ok) {
      const json = (await res.json()) as { data?: Row[] };
      setResults(json.data ?? []);
    }
  }

  const suffix = currentYear - 2025;
  const parentEntries = Object.entries(parents ?? {}).filter(([key, lvl]) => key !== "subkegiatan" && lvl?.master_id);

  return (
    <>
      <div className="row">
        <div className="col col-title">
          <h2>Indikator Kinerja Utama</h2>
          <p className="fw-bold mt-1">{masterIk}</p>
        </div>
      </div>

      {isSentinel && (
        <div className="row mt-3">
          <div className="col bg-white p-2">
            <label htmlFor="indikator" className="mb-1">
              Pilih Indikator
            </label>
            <input
              type="text"
              className="form-control form-control-sm border border-1 border-secondary my-2"
              id="indikator"
              placeholder="Tuliskan beberapa kata awal indiktor, lalu tekan enter"
              list="indilist"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void cari((e.target as HTMLInputElement).value);
                }
              }}
            />
            <datalist id="indilist">
              {PREFIXES.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
            <table className={`table table-sm${results ? "" : " d-none"}`} id="indi-tb">
              <thead>
                <tr>
                  <th style={{ width: 200 }}>Kode Indikator</th>
                  <th>Deskripsi Indikator</th>
                </tr>
              </thead>
              <tbody id="indi-data">
                {(results ?? []).map((r) => (
                  <tr key={s(r.master_ik)}>
                    <td>
                      <Link href={`/rensi/iku/${r.master_ik}`} className="master-ik text-decoration-none">
                        {s(r.master_ik)}
                      </Link>
                    </td>
                    <td>{s(r.indikator)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="row mt-3">
        <div className="col bg-white p-3" id="indi-info">
          {!isSentinel &&
            parentEntries.map(([key, lvl]) => (
              <section key={key} className="mb-2 p-2 border-bottom border-1 border-dark">
                <h5 className="m-0">
                  <strong>{key.toUpperCase()}</strong>
                </h5>
                <p className="m-0">{s(lvl.deskripsi_1)}</p>
                <ul className="list-group-item">
                  {(Array.isArray(lvl.indicators) ? lvl.indicators : []).map((pi: Row, i: number) => (
                    <li key={i} className="list-group-item ps-3 py-0">
                      {s(pi.indikator)}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      </div>

      <div className="row mt-3">
        <section className="bg-white p-3">
          <h5 className="p-0">Sub Kegiatan</h5>
          <p className="pt-0 pb-1 m-0" id="iku-desk">
            {isSentinel ? "Deskripsi" : s(des?.deskripsi_1)}
          </p>
          <p className="fst-italic pt-0 pb-1 m-0" id="iku-indikator">
            {isSentinel ? "indikator" : s(ind?.indikator)}
          </p>
          <table className="table table-sm">
            <tbody>
              <tr>
                <th style={{ width: "200px" }} className="bg-litegray">
                  Satuan
                </th>
                <td id="iku-satuan">{isSentinel ? "" : s(ind?.satuan)}</td>
              </tr>
              <tr>
                <th className="bg-litegray">Target Tahun {currentYear}</th>
                <td id="iku-target">{isSentinel || suffix < 1 || suffix > 5 ? "" : s(ind?.[`t${suffix}`])}</td>
              </tr>
              <tr>
                <th className="bg-litegray">Tipe Hitung</th>
                <td id="iku-tipehitung">{isSentinel ? "" : s(ind?.iku_tipehitung)}</td>
              </tr>
              <tr>
                <th className="bg-litegray">Penanggung Jawab</th>
                <td id="iku-penjab">{isSentinel ? "" : s(ind?.iku_penjab)}</td>
              </tr>
              <tr>
                <th className="bg-litegray">Sumber Data</th>
                <td id="iku-sumberdata">{isSentinel ? "" : s(ind?.iku_sumberdata)}</td>
              </tr>
              <tr>
                <th className="bg-litegray">Alasan</th>
                <td id="iku-alasan">{isSentinel ? "" : s(ind?.iku_alasan)}</td>
              </tr>
              <tr>
                <th className="bg-litegray">Formulasi</th>
                <td id="iku-formulasi">{isSentinel ? "" : s(ind?.iku_formulasi)}</td>
              </tr>
              <tr>
                <th className="bg-litegray">Definisi Operasional</th>
                <td id="iku-do">{isSentinel ? "" : s(ind?.iku_do)}</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
