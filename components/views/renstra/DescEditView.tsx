"use client";

import { useState } from "react";

interface DescEditViewProps {
  masterId: string;
  deskripsi_1?: string | null;
  deskripsi_2?: string | null;
}

/** Port of views/renstra/desc_edit.blade.php (route "/edit/deskripsi/{master_id}"). */
export default function DescEditView({ masterId, deskripsi_1, deskripsi_2 }: DescEditViewProps) {
  const [alert, setAlert] = useState<{ ok: boolean; message: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/v0/set/description", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        master_id: fd.get("master_id"),
        deskripsi_1: fd.get("deskripsi_1"),
        deskripsi_2: fd.get("deskripsi_2"),
      }),
    }).catch(() => null);
    const ok = res?.ok;
    setAlert({ ok: Boolean(ok), message: ok ? "Deskripsi berhasil disimpan" : "Deskripsi gagal disimpan" });
  }

  return (
    <>
      <div className="row">
        <div className="col col-title">
          <h2>Update Deskripsi</h2>
          <p className="fw-bold">{masterId}</p>
        </div>
      </div>
      <div
        id="alert-phd"
        className={`alert ${alert?.ok === false ? "alert-danger" : "alert-success"} alert-dismissible fade ${alert ? "show" : "d-none"}`}
        role="alert"
      >
        <p id="alert-message">{alert?.message ?? ""}</p>
        <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close" onClick={() => setAlert(null)} />
      </div>
      <div className="row">
        <div className="col-sm-6 mx-auto">
          <form id="form-desc" onSubmit={onSubmit}>
            <div className="form-group mb-2">
              <label htmlFor="master_id">Master ID</label>
              <input type="text" name="master_id" id="master_id" className="form-control" defaultValue={masterId} readOnly />
            </div>
            <div className="form-group mb-2">
              <label htmlFor="deskripsi_1">Deskripsi 1 (Sasaran)</label>
              <textarea name="deskripsi_1" id="deskripsi_1" className="form-control" rows={3} defaultValue={deskripsi_1 ?? ""} />
            </div>
            <div className="form-group mb-2">
              <label htmlFor="deskripsi_2">Deskripsi 2 (Nama)</label>
              <textarea name="deskripsi_2" id="deskripsi_2" className="form-control" rows={3} defaultValue={deskripsi_2 ?? ""} />
            </div>
            <div className="form-group mb-2 d-flex justify-content-center">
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
