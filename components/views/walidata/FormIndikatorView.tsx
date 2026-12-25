"use client";

import { useState } from "react";

const STYLE = `
.tw-table th,.tw-table td{text-align:center;vertical-align:middle;}
.tw-table th.year-col,.tw-table td.year-col{background-color:#f1f3f5;font-weight:600;}
.tw-table input[type="number"]{min-width:90px;text-align:right;}
.section-title{border-bottom:2px solid #dee2e6;padding-bottom:.5rem;margin-bottom:1.25rem;margin-top:2rem;}
`;

const TARGET_YEARS: Array<[string, number]> = [
  ["t1", 2026],
  ["t2", 2027],
  ["t3", 2028],
  ["t4", 2029],
  ["t5", 2030],
];

type Row = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const numOrNull = (v: string) => (v === "" ? null : Number(v));

/** Port of views/walidata/form-indikator.blade.php (route "/admin/tgkinerja"). */
export default function FormIndikatorView() {
  const currentYear = new Date().getFullYear();
  const currentIdx = TARGET_YEARS.findIndex(([, y]) => y === currentYear) + 1; // 0 outside 2026-2030
  const [finderVisible, setFinderVisible] = useState(true);
  const [results, setResults] = useState<Row[] | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const get = (name: string) => form[name] ?? "";
  const set = (name: string, value: string) => setForm((f) => ({ ...f, [name]: value }));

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

  async function muat(masterIk: string) {
    const res = await fetch(`/api/v0/ukin/indidata/${encodeURIComponent(masterIk)}`).catch(() => null);
    if (!res?.ok) return;
    const data = (await res.json()) as Row[];
    const row = data?.[0];
    if (!row) return;
    setFinderVisible(false);
    const next: Record<string, string> = {};
    for (const [k, v] of Object.entries(row)) next[k] = s(v);
    setForm(next);
  }

  const twTotal = (prefix: string) =>
    [1, 2, 3, 4].reduce((sum, tw) => sum + (parseFloat(get(`${prefix}${currentIdx}_tw${tw}`)) || 0), 0);

  const twTable = (prefix: "tt" | "ct", totalClass: string) => (
    <div className="table-responsive">
      <table className="table table-bordered tw-table">
        <thead className="table-light">
          <tr>
            <th>Tahun</th>
            <th>Triwulan 1</th>
            <th>Triwulan 2</th>
            <th>Triwulan 3</th>
            <th>Triwulan 4</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {currentIdx > 0 && (
            <tr>
              <td className="year-col">{currentYear}</td>
              {[1, 2, 3, 4].map((tw) => {
                const name = `${prefix}${currentIdx}_tw${tw}`;
                return (
                  <td key={tw}>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control form-control-sm"
                      name={name}
                      id={name}
                      value={get(name) || "0.00"}
                      onChange={(e) => set(name, e.target.value)}
                    />
                  </td>
                );
              })}
              <td className={`${totalClass} text-end`}>{twTotal(prefix).toFixed(2)}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setAlert(null);
    const payload: Record<string, unknown> = { ...form };
    for (const k of Object.keys(payload)) {
      if (/^(t[1-5]|tt\d_tw\d|ct\d_tw\d)$/.test(k)) payload[k] = numOrNull(String(payload[k]));
    }
    if (!payload.iku_tipehitung) payload.iku_tipehitung = null;
    const res = await fetch("/api/v0/admin/set-indikator", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      setAlert({ ok: true, text: "Data indikator berhasil disimpan." });
    } else {
      const json = res ? ((await res.json().catch(() => null)) as { message?: string } | null) : null;
      setAlert({ ok: false, text: json?.message ?? "Gagal menyimpan data (HTTP " + (res?.status ?? "?") + ")" });
    }
  }

  const input = (name: string, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...extra} id={name} name={name} value={get(name)} onChange={(e) => set(name, e.target.value)} />
  );

  return (
    <>
      <style>{STYLE}</style>
      {finderVisible && (
        <section className="bg-white rounded-3 p-3 mb-2" id="paramfinder">
          <h4>Tentukan indikator kinerja</h4>
          <input
            type="text"
            className="form-control border border-1 border-secondary"
            id="paramindi"
            placeholder="Tulis beberapa kalimat awal indikator, lalu tekan enter"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void cari((e.target as HTMLInputElement).value);
              }
            }}
          />
          <table className="table table-sm">
            <thead>
              <tr>
                <th>ID Indikator</th>
                <th>Indikator</th>
              </tr>
            </thead>
            <tbody id="indidata" className="fsz-6">
              {(results ?? []).map((r) => (
                <tr key={s(r.master_ik)}>
                  <td className="ff-mono">
                    <a
                      href="#"
                      className="link_ik"
                      onClick={(e) => {
                        e.preventDefault();
                        void muat(s(r.master_ik));
                      }}
                    >
                      {s(r.master_ik)}
                    </a>
                  </td>
                  <td>{s(r.indikator)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <h3 className="mb-4">Form Input Ukur Kinerja</h3>

          <form id="formIndikator" noValidate onSubmit={onSubmit}>
            <h5 className="section-title">Identitas</h5>
            <div className="row g-3">
              <div className="col-md-4">
                <label htmlFor="master_ik" className="form-label">
                  Master IK
                </label>
                {input("master_ik", { type: "text", className: "form-control", readOnly: true })}
              </div>
              <div className="col-md-4">
                <label htmlFor="master_id" className="form-label">
                  Master ID
                </label>
                {input("master_id", { type: "text", className: "form-control", readOnly: true })}
              </div>
              <div className="col-md-4">
                <label htmlFor="ik_id" className="form-label">
                  IK ID
                </label>
                {input("ik_id", { type: "text", className: "form-control", readOnly: true, maxLength: 2 })}
              </div>
            </div>

            <h5 className="section-title">Indikator</h5>
            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="indikator" className="form-label">
                  Indikator
                </label>
                <textarea className="form-control" id="indikator" name="indikator" rows={3} value={get("indikator")} onChange={(e) => set("indikator", e.target.value)} />
              </div>
              <div className="col-md-4">
                <label htmlFor="satuan" className="form-label">
                  Satuan
                </label>
                {input("satuan", { type: "text", className: "form-control", list: "satuanList", autoComplete: "off" })}
                <datalist id="satuanList" />
              </div>
            </div>

            <h5 className="section-title">Baseline &amp; Target Tahunan</h5>
            <div className="row g-3">
              <div className="col">
                <label htmlFor="baseline" className="form-label">
                  Baseline
                </label>
                {input("baseline", { type: "text", className: "form-control" })}
              </div>
              {TARGET_YEARS.map(([field, year]) => (
                <div className="col" key={field}>
                  <label htmlFor={field} className="form-label">
                    {year}
                  </label>
                  {input(field, { type: "number", step: "0.01", className: "form-control" })}
                </div>
              ))}
            </div>

            <h5 className="section-title">Detail IKU</h5>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="iku_alasan" className="form-label">
                  Alasan
                </label>
                <textarea className="form-control" id="iku_alasan" name="iku_alasan" rows={3} value={get("iku_alasan")} onChange={(e) => set("iku_alasan", e.target.value)} />
              </div>
              <div className="col-md-6">
                <label htmlFor="iku_formulasi" className="form-label">
                  Formulasi
                </label>
                <textarea className="form-control" id="iku_formulasi" name="iku_formulasi" rows={3} value={get("iku_formulasi")} onChange={(e) => set("iku_formulasi", e.target.value)} />
              </div>
            </div>

            <div className="row g-3 mt-1">
              <div className="col-12">
                <label className="form-label d-block">Tipe Perhitungan</label>
                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="iku_tipehitung"
                    id="tipehitung_kumulatif"
                    value="Kumulatif"
                    checked={get("iku_tipehitung") === "Kumulatif"}
                    onChange={() => set("iku_tipehitung", "Kumulatif")}
                  />
                  <label className="form-check-label" htmlFor="tipehitung_kumulatif">
                    Kumulatif
                  </label>
                </div>
                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="iku_tipehitung"
                    id="tipehitung_nonkumulatif"
                    value="Non Kumulatif"
                    checked={get("iku_tipehitung") === "Non Kumulatif"}
                    onChange={() => set("iku_tipehitung", "Non Kumulatif")}
                  />
                  <label className="form-check-label" htmlFor="tipehitung_nonkumulatif">
                    Non Kumulatif
                  </label>
                </div>
              </div>
            </div>

            <div className="row g-3 mt-1">
              <div className="col-md-6">
                <label htmlFor="iku_sumberdata" className="form-label">
                  Sumber Data
                </label>
                {input("iku_sumberdata", { type: "text", className: "form-control" })}
              </div>
              <div className="col-md-6">
                <label htmlFor="iku_penjab" className="form-label">
                  Penanggung Jawab
                </label>
                {input("iku_penjab", { type: "text", className: "form-control" })}
              </div>
            </div>

            <h5 className="section-title">Target Kinerja Triwulanan</h5>
            {twTable("tt", "text-end")}

            <h5 className="section-title">Realisasi Kinerja Triwulanan</h5>
            {twTable("ct", "table-light")}

            <div id="formAlert" className={`alert mt-3 ${alert ? (alert.ok ? "alert-success" : "alert-danger") : "d-none"}`} role="alert">
              {alert?.text ?? ""}
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button type="reset" className="btn btn-outline-secondary" onClick={() => setForm({})}>
                Reset
              </button>
              <button type="submit" className="btn btn-primary" id="btnSubmit" disabled={busy}>
                <span className={`spinner-border spinner-border-sm ${busy ? "" : "d-none"}`} id="btnSpinner" role="status" aria-hidden="true" />
                Simpan
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
