"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SENTINEL_MASTER_IK } from "@/lib/evalIk";

interface AnalEditViewProps {
  masterIk: string;
  masalah?: string | null;
  solusi?: string | null;
  analisa?: string | null;
}

/**
 * Port of views/renstra/anal_edit.blade.php (route "/edit/analisa/{master_ik}").
 * Sentinel code shows the indicator finder; anything else shows the form.
 */
export default function AnalEditView({ masterIk, masalah, solusi, analisa }: AnalEditViewProps) {
  const router = useRouter();
  const [alert, setAlert] = useState<{ ok: boolean; message: string } | null>(null);
  const [results, setResults] = useState<Array<Record<string, unknown>> | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await fetch(`/api/v0/setanalisa/${masterIk}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);
    const json = res ? ((await res.json().catch(() => null)) as { status?: string; message?: string } | null) : null;
    const ok = Boolean(res?.ok && json?.status === "success");
    setAlert({ ok, message: json?.message ?? (ok ? "Data berhasil disimpan" : "Data gagal disimpan") });
  }

  async function cari(value: string) {
    const res = await fetch("/api/v0/ukin/get-indi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: value }),
    }).catch(() => null);
    if (res?.ok) {
      const json = (await res.json()) as { data?: Array<Record<string, unknown>> };
      setResults(json.data ?? []);
    }
  }

  return (
    <>
      <div className="row">
        <div className="col col-title">
          <h2>Pengukuran Kinerja</h2>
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
      {masterIk === SENTINEL_MASTER_IK ? (
        <div className="row mt-5">
          <h5>Pilih Indikator</h5>
          <div className="form-group">
            <input
              type="text"
              name=""
              id="find-indikator"
              className="form-control"
              placeholder="Tuliskan beberapa kata awal indikator, lalu tekan enter"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void cari((e.target as HTMLInputElement).value);
                }
              }}
            />
            {results && (
              <table className="table table-sm mt-2">
                <thead>
                  <tr>
                    <th style={{ width: 200 }}>Kode Indikator</th>
                    <th>Deskripsi Indikator</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={String(r.master_ik)}>
                      <td>
                        <Link href={`/edit/analisa/${r.master_ik}`} className="text-decoration-none">
                          {String(r.master_ik)}
                        </Link>
                      </td>
                      <td>{String(r.indikator ?? "")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        <div className="row mt-5">
          <div className="col-sm-6 mx-auto">
            <form id="form-analisa" onSubmit={onSubmit}>
              <div className="form-group mb-3">
                <label htmlFor="master_ik" className="bg-success w-100 text-light p-1">
                  Kode Indikator
                </label>
                <input type="text" name="master_ik" id="master_ik" className="form-control" readOnly defaultValue={masterIk} />
              </div>
              <div className="form-group mb-3">
                <label htmlFor="masalah" className="bg-success w-100 text-light p-1">
                  Masalah
                </label>
                <textarea name="masalah" id="masalah" rows={8} className="form-control ta-fix" defaultValue={masalah ?? ""} />
              </div>
              <div className="form-group mb-3">
                <label htmlFor="solusi" className="bg-success w-100 text-light p-1">
                  Solusi
                </label>
                <textarea name="solusi" id="solusi" rows={8} className="form-control ta-fix" defaultValue={solusi ?? ""} />
              </div>
              <div className="form-group mb-3">
                <label htmlFor="analisa" className="bg-success w-100 text-light p-1">
                  Analisa
                </label>
                <textarea name="analisa" id="analisa" rows={8} className="form-control ta-fix" defaultValue={analisa ?? ""} />
              </div>
              <div className="form-group mt-3 mb-5 d-flex justify-content-between p-2">
                <button
                  type="button"
                  className="btn btn-danger rounded"
                  id="goback"
                  onClick={() => {
                    if (window.history.length > 1) router.back();
                    else router.push("/rensi/sk-list");
                  }}
                >
                  Kembali
                </button>
                <input type="submit" className="btn btn-primary rounded" value="Simpan" />
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
