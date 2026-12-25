"use client";

import { useState } from "react";

interface InputKinerjaViewProps {
  masterIk: string;
  tw: string;
  topic: string | null;
  des?: Record<string, unknown> | null;
  ind?: Record<string, unknown> | null;
  existing?: Record<string, unknown> | null;
}

const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));

/** Port of views/rensi/input-kinerja.blade.php (route "/rensi/ukur-kinerja/{master_ik}/{tw}"). */
export default function InputKinerjaView({ masterIk, tw, topic, des, ind, existing }: InputKinerjaViewProps) {
  const currentYear = new Date().getFullYear();
  const baseYear = Number(des?.tahun ?? 2025) || 2025;
  const [targKinerja, setTargKinerja] = useState(s(existing?.targ_kinerja));
  const [realKinerja, setRealKinerja] = useState(s(existing?.real_kinerja));
  const [targFinance, setTargFinance] = useState(s(existing?.targ_finance));
  const [realFinance, setRealFinance] = useState(s(existing?.real_finance));
  const [status, setStatus] = useState<{ text: string; ok: boolean } | null>(null);

  const capaian = (target: string, real: string) => {
    const t = parseFloat(target) || 0;
    const r = parseFloat(real) || 0;
    return (t > 0 ? (r / t) * 100 : 0).toFixed(2);
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    const res = await fetch("/api/v0/ukin/benchmark", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        tahun: Number(payload.tahun),
        triwulan: Number(payload.triwulan),
        targ_kinerja: parseFloat(String(payload.targ_kinerja)) || 0,
        real_kinerja: parseFloat(String(payload.real_kinerja)) || 0,
        capn_kinerja: parseFloat(capaian(targKinerja, realKinerja)) || 0,
        targ_finance: parseInt(String(payload.targ_finance), 10) || 0,
        real_finance: parseInt(String(payload.real_finance), 10) || 0,
        capn_keuangan: parseFloat(capaian(targFinance, realFinance)) || 0,
      }),
    }).catch(() => null);
    if (res?.ok) {
      const json = (await res.json()) as { message?: string };
      setStatus({ text: json.message ?? "Benchmark created successfully", ok: true });
    } else {
      let msg = "Gagal menyimpan data.";
      if (res) {
        const json = (await res.json().catch(() => null)) as { errors?: Record<string, string[]>; message?: string } | null;
        if (json?.errors) msg = Object.values(json.errors).flat().join(" ");
        else if (json?.message) msg = json.message;
      }
      setStatus({ text: msg, ok: false });
    }
  }

  return (
    <div className="row mt-2 ff-dosis">
      <div className="col-sm-10 mx-auto">
        <section className="bg-white rounded-3 p-3 mb-2">
          <h3>Input Kinerja Triwulan {tw}</h3>
          <p className="mb-0 fw-bold">{masterIk}</p>
        </section>
        <section className="bg-white rounded-3 p-3 mb-2">
          <label htmlFor="desc1" className="fw-bold">
            {topic}
          </label>
          <p id="desc1" className="fst-italic">
            {s(des?.deskripsi_1)}
          </p>
          <label htmlFor="indicator" className="fw-bold mt-1">
            Indikator
          </label>
          <p id="indikator" className="fst-italic">
            {s(ind?.indikator)}
          </p>
          <label htmlFor="targets" className="fw-bold mt-1">
            Target Tahunan
          </label>
          <div className="d-flex gap-2 justify-content-start" id="targets">
            {[1, 2, 3, 4, 5].map((t) => (
              <div className="card w-50px" key={t}>
                <div className="card-header bg-info text-cenger py-0">{baseYear + t}</div>
                <div className="card-body bg-white pt-0 pb-1 text-end fw-bold">{s(ind?.[`t${t}`])}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-3 p-3 mb-2">
          <form id="form-ukin" onSubmit={onSubmit}>
            <input type="hidden" name="master_ik" defaultValue={masterIk} />

            <div className="row g-3">
              <div className="col-md-3">
                <label htmlFor="tahun" className="form-label fw-bold">
                  Tahun
                </label>
                <input type="number" className="form-control" id="tahun" name="tahun" defaultValue={currentYear} readOnly />
              </div>
              <div className="col-md-3">
                <label htmlFor="triwulan" className="form-label fw-bold">
                  Triwulan
                </label>
                <input type="number" className="form-control" id="triwulan" name="triwulan" defaultValue={tw} readOnly />
              </div>
            </div>

            <hr />

            <p className="fw-bold mb-2">Kinerja</p>
            <div className="row g-3">
              <div className="col-md-4">
                <label htmlFor="targ_kinerja" className="form-label">
                  Target Kinerja
                </label>
                <input type="number" step="0.01" min="-9999.99" max="9999.99" className="form-control" id="targ_kinerja" name="targ_kinerja" required value={targKinerja} onChange={(e) => setTargKinerja(e.target.value)} />
              </div>
              <div className="col-md-4">
                <label htmlFor="real_kinerja" className="form-label">
                  Realisasi Kinerja
                </label>
                <input type="number" step="0.01" min="-9999.99" max="9999.99" className="form-control" id="real_kinerja" name="real_kinerja" required value={realKinerja} onChange={(e) => setRealKinerja(e.target.value)} />
              </div>
              <div className="col-md-4">
                <label htmlFor="capn_kinerja" className="form-label">
                  Capaian Kinerja (%)
                </label>
                <input type="number" step="0.01" min="-9999.99" max="9999.99" className="form-control" id="capn_kinerja" name="capn_kinerja" readOnly value={capaian(targKinerja, realKinerja)} />
              </div>
            </div>

            <p className="fw-bold mb-2 mt-3">Keuangan</p>
            <div className="row g-3">
              <div className="col-md-4">
                <label htmlFor="targ_finance" className="form-label">
                  Target Keuangan
                </label>
                <input type="number" step="1" className="form-control" id="targ_finance" name="targ_finance" required value={targFinance} onChange={(e) => setTargFinance(e.target.value)} />
              </div>
              <div className="col-md-4">
                <label htmlFor="real_finance" className="form-label">
                  Realisasi Keuangan
                </label>
                <input type="number" step="1" className="form-control" id="real_finance" name="real_finance" required value={realFinance} onChange={(e) => setRealFinance(e.target.value)} />
              </div>
              <div className="col-md-4">
                <label htmlFor="capn_keuangan" className="form-label">
                  Capaian Keuangan (%)
                </label>
                <input type="number" step="0.01" min="-9999.99" max="9999.99" className="form-control" id="capn_keuangan" name="capn_keuangan" readOnly value={capaian(targFinance, realFinance)} />
              </div>
            </div>

            <div className="row g-3 mt-1">
              <div className="col-md-4">
                <label htmlFor="masalah" className="form-label fw-bold">
                  Masalah
                </label>
                <textarea className="form-control" id="masalah" name="masalah" rows={4} required defaultValue={s(existing?.masalah)} />
              </div>
              <div className="col-md-4">
                <label htmlFor="solusi" className="form-label fw-bold">
                  Solusi
                </label>
                <textarea className="form-control" id="solusi" name="solusi" rows={4} required defaultValue={s(existing?.solusi)} />
              </div>
              <div className="col-md-4">
                <label htmlFor="analisa" className="form-label fw-bold">
                  Analisa
                </label>
                <textarea className="form-control" id="analisa" name="analisa" rows={4} required defaultValue={s(existing?.analisa)} />
              </div>
            </div>

            <div className="mt-3">
              <button type="submit" className="btn btn-primary">
                Simpan
              </button>{" "}
              <span id="ukin-status" className={`ms-2 ${status ? (status.ok ? "text-success" : "text-danger") : ""}`}>
                {status?.text ?? ""}
              </span>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
