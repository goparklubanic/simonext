import Link from "next/link";
import type { UserRow } from "@/lib/types";

interface ShowViewProps {
  user?: UserRow;
  successMessage?: string | null;
  deleteAction?: (id: number) => Promise<void>;
}

/** Port of views/resuman/show.blade.php (route "/rahasia/resuman/{resuman}"). */
export default function ShowView({ user, successMessage = null, deleteAction }: ShowViewProps) {
  const roleBadge = <span className="badge text-bg-secondary">{user?.role ?? "-"}</span>;
  const rows: Array<[string, React.ReactNode]> = [
    ["ID", user?.id ?? "-"],
    ["Nama", user?.name ?? "-"],
    ["Email", user?.email ?? "-"],
    ["Role", roleBadge],
    ["Dibuat", user?.created_at ?? "-"],
    ["Diperbarui", user?.updated_at ?? "-"],
  ];

  return (
    <div className="container py-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Detail User</h3>
        <Link href="/rahasia/resuman" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      {successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {successMessage}
          <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close" />
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body">
          <table className="table table-borderless mb-4">
            <tbody>
              {rows.map(([label, value], i) => (
                <tr key={label}>
                  <th style={i === 0 ? { width: 220 } : undefined}>{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="d-flex gap-2">
            <Link href={`/rahasia/resuman/${user?.id ?? ""}/edit`} className="btn btn-warning">
              <i className="bi bi-pencil" /> Edit
            </Link>
            <form action={deleteAction && user?.id !== undefined ? deleteAction.bind(null, Number(user.id)) : "#"} method="POST">
              <button type="submit" className="btn btn-danger">
                <i className="bi bi-trash" /> Hapus
              </button>
            </form>
            <Link href="/rahasia/resuman" className="btn btn-outline-secondary">
              Daftar User
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
