"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { IndikatorRow } from "@/lib/types";

interface IndikatorViewProps {
  indicators?: IndikatorRow[];
}

const TARGET_YEARS: Array<[string, string]> = [
  ["t1", "2026"],
  ["t2", "2027"],
  ["t3", "2028"],
  ["t4", "2029"],
  ["t5", "2030"],
];

const DETAIL_ROWS: Array<[string, keyof IndikatorRow]> = [
  ["Master IK", "master_ik"],
  ["Master ID", "master_id"],
  ["IK ID", "ik_id"],
  ["Indikator", "indikator"],
  ["Satuan", "satuan"],
  ["Baseline", "baseline"],
  ["Target 2026", "t1"],
  ["Target 2027", "t2"],
  ["Target 2028", "t3"],
  ["Target 2029", "t4"],
  ["Target 2030", "t5"],
  ["Alasan Pemilihan", "iku_alasan"],
  ["Formulasi", "iku_formulasi"],
  ["Tipe Perhitungan", "iku_tipehitung"],
  ["Definisi Operasional", "iku_do"],
  ["Sumber Data", "iku_sumberdata"],
  ["Penanggung Jawab", "iku_penjab"],
];

const FORM_FIELDS = [
  "master_ik", "master_id", "ik_id", "indikator", "satuan", "baseline",
  "t1", "t2", "t3", "t4", "t5",
  "iku_alasan", "iku_formulasi", "iku_tipehitung", "iku_do", "iku_sumberdata", "iku_penjab",
] as const;
type FormField = (typeof FORM_FIELDS)[number];
type FormState = Record<FormField, string>;

const emptyForm = (): FormState =>
  Object.fromEntries(FORM_FIELDS.map((f) => [f, ""])) as FormState;

const fromRow = (r: IndikatorRow): FormState =>
  Object.fromEntries(FORM_FIELDS.map((f) => [f, r[f] === null || r[f] === undefined ? "" : String(r[f])])) as FormState;

