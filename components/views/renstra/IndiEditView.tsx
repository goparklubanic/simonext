"use client";

import { useState } from "react";

interface IndiEditViewProps {
  masterIk: string;
  ind?: Record<string, unknown> | null;
  budget?: Record<string, unknown> | null;
}

const TARGET_YEARS = [2026, 2027, 2028, 2029, 2030];
const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));

/**
 * Port of views/renstra/indi_edit.blade.php (route "/edit/indikator/{master_ik}").
 * Blade renders the target/capaian row only for the current year (2026-2030),
 * and makes the TW cells readonly when the SK segment is "00".
 */
export default function IndiEditView({ masterIk, ind, budget }: IndiEditViewProps) {
  const segment = masterIk.split("-");
  const isSk00 = segment[4] === "00";
  const ro = isSk00;
  const bg = isSk00 ? "bg-secondary" : "";
  const currentYear = new Date().getFullYear();
  const yearIdx = TARGET_YEARS.indexOf(currentYear) + 1; // 0 when outside 2026-2030
  const [alert, setAlert] = useState<{ ok: boolean; message: string } | null>(null);

  const twCells = (prefix: string, src: Record<string, unknown> | null | undefined) =>
    [1, 2, 3, 4].map((tw) => (
      <td key={tw}>
        <input
          type="number"
          name={`${prefix}${yearIdx}_tw${tw}`}
          id={`${prefix}${yearIdx}_tw${tw}`}
          className={`form-control ${bg}`}
          readOnly={ro}
          defaultValue={s(src?.[`ct${yearIdx}_tw${tw}`])}
        />
      </td>
    ));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await fetch("/api/v0/set/indikator", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);
    const json = res ? ((await res.json().catch(() => null)) as { message?: string } | null) : null;
    const ok = Boolean(res?.ok && json?.message === "success");
    setAlert({ ok, message: ok ? "Indikator berhasil disimpan" : "Indikator gagal disimpan" });
  }

  return (
    <>
      <div className="row">
        <div className="col col-title">
          <h2>Update Indikator</h2>
          <p className="fw-bold">{masterIk}</p>
        </div>
      </div>
      <div
        id="alert-phi"
        className={`alert ${alert?.ok === false ? "alert-danger" : "alert-success"} alert-dismissible fade ${alert ? "show" : "d-none"}`}
        role="alert"
      >
        <p id="alert-message">{alert?.message ?? ""}</p>
        <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close" onClick={() => setAlert(null)} />
      </div>
      <div className="row">
        <div className="col-sm-6 mx-auto">
          <form id="form-indi" onSubmit={onSubmit}>
            <div className="form-group mb-2">
              <label className="bg-success p-1 fw-bold w-100 text-light" htmlFor="master_ik">
                Master IK
              </label>
              <input type="text" name="master_ik" id="master_ik" className="form-control" defaultValue={masterIk} readOnly />
            </div>
            <div className="form-group mb-2">
              <label className="bg-success p-1 fw-bold w-100 text-light" htmlFor="indikator">
                Indikator
              </label>
              <textarea name="indikator" id="indikator" className="form-control" rows={3} defaultValue={s(ind?.indikator)} />
            </div>
            <div className="form-group mb-2">
              <label className="bg-success p-1 fw-bold w-100 text-light" htmlFor="satuan">
                Satuan
              </label>
              <input type="text" name="satuan" id="satuan" className="form-control" defaultValue={s(ind?.satuan)} />
            </div>

            <div className="table-responsive">
              <p className="bg-success p-1 fw-bold w-100 text-light">Target dan Realissi Kerja</p>
              <table className="table table-bordered bg-trans">
                <tbody>
                  <tr>
                    <td className="tbi-first-col">Baseline</td>
                    <td>
                      <input type="number" name="baseline" id="baseline" className="form-control" defaultValue={s(ind?.baseline)} />
                    </td>
                  </tr>
                </tbody>
              </table>
              <table className="table table-bordered bg-trans">
                <thead>
                  <tr>
                    <th>TAHUN</th>
                    <th>TARGET</th>
                    <th>TW 1</th>
                    <th>TW 2</th>
                    <th>TW 3</th>
                    <th>TW 4</th>
                  </tr>
                </thead>
                <tbody>
                  {yearIdx > 0 && (
                    <tr>
                      <td className="fw-bold text-center">{currentYear}</td>
                      <td>
                        <input type="number" name={`t${yearIdx}`} id={`t${yearIdx}`} className="form-control" defaultValue={s(ind?.[`t${yearIdx}`])} />
                      </td>
                      {twCells("ct", ind)}
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-responsive">
              <p className="bg-success p-1 fw-bold w-100 text-light">Target dan Realissi Kerja</p>
              <table className="table table-bordered bg-trans">
                <thead>
                  <tr>
                    <th>TAHUN</th>
                    <th>TARGET</th>
                    <th>TW 1</th>
                    <th>TW 2</th>
                    <th>TW 3</th>
                    <th>TW 4</th>
                  </tr>
                </thead>
                <tbody>
                  {yearIdx > 0 && (
                    <tr>
                      <td className="fw-bold text-center">{currentYear}</td>
                      <th>
                        <input
                          type="number"
                          name={`vat${yearIdx}`}
                          id={`vat${yearIdx}`}
                          className={`form-control ${bg}`}
                          readOnly={ro}
                          defaultValue={s(budget?.[`t${yearIdx}`])}
                        />
                      </th>
                      {twCells("cat", budget)}
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="form-group mt-3 mb-5 d-flex justify-content-center">
              <button type="submit" className="btn btn-dark">
                Simpan
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
