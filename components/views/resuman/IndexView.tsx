import Link from "next/link";
import type { UserRow } from "@/lib/types";

interface IndexViewProps {
  users?: UserRow[];
  roles?: string[];
  query?: string;
  role?: string;
  successMessage?: string | null;
  errorMessage?: string | null;
  currentPage?: number;
  totalPages?: number;
  deleteAction?: (id: number) => Promise<void>;
}

/** Port of views/resuman/index.blade.php (route "/rahasia/resuman"). */
export default function IndexView({
  users = [],
  roles = [],
  query = "",
  role = "",
  successMessage = null,
  errorMessage = null,
  currentPage = 1,
  totalPages = 1,
  deleteAction,
}: IndexViewProps) {
  return (
    <div className="container-fluid py-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div>
          <h3 className="mb-0">Manajemen User</h3>
          <small className="text-muted">Kelola data pengguna aplikasi.</small>
        </div>
        <Link href="/rahasia/resuman/create" className="btn btn-primary">
          <i className="bi bi-plus-lg" /> Tambah User
        </Link>
      </div>

      {successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {successMessage}
          <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close" />
        </div>
      )}
      {errorMessage && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {errorMessage}
          <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close" />
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body">
          <form method="GET" action="/rahasia/resuman" className="row g-2 mb-3">
            <div className="col-md-5">
              <input type="text" name="q" defaultValue={query} className="form-control" placeholder="Cari nama atau email..." />
            </div>
            <div className="col-md-3">
              <select name="role" className="form-select" defaultValue={role}>
                <option value="">Semua Role</option>
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <button type="submit" className="btn btn-outline-primary">
                <i className="bi bi-search" /> Filter
              </button>{" "}
              <Link href="/rahasia/resuman" className="btn btn-outline-secondary">
                Reset
              </Link>
            </div>
          </form>

          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 60 }}>ID</th>
                  <th>Nama</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Dibuat</th>
                  <th style={{ width: 220 }} className="text-end">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? (
                  users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className="badge text-bg-secondary">{user.role ?? "-"}</span>
                      </td>
                      <td>{user.created_at ?? "-"}</td>
                      <td className="text-end">
                        <div className="d-inline-flex align-items-center gap-1">
                          <Link
                            href={`/rahasia/resuman/${user.id}`}
                            className="btn btn-sm btn-outline-info d-inline-flex align-items-center justify-content-center p-0"
                            style={{ width: 40 }}
                            title="Detail"
                            aria-label="Detail"
                          >
                            <i className="bi bi-eye" />
                          </Link>{" "}
                          <Link
                            href={`/rahasia/resuman/${user.id}/edit`}
                            className="btn btn-sm btn-outline-warning d-inline-flex align-items-center justify-content-center p-0"
                            style={{ width: 40 }}
                            title="Edit"
                            aria-label="Edit"
                          >
                            <i className="bi bi-pencil" />
                          </Link>{" "}
                          <form action={deleteAction ? deleteAction.bind(null, Number(user.id)) : "#"} method="POST" className="d-inline-flex">
                            <button
                              type="submit"
                              className="btn btn-sm btn-outline-danger d-inline-flex align-items-center justify-content-center p-0"
                              style={{ width: 40 }}
                              title="Hapus"
                              aria-label="Hapus"
                            >
                              <i className="bi bi-trash" />
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-4">
                      Tidak ada data user yang ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination — padanan $users->links() */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-end">
              <nav aria-label="Paginasi user">
                <ul className="pagination pagination-sm mb-0">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                    const qs = new URLSearchParams({ page: String(p) });
                    if (query) qs.set("q", query);
                    if (role) qs.set("role", role);
                    return (
                      <li key={p} className={`page-item${p === currentPage ? " active" : ""}`}>
                        <Link className="page-link" href={`/rahasia/resuman?${qs}`}>
                          {p}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