/** Port of views/walidata/indikator.blade.php (route "/admin/indikator"). */
export default function IndikatorView({ indicators = [] }: IndikatorViewProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [detail, setDetail] = useState<IndikatorRow | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<string[] | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "danger"; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const rows = indicators.filter((ind) => {
    const hay = `${ind.master_ik} ${ind.master_id ?? ""} ${ind.indikator} ${ind.satuan ?? ""}`.toLowerCase();
    return keyword.trim() === "" || hay.includes(keyword.trim().toLowerCase());
  });

  const openCreate = () => { setEditingId(null); setForm(emptyForm()); setFormErrors(null); setFormOpen(true); };
  const openEdit = (ind: IndikatorRow) => { setEditingId(ind.master_ik); setForm(fromRow(ind)); setFormErrors(null); setFormOpen(true); };

  const onMasterIk = (value: string) => {
    const next = { ...form, master_ik: value };
    if (!editingId) {
      const parts = value.split("-");
      if (parts.length === 6) {
        next.master_id = parts.slice(0, 5).join("-");
        next.ik_id = parts[5];
      }
    }
    setForm(next);
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFormErrors(null);
    const url = editingId ? `/api/v0/admin/indikator/${encodeURIComponent(editingId)}` : "/api/v0/admin/indikator";
    const res = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      const json = (await res.json()) as { message?: string };
      setFormOpen(false);
      setAlert({ type: "success", message: json.message ?? "Data berhasil disimpan." });
      router.refresh();
    } else {
      const json = res ? ((await res.json().catch(() => null)) as { message?: string; errors?: Record<string, string[]> } | null) : null;
      setFormErrors(json?.errors ? Object.values(json.errors).flat() : [json?.message ?? "Terjadi kesalahan."]);
    }
  }

  async function onDelete(masterIk: string) {
    if (!confirm(`Yakin ingin menghapus indikator ${masterIk}?`)) return;
    const res = await fetch(`/api/v0/admin/indikator/${encodeURIComponent(masterIk)}`, { method: "DELETE" }).catch(() => null);
    if (res?.ok) {
      const json = (await res.json()) as { message?: string };
      setAlert({ type: "success", message: json.message ?? "Data berhasil dihapus." });
      router.refresh();
    } else {
      setAlert({ type: "danger", message: "Gagal menghapus indikator." });
    }
  }

  const val = (v: unknown) => (v === null || v === undefined || v === "" ? "-" : String(v));
  const field = (name: FormField) => ({
    value: form[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [name]: e.target.value })),
  });

  return (
    <>
      <div className="container-fluid py-2">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h4 className="mb-0">Manajemen Indikator</h4>
            <small className="text-muted">
              CRUD tabel <code>ccd_indicators</code>
            </small>
          </div>
          <button type="button" className="btn btn-primary" id="btnTambahInd" onClick={openCreate}>
            <i className="bi bi-plus-lg" /> Tambah Indikator
          </button>
        </div>

        <div id="indAlert">
          {alert && (
            <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
              {alert.message}
              <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close" onClick={() => setAlert(null)} />
            </div>
          )}
        </div>

        <div className="card shadow-sm">
          <div className="card-body">
            <div className="row g-2 mb-3">
              <div className="col-md-4">
                <input
                  type="text"
                  id="indSearch"
                  className="form-control"
                  placeholder="Cari master IK, indikator, atau satuan..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-sm table-striped align-middle" id="indTable">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: 160 }}>Master IK</th>
                    <th style={{ width: 150 }}>Master ID</th>
                    <th style={{ width: 60 }}>IK ID</th>
                    <th>Indikator</th>
                    <th style={{ width: 110 }}>Satuan</th>
                    <th style={{ width: 90 }}>Baseline</th>
                    <th style={{ width: 140 }} className="text-end">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length > 0 ? (
                    rows.map((indicator) => (
                      <tr
                        key={indicator.master_ik}
                        data-search={`${indicator.master_ik} ${indicator.master_id ?? ""} ${indicator.indikator} ${indicator.satuan ?? ""}`.toLowerCase()}
                      >
                        <td>
                          <code>{indicator.master_ik}</code>
                        </td>
                        <td>
                          <code>{indicator.master_id}</code>
                        </td>
                        <td>{indicator.ik_id}</td>
                        <td>{indicator.indikator}</td>
                        <td>{indicator.satuan}</td>
                        <td>{indicator.baseline}</td>
                        <td className="text-end text-nowrap">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-info btn-detail-ind"
                            title="Detail"
                            aria-label="Detail"
                            data-id={indicator.master_ik}
                            onClick={() => setDetail(indicator)}
                          >
                            <i className="bi bi-eye" />
                          </button>{" "}
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-warning btn-edit-ind"
                            title="Edit"
                            aria-label="Edit"
                            data-id={indicator.master_ik}
                            onClick={() => openEdit(indicator)}
                          >
                            <i className="bi bi-pencil" />
                          </button>{" "}
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger btn-delete-ind"
                            title="Hapus"
                            aria-label="Hapus"
                            data-id={indicator.master_ik}
                            onClick={() => void onDelete(indicator.master_ik)}
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center text-muted py-4">
                        Belum ada data indikator.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Detail Indikator */}
      {detail && (
        <>
          <div className="modal-backdrop fade show" />
          <div className="modal fade show d-block" id="detailIndModal" tabIndex={-1} aria-labelledby="detailIndTitle" role="dialog" aria-modal="true">
            <div className="modal-dialog modal-lg modal-dialog-scrollable">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title" id="detailIndTitle">
                    Detail Indikator
                  </h5>
                  <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" onClick={() => setDetail(null)} />
                </div>
                <div className="modal-body">
                  <table className="table table-sm table-borderless mb-0">
                    <tbody>
                      {DETAIL_ROWS.map(([label, key], i) => (
                        <tr key={label}>
                          <th style={i === 0 ? { width: 200 } : undefined}>{label}</th>
                          <td id={`d_${key}`}>{val(detail[key])}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal" onClick={() => setDetail(null)}>
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modal Form Indikator */}
      {formOpen && (
        <>
          <div className="modal-backdrop fade show" />
          <div className="modal fade show d-block" id="indModal" tabIndex={-1} aria-labelledby="indModalTitle" role="dialog" aria-modal="true">
            <div className="modal-dialog modal-xl modal-dialog-scrollable">
              <div className="modal-content">
                <form id="indForm" onSubmit={onSubmit}>
                  <div className="modal-header">
                    <h5 className="modal-title" id="indModalTitle">
                      {editingId ? "Edit Indikator" : "Tambah Indikator"}
                    </h5>
                    <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" onClick={() => setFormOpen(false)} />
                  </div>
                  <div className="modal-body">
                    <div id="indFormErrors">
                      {formErrors && (
                        <div className="alert alert-danger mb-3">
                          <ul className="mb-0 ps-3">
                            {formErrors.map((m, i) => (
                              <li key={i}>{m}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    <div className="row g-3">
                      <div className="col-md-4">
                        <label htmlFor="ind_master_ik" className="form-label">
                          Master IK <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          id="ind_master_ik"
                          className="form-control"
                          placeholder="00-00-00-00-00-00"
                          maxLength={17}
                          required
                          readOnly={Boolean(editingId)}
                          value={form.master_ik}
                          onChange={(e) => onMasterIk(e.target.value)}
                        />
                        <small className="text-muted">Format: TJ-SS-PG-KG-SK-IK.</small>
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="ind_master_id" className="form-label">
                          Master ID <span className="text-danger">*</span>
                        </label>
                        <input type="text" id="ind_master_id" className="form-control" placeholder="00-00-00-00-00" maxLength={14} required readOnly={Boolean(editingId)} {...field("master_id")} />
                      </div>
                      <div className="col-md-2">
                        <label htmlFor="ind_ik_id" className="form-label">
                          IK ID
                        </label>
                        <input type="text" id="ind_ik_id" className="form-control" maxLength={2} {...field("ik_id")} />
                      </div>
                      <div className="col-md-2">
                        <label htmlFor="ind_baseline" className="form-label">
                          Baseline
                        </label>
                        <input type="text" id="ind_baseline" className="form-control" {...field("baseline")} />
                      </div>

                      <div className="col-md-8">
                        <label htmlFor="ind_indikator" className="form-label">
                          Indikator <span className="text-danger">*</span>
                        </label>
                        <textarea id="ind_indikator" rows={3} className="form-control" required {...field("indikator")} />
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="ind_satuan" className="form-label">
                          Satuan <span className="text-danger">*</span>
                        </label>
                        <input type="text" id="ind_satuan" className="form-control" required {...field("satuan")} />
                      </div>

                      <div className="col-12">
                        <h6 className="border-bottom pb-2 mb-0">Target Kinerja Per Tahun</h6>
                      </div>
                      {TARGET_YEARS.map(([fname, year]) => (
                        <div className="col-md" key={fname}>
                          <label htmlFor={`ind_${fname}`} className="form-label">
                            {year}
                          </label>
                          <input type="number" step="0.01" id={`ind_${fname}`} className="form-control text-end" data-target={fname} {...field(fname as FormField)} />
                        </div>
                      ))}

                      <div className="col-md-6">
                        <label htmlFor="ind_iku_tipehitung" className="form-label">
                          Tipe Perhitungan
                        </label>
                        <input type="text" id="ind_iku_tipehitung" className="form-control" {...field("iku_tipehitung")} />
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="ind_iku_sumberdata" className="form-label">
                          Sumber Data
                        </label>
                        <input type="text" id="ind_iku_sumberdata" className="form-control" {...field("iku_sumberdata")} />
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="ind_iku_penjab" className="form-label">
                          Penanggung Jawab
                        </label>
                        <input type="text" id="ind_iku_penjab" className="form-control" {...field("iku_penjab")} />
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="ind_iku_alasan" className="form-label">
                          Alasan Pemilihan
                        </label>
                        <textarea id="ind_iku_alasan" rows={3} className="form-control" {...field("iku_alasan")} />
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="ind_iku_formulasi" className="form-label">
                          Formulasi
                        </label>
                        <textarea id="ind_iku_formulasi" rows={3} className="form-control" {...field("iku_formulasi")} />
                      </div>
                      <div className="col-md-12">
                        <label htmlFor="ind_iku_do" className="form-label">
                          Definisi Operasional
                        </label>
                        <textarea id="ind_iku_do" rows={3} className="form-control" {...field("iku_do")} />
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal" onClick={() => setFormOpen(false)}>
                      Batal
                    </button>
                    <button type="submit" className="btn btn-primary" id="indSubmitBtn" disabled={busy}>
                      <i className="bi bi-save" /> {editingId ? "Simpan Perubahan" : "Simpan"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
