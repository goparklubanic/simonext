"use client";

import { useState } from "react";

const YEARS = [2026, 2027, 2028, 2029, 2030];

function TwBudgetTable({ id, prefix }: { id: string; prefix: "tt" | "ct" }) {
  return (
    <div className="table-responsive">
      <table className="table table-bordered" id={id}>
        <thead className="table-light">
          <tr>
            <th>Tahun</th>
            <th>Triwulan 1</th>
            <th>Triwulan 2</th>
            <th>Triwulan 3</th>
            <th>Triwulan 4</th>
          </tr>
        </thead>
        <tbody>
          {YEARS.map((year, idx) => (
            <tr key={year}>
              <td>
                <strong>{year}</strong>
              </td>
              {[1, 2, 3, 4].map((tw) => (
                <td key={tw}>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name={`${prefix}${idx + 1}_tw${tw}`}
                    id={`${prefix}${idx + 1}_tw${tw}`}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Port of views/walidata/form-anggaran.blade.php (route "/admin/tganggaran"). */
export default function FormAnggaranView() {
  const [alert, setAlert] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setAlert(null);
    const payload: Record<string, unknown> = Object.fromEntries(new FormData(e.currentTarget).entries());
    for (const k of Object.keys(payload)) {
      if (/^(t[1-5]|tt\d_tw\d|ct\d_tw\d)$/.test(k)) {
        payload[k] = payload[k] === "" ? null : Number(payload[k]);
      }
    }
    const res = await fetch("/api/v0/admin/set-anggaran", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      setAlert({ ok: true, text: "Data anggaran berhasil disimpan." });
    } else {
      const json = res ? ((await res.json().catch(() => null)) as { message?: string } | null) : null;
      setAlert({ ok: false, text: json?.message ?? "Terjadi kesalahan saat menyimpan data." });
    }
  }

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Form Anggaran</h3>
            </div>
            <div className="card-body">
              <form id="formAnggaran" onSubmit={onSubmit}>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label htmlFor="master_ik">Master IK</label>
                      <input type="text" className="form-control" id="master_ik" name="master_ik" placeholder="00-00-00-00-00-00" required />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label htmlFor="indikator">Indikator</label>
                      <textarea className="form-control" id="indikator" name="indikator" rows={2} readOnly defaultValue="Persentase capaian target kinerja" />
                    </div>
                  </div>
                </div>

                <div className="row mb-4">
                  <div className="col-12">
                    <h5>Target Tahunan</h5>
                  </div>
                  {YEARS.map((year, i) => (
                    <div className="col-md-2" key={year}>
                      <div className="form-group">
                        <label htmlFor={`t${i + 1}`}>{year}</label>
                        <input type="number" className="form-control" id={`t${i + 1}`} name={`t${i + 1}`} step="0.01" min="0" placeholder="0.00" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="row mb-4">
                  <div className="col-12">
                    <h5>Target Keuangan Triwulanan</h5>
                  </div>
                  <div className="col-12">
                    <TwBudgetTable id="tableTarget" prefix="tt" />
                  </div>
                </div>

                <div className="row mb-4">
                  <div className="col-12">
                    <h5>Capaian Keuangan Triwulanan</h5>
                  </div>
                  <div className="col-12">
                    <TwBudgetTable id="tableCapaian" prefix="ct" />
                  </div>
                </div>

                {alert && (
                  <div className={`alert ${alert.ok ? "alert-success" : "alert-danger"}`} role="alert">
                    {alert.text}
                  </div>
                )}

                <div className="row">
                  <div className="col-12">
                    <button type="submit" className="btn btn-primary" id="btnSubmit" disabled={busy}>
                      <i className="bi bi-save" /> Simpan Anggaran
                    </button>{" "}
                    <button type="reset" className="btn btn-secondary">
                      <i className="bi bi-arrow-counterclockwise" /> Reset
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
