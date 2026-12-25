"use client";

import { useState } from "react";
import Link from "next/link";

export interface SkListItem {
  program: { id: string; deskripsi: string };
  kegiatan: { id: string; deskripsi: string };
  subkegiatan: { id: string; deskripsi: string };
  indikator: { id: string; deskripsi: string };
}

/** Padanan splitString(deskripsi, 1) di sklist.blade.php. */
const firstSegment = (text: string) => `${text.split(": ")[0]}.`;

/** Port of views/rensi/sklist.blade.php (route "/rensi/sk-list"). Cards dari deskripsiMap, filter di klien. */
export default function SkListView({ items = [] }: { items?: SkListItem[] }) {
  const [keyword, setKeyword] = useState("");
  const rows = items.filter(
    (d) => keyword.trim() === "" || d.subkegiatan.deskripsi.toLowerCase().includes(keyword.trim().toLowerCase()),
  );

  return (
    <div className="row ff-dosis">
      <div className="col-sm-10 mx-auto">
        <section className="bg-white p-2">
          <p className="mb-3 h3">Daftar Sub Kegiatan</p>
          <div className="mb-3">
            <input
              type="text"
              id="filter-subkegiatan"
              className="form-control"
              placeholder="Filter deskripsi sub kegiatan..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <div className="overflow-scroll vh-100">
            <div id="ukin-data">
              {rows.map((desc) => (
                <div className="card mb-3" key={desc.indikator.id}>
                  <div className="card-header bg-gray-400 fw-bold">
                    {firstSegment(desc.subkegiatan.deskripsi)}
                    <span className="float-end">
                      <Link className="btn btn-sm btn-dark" href={`/rensi/ukur-kinerja/${desc.indikator.id}`}>
                        Input Penilaian
                      </Link>
                    </span>
                  </div>
                  <div className="card-body">
                    <table className="table table-sm">
                      <tbody>
                        <tr>
                          <td>Kegiatan</td>
                          <td>{firstSegment(desc.kegiatan.deskripsi)}</td>
                        </tr>
                        <tr>
                          <td style={{ width: 125 }}>Program</td>
                          <td>{firstSegment(desc.program.deskripsi)}</td>
                        </tr>
                        <tr>
                          <td>Indikator</td>
                          <td>{desc.indikator.deskripsi}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
