"use client";

import { useState } from "react";

const STYLE = `
input,textarea{border:1px solid gray!important;}
.w100px{width:100px;}
`;

const DESC_IDS = [
  ["Id Sub Kegiatan", "master_id"],
  ["TJ", "tj_id"],
  ["SS", "ss_id"],
  ["PG", "pg_id"],
  ["KG", "kg_id"],
  ["SK", "sk_id"],
] as const;

const TARGET_YEARS = [2026, 2027, 2028, 2029, 2030];

export interface KegiatanItem {
  master_id: string;
  deskripsi_1: string;
}

const val = (form: HTMLFormElement, id: string) =>
  String((form.elements.namedItem(id) as HTMLInputElement | HTMLTextAreaElement | null)?.value ?? "");

/** Port of views/walidata/form-sk.blade.php (route "/admin/desc/form-sk"). */
export default function FormSkView({ kegiatan = [] }: { kegiatan?: KegiatanItem[] }) {
  const [keyword, setKeyword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [ids, setIds] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const results = submitted
    ? kegiatan.filter((k) => k.deskripsi_1.startsWith(keyword))
    : [];

  async function pickKegiatan(masterId: string) {
    const res = await fetch(`/api/v0/desc/skmax/${encodeURIComponent(masterId)}`).catch(() => null);
    let nextSk = "01";
    if (res?.ok) {
      const json = (await res.json()) as { data?: Array<{ sk_id: number | string }> };
      nextSk = String(json.data?.[0]?.sk_id ?? 1).padStart(2, "0");
    }
    const parts = masterId.split("-");
    setIds({
      master_id: `${masterId.slice(0, -2)}${nextSk}`,
      tj_id: parts[0], ss_id: parts[1], pg_id: parts[2], kg_id: parts[3], sk_id: nextSk,
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const num = (id: string) => {
      const v = val(form, id);
      return v === "" ? null : Number(v);
    };
    const payload = {
      deskripsi: {
        master_id: ids.master_id ?? "", tj_id: ids.tj_id ?? "", ss_id: ids.ss_id ?? "",
        pg_id: ids.pg_id ?? "", kg_id: ids.kg_id ?? "", sk_id: ids.sk_id ?? "",
        deskripsi_1: val(form, "deskripsi_1"),
      },
      indikator: {
        master_id: ids.master_id ?? "",
        ik_id: "01",
        indikator: val(form, "indikator"),
        satuan: val(form, "satuan"),
        baseline: val(form, "baseline"),
        t1: num("kt1"), t2: num("kt2"), t3: num("kt3"), t4: num("kt4"), t5: num("kt5"),
        iku_alasan: val(form, "iku_alasan"),
        iku_tipehitung: val(form, "iku_tipehitung"),
        iku_formulasi: val(form, "iku_formulasi"),
        iku_do: val(form, "iku_do"),
        iku_penjab: val(form, "iku_penjab"),
        iku_sumberdata: val(form, "iku_sumberdata"),
      },
      budget: {
        master_id: ids.master_id ?? "",
        t1: num("at1"), t2: num("at2"), t3: num("at3"), t4: num("at4"), t5: num("at5"),
      },
    };
    setBusy(true);
    const res = await fetch("/api/v0/desc/skbaru", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      const json = (await res.json()) as { message?: string };
      setStatus({ ok: true, text: json.message ?? "Data sub kegiatan berhasil disimpan." });
      form.reset();
      setIds({});
    } else {
      const json = res ? ((await res.json().catch(() => null)) as { message?: string } | null) : null;
      setStatus({ ok: false, text: json?.message ?? "Data sub kegiatan gagal disimpan." });
    }
  }

  return (
    <>
      <section className="bg-white rounded-3 p-3 mb-2" id="paramfinder">
        <h5>Tentukan Nama Kegiatan</h5>
        <input
          type="text"
          className="form-control border border-1 border-secondary"
          id="paramaksi"
          placeholder="Tulis kata pertama nama kegiatan, lalu tekan enter"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              setSubmitted(true);
            }
          }}
        />
        <table className="table table-sm">
          <thead>
            <tr>
              <th style={{ width: 125 }}>ID Kegiatan</th>
              <th>Deskripsi</th>
            </tr>
          </thead>
          <tbody id="aksidata" className="fsz-6">
            {results.map((k) => (
              <tr key={k.master_id}>
                <td>
                  <span className="master_id text-primary hand-cursor" onClick={() => void pickKegiatan(k.master_id)}>
                    {k.master_id}
                  </span>
                </td>
                <td>{k.deskripsi_1}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="section bg-white rounded-3 p-3 mb-2">
        <style>{STYLE}</style>
        <form id="skform" onSubmit={onSubmit}>
          <h5>Deskripsi Sub Kegiatan</h5>
          <table className="table table-sm mb-2">
            <thead>
              <tr>
                {DESC_IDS.map(([label]) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {DESC_IDS.map(([, id]) => (
                  <td key={id}>
                    <input type="text" className="form-control" readOnly id={id} name={id} value={ids[id] ?? ""} onChange={() => undefined} />
                  </td>
                ))}
              </tr>
              <tr>
                <td colSpan={6}>Deskripsi</td>
              </tr>
              <tr>
                <td colSpan={6}>
                  <textarea id="deskripsi_1" name="deskripsi_1" rows={3} className="form-control" />
                </td>
              </tr>
            </tbody>
          </table>

          <h5>INDIKATOR</h5>
          <table className="table table-sm mb-2">
            <tbody>
              <tr>
                <td colSpan={5}>Indikator</td>
              </tr>
              <tr>
                <td colSpan={5}>
                  <textarea id="indikator" name="indikator" rows={3} className="form-control" />
                </td>
              </tr>
              <tr>
                <td colSpan={5}>
                  <div className="row">
                    <div className="col-sm-6">
                      <label htmlFor="satuan">Satuan</label>
                      <input type="text" className="form-control" id="satuan" name="satuan" />
                    </div>
                    <div className="col-sm-6">
                      <label htmlFor="baseline">Baseline</label>
                      <input type="number" id="baseline" name="baseline" className="form-control" min="0" defaultValue={0} />
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td colSpan={5}>
                  <div className="row">
                    <div className="col-sm-4">
                      <label htmlFor="iku_tipehitung">Tipe Perhitungan</label>
                      <input type="text" id="iku_tipehitung" name="iku_tipehitung" className="form-control" />
                    </div>
                    <div className="col-sm-4">
                      <label htmlFor="iku_sumberdata">Sumber Data</label>
                      <input type="text" id="iku_sumberdata" name="iku_sumberdata" className="form-control" />
                    </div>
                    <div className="col-sm-4">
                      <label htmlFor="iku_penjab">Penanggung Jawab</label>
                      <input type="text" id="iku_penjab" name="iku_penjab" className="form-control" />
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td colSpan={5}>
                  <div className="row">
                    <div className="col-sm-4">
                      <label htmlFor="iku_alasan">Alasan Pemilihan Indikator</label>
                      <textarea id="iku_alasan" name="iku_alasan" rows={3} className="form-control" />
                    </div>
                    <div className="col-sm-4">
                      <label htmlFor="iku_do">Definisi Operasional</label>
                      <textarea id="iku_do" name="iku_do" rows={3} className="form-control" />
                    </div>
                    <div className="col-sm-4">
                      <label htmlFor="iku_formulasi">Formulasi</label>
                      <textarea id="iku_formulasi" name="iku_formulasi" rows={3} className="form-control" />
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td colSpan={5} className="text-start">
                  Target Kinerja Per Tahun
                </td>
              </tr>
              <tr>
                {TARGET_YEARS.map((year) => (
                  <td key={year} className="text-center">
                    {year}
                  </td>
                ))}
              </tr>
              <tr>
                {TARGET_YEARS.map((_, i) => (
                  <td key={i}>
                    <input type="number" step="0.01" id={`kt${i + 1}`} name={`kt${i + 1}`} className="form-control text-end" min="0" defaultValue={0} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>

          <h5>ANGGARAN</h5>
          <table className="table mb-2">
            <tbody>
              <tr>
                <td colSpan={5} className="text-start">
                  Target Keuangan Per Tahun
                </td>
              </tr>
              <tr>
                {TARGET_YEARS.map((year) => (
                  <td key={year} className="text-center">
                    {year}
                  </td>
                ))}
              </tr>
              <tr>
                {TARGET_YEARS.map((_, i) => (
                  <td key={i}>
                    <input type="number" id={`at${i + 1}`} name={`at${i + 1}`} className="form-control text-end" min="0" defaultValue={0} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>

          {status && (
            <div className={`alert ${status.ok ? "alert-success" : "alert-danger"}`} role="alert">
              {status.text}
            </div>
          )}

          <div className="d-flex justify-content-around align-middle">
            <input type="reset" value="Reset" className="btn btn-success w100px" onClick={() => setIds({})} />
            <input type="submit" value="Simpan" className="btn btn-primary w100px" disabled={busy} />
          </div>
        </form>
      </div>
    </>
  );
}
