"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { DeskripsiRow } from "@/lib/types";

interface DeskripsiViewProps {
  /** Blade loops server-side over $descs; pass rows here later from the API layer. */
  descs?: DeskripsiRow[];
}

interface FormState {
  master_id: string;
  tahun: string;
  tj_id: string;
  ss_id: string;
  pg_id: string;
  kg_id: string;
  sk_id: string;
  deskripsi_1: string;
  deskripsi_2: string;
}

const emptyForm = (year: number): FormState => ({
  master_id: "", tahun: String(year), tj_id: "", ss_id: "", pg_id: "", kg_id: "", sk_id: "",
  deskripsi_1: "", deskripsi_2: "",
});

/** Port of views/walidata/deskripsi.blade.php (route "/admin/desc"). */
export default function DeskripsiView({ descs = [] }: DeskripsiViewProps) {
  const router = useRouter();
  const currentYear = new Date().getFullYear();
  const [keyword, setKeyword] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(() => emptyForm(currentYear));
  const [formErrors, setFormErrors] = useState<string[] | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "danger"; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const rows = descs.filter((d) => {
    const hay = `${d.master_id} ${d.deskripsi_1} ${d.deskripsi_2 ?? ""}`.toLowerCase();
    return keyword.trim() === "" || hay.includes(keyword.trim().toLowerCase());
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm(currentYear));
    setFormErrors(null);
    setModalOpen(true);
  };

  const openEdit = (desc: DeskripsiRow) => {
    setEditingId(desc.master_id);
    setForm({
      master_id: desc.master_id,
      tahun: String(desc.tahun ?? currentYear),
      tj_id: desc.tj_id ?? "", ss_id: desc.ss_id ?? "", pg_id: desc.pg_id ?? "", kg_id: desc.kg_id ?? "", sk_id: desc.sk_id ?? "",
      deskripsi_1: desc.deskripsi_1 ?? "", deskripsi_2: desc.deskripsi_2 ?? "",
    });
    setFormErrors(null);
    setModalOpen(true);
  };

  const onMasterId = (value: string) => {
    const next = { ...form, master_id: value };
    if (!editingId) {
      const parts = value.split("-");
      if (parts.length === 5) {
        next.tj_id = parts[0]; next.ss_id = parts[1]; next.pg_id = parts[2]; next.kg_id = parts[3]; next.sk_id = parts[4];
      }
    }
    setForm(next);
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFormErrors(null);
    const url = editingId ? `/api/v0/admin/desc/${encodeURIComponent(editingId)}` : "/api/v0/admin/desc";
    const res = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, tahun: form.tahun === "" ? null : Number(form.tahun) }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      const json = (await res.json()) as { message?: string };
      setModalOpen(false);
      setAlert({ type: "success", message: json.message ?? "Data berhasil disimpan." });
      router.refresh();
    } else {
      const json = res ? ((await res.json().catch(() => null)) as { message?: string; errors?: Record<string, string[]> } | null) : null;
      const messages = json?.errors ? Object.values(json.errors).flat() : [json?.message ?? "Terjadi kesalahan."];
      setFormErrors(messages);
    }
  }

  async function onDelete(masterId: string) {
    if (!confirm(`Yakin ingin menghapus deskripsi ${masterId}?`)) return;
    const res = await fetch(`/api/v0/admin/desc/${encodeURIComponent(masterId)}`, { method: "DELETE" }).catch(() => null);
    if (res?.ok) {
      const json = (await res.json()) as { message?: string };
      setAlert({ type: "success", message: json.message ?? "Data berhasil dihapus." });
      router.refresh();
    } else {
      setAlert({ type: "danger", message: "Gagal menghapus deskripsi." });
    }
  }

  const field = (name: keyof FormState) => ({
    value: form[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [name]: e.target.value })),
  });

  return (
    <>
      <div className="container-fluid py-2">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h4 className="mb-0">Manajemen Deskripsi</h4>
            <small className="text-muted">
              CRUD tabel <code>ccd_descs</code>
            </small>
          </div>
          <button type="button" className="btn btn-primary" id="btnTambahDesc" onClick={openCreate}>
            <i className="bi bi-plus-lg" /> Tambah Deskripsi
          </button>
        </div>

        <div id="descAlert">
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
                  id="descSearch"
                  className="form-control"
                  placeholder="Cari master ID atau deskripsi..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-sm table-striped align-middle" id="descTable">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: 150 }}>Master ID</th>
                    <th style={{ width: 170 }}>Kode</th>
                    <th>Deskripsi 1</th>
                    <th>Deskripsi 2</th>
                    <th style={{ width: 70 }}>Tahun</th>
                    <th style={{ width: 110 }} className="text-end">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length > 0 ? (
                    rows.map((desc) => (
                      <tr
                        key={desc.master_id}
                        data-search={`${desc.master_id} ${desc.deskripsi_1} ${desc.deskripsi_2 ?? ""}`.toLowerCase()}
                      >
                        <td>
                          <code>{desc.master_id}</code>
                        </td>
                        <td className="fsz-6">
                          {desc.tj_id}-{desc.ss_id}-{desc.pg_id}-{desc.kg_id}-{desc.sk_id}
                        </td>
                        <td>{desc.deskripsi_1}</td>
                        <td>{desc.deskripsi_2}</td>
                        <td>{desc.tahun}</td>
                        <td className="text-end text-nowrap">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-warning btn-edit-desc"
                            title="Edit"
                            aria-label="Edit"
                            data-master_id={desc.master_id}
                            data-tahun={desc.tahun}
                            data-tj_id={desc.tj_id}
                            data-ss_id={desc.ss_id}
                            data-pg_id={desc.pg_id}
                            data-kg_id={desc.kg_id}
                            data-sk_id={desc.sk_id}
                            data-deskripsi_1={desc.deskripsi_1}
                            data-deskripsi_2={desc.deskripsi_2}
                            onClick={() => openEdit(desc)}
                          >
                            <i className="bi bi-pencil" />
                          </button>{" "}
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger btn-delete-desc"
                            title="Hapus"
                            aria-label="Hapus"
                            data-id={desc.master_id}
                            onClick={() => void onDelete(desc.master_id)}
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center text-muted py-4">
                        Belum ada data deskripsi.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Form Deskripsi */}
      {modalOpen && (
        <>
          <div className="modal-backdrop fade show" />
          <div className="modal fade show d-block" id="descModal" tabIndex={-1} aria-labelledby="descModalTitle" role="dialog" aria-modal="true">
            <div className="modal-dialog modal-lg modal-dialog-scrollable">
              <div className="modal-content">
                <form id="descForm" onSubmit={onSubmit}>
                  <div className="modal-header">
                    <h5 className="modal-title" id="descModalTitle">
                      {editingId ? "Edit Deskripsi" : "Tambah Deskripsi"}
                    </h5>
                    <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" onClick={() => setModalOpen(false)} />
                  </div>
                  <div className="modal-body">
                    <div id="descFormErrors">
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
                      <div className="col-md-5">
                        <label htmlFor="desc_master_id" className="form-label">
                          Master ID <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          id="desc_master_id"
                          className="form-control"
                          placeholder="00-00-00-00-00"
                          maxLength={14}
                          required
                          readOnly={Boolean(editingId)}
                          value={form.master_id}
                          onChange={(e) => onMasterId(e.target.value)}
                        />
                        <small className="text-muted">Format: TJ-SS-PG-KG-SK (2 digit per segmen).</small>
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="desc_tahun" className="form-label">
                          Tahun
                        </label>
                        <input type="number" id="desc_tahun" className="form-control" min="2000" max="2100" {...field("tahun")} />
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="desc_tj_id" className="form-label">
                          TJ
                        </label>
                        <input type="text" id="desc_tj_id" className="form-control" maxLength={2} {...field("tj_id")} />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="desc_ss_id" className="form-label">
                          SS
                        </label>
                        <input type="text" id="desc_ss_id" className="form-control" maxLength={2} {...field("ss_id")} />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="desc_pg_id" className="form-label">
                          PG
                        </label>
                        <input type="text" id="desc_pg_id" className="form-control" maxLength={2} {...field("pg_id")} />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="desc_kg_id" className="form-label">
                          KG
                        </label>
                        <input type="text" id="desc_kg_id" className="form-control" maxLength={2} {...field("kg_id")} />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="desc_sk_id" className="form-label">
                          SK
                        </label>
                        <input type="text" id="desc_sk_id" className="form-control" maxLength={2} {...field("sk_id")} />
                      </div>
                      <div className="col-12">
                        <label htmlFor="desc_deskripsi_1" className="form-label">
                          Deskripsi 1 <span className="text-danger">*</span>
                        </label>
                        <textarea id="desc_deskripsi_1" rows={3} className="form-control" required {...field("deskripsi_1")} />
                      </div>
                      <div className="col-12">
                        <label htmlFor="desc_deskripsi_2" className="form-label">
                          Deskripsi 2
                        </label>
                        <textarea id="desc_deskripsi_2" rows={3} className="form-control" {...field("deskripsi_2")} />
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal" onClick={() => setModalOpen(false)}>
                      Batal
                    </button>
                    <button type="submit" className="btn btn-primary" id="descSubmitBtn" disabled={busy}>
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
