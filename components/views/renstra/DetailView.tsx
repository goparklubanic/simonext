"use client";

import { useState } from "react";
import Link from "next/link";

interface DetailLevelData {
  master_id?: string;
  deskripsi_1?: string;
  deskripsi_2?: string;
  indicators?: Array<Record<string, unknown>>;
}

export interface DetailData {
  tujuan: DetailLevelData;
  sasaran: DetailLevelData;
  program: DetailLevelData;
  kegiatan: DetailLevelData;
  subkegiatan: DetailLevelData;
}

interface DetailViewProps {
  masterId: string;
  data: DetailData;
}

const SECTIONS = [
  { label: "Tujuan", key: "tujuan", prefix: "tj", editLabel: "edit" },
  { label: "Sasaran", key: "sasaran", prefix: "ss", editLabel: "Edit" },
  { label: "Program", key: "program", prefix: "pg", editLabel: "Edit" },
  { label: "Kegiatan", key: "kegiatan", prefix: "kg", editLabel: "Edit" },
  { label: "Sub Kegiatan", key: "subkegiatan", prefix: "sk", editLabel: "Edit" },
] as const;

/** Port of views/renstra/detail.blade.php + public/js/ccd_detail.js. */
export default function DetailView({ masterId, data }: DetailViewProps) {
  const [showEdit, setShowEdit] = useState(false);
  const cy = new Date().getFullYear();
  const years = [cy, cy + 1].filter((y) => y >= 2026 && y <= 2030);
  const editCls = showEdit ? "edit-link" : "d-none edit-link";

  return (
    <>
      <div className="row">
        <div className="col col-title">
          <h2>Detail Renstra</h2>
          <p className="fw-bold">
            {masterId}{" "}
            <a
              href="#"
              id="edit-panel"
              className="text-warning fw-normal text-decoration-none"
              onClick={(e) => { e.preventDefault(); setShowEdit(true); }}
            >
              Edit
            </a>
          </p>
        </div>
      </div>

      {SECTIONS.map(({ label, key, prefix, editLabel }) => {
        const level = data[key];
        const indicators = level.indicators ?? [];
        return (
          <div className="row" key={prefix}>
            <div className="col">
              <div className="detail-desc">
                <p className="fw-bold">{label}</p>
                <p id={`${prefix}_desc1`}>{level.deskripsi_1}</p>
                <p id={`${prefix}_desc2`}>
                  {level.deskripsi_2}
                  {level.master_id && (
                    <>
                      {" "}
                      <Link
                        href={`/edit/deskripsi/${level.master_id}`}
                        className={`text-warning float-end fw-normal text-decoration-none ${editCls}`}
                      >
                        {editLabel}
                      </Link>
                    </>
                  )}
                </p>
              </div>
              <div className="table-responsive">
                <table className="table table-sm table-indikator">
                  <thead className="text-center">
                    <tr>
                      <th rowSpan={2}>Indikator</th>
                      <th rowSpan={2}>Satuan</th>
                      <th colSpan={years.length + 1}>Target</th>
                      <th rowSpan={2}>Kontrol</th>
                    </tr>
                    <tr>
                      <th>Baseline</th>
                      {years.map((year) => (
                        <th key={year}>{year}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody id={`${prefix}_indikator`}>
                    {indicators.map((ind, i) => (
                      <tr key={String(ind.master_ik ?? i)}>
                        <td>{String(ind.indikator ?? "")}</td>
                        <td>{String(ind.satuan ?? "")}</td>
                        <td className="text-end">{String(ind.baseline ?? "")}</td>
                        {years.map((year) => (
                          <td key={year} className="text-end">
                            {String(ind[`t${year - 2025}`] ?? "")}
                          </td>
                        ))}
                        <td className="text-center td-nav">
                          <Link href={`/edit/indikator/${ind.master_ik}`} className={`text-primary float-end fw-normal text-decoration-none me-2 ${editCls}`}>
                            <i className="bi bi-pencil-square" />
                          </Link>{" "}
                          <Link href={`/renstra/view/${ind.master_ik}`} className="text-primary float-end fw-normal text-decoration-none edit-link">
                            <i className="bi bi-journal-bookmark" />
                          </Link>{" "}
                          <Link href={`/edit/analisa/${ind.master_ik}`} className="text-primary float-end fw-normal text-decoration-none edit-link">
                            <i className="bi bi-journal-check" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {prefix === "ss" && showEdit && (
                  <div className="edit-bar ss-edit d-flex justify-content-between">
                    <Link href={`/edit/deskripsi/${level.master_id ?? masterId}`} className="btn btn-sm btn-dark">
                      Edit Deskripsi
                    </Link>
                    <Link
                      href={indicators[0]?.master_ik ? `/edit/indikator/${indicators[0].master_ik}` : "#"}
                      className="btn btn-sm btn-dark"
                    >
                      Edit Indikator
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
