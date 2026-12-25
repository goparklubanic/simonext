import Link from "next/link";
import type { UserRow } from "@/lib/types";
import UserFormFields from "./UserFormFields";

interface EditViewProps {
  user?: UserRow;
  roles?: string[];
  errors?: Record<string, string>;
  action?: (formData: FormData) => Promise<void>;
}

/** Port of views/resuman/edit.blade.php (route "/rahasia/resuman/{resuman}/edit"). */
export default function EditView({ user, roles = [], errors = {}, action }: EditViewProps) {
  return (
    <div className="container py-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Edit User</h3>
        <Link href="/rahasia/resuman" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form action={action} method="POST">
            <UserFormFields roles={roles} errors={errors} user={user} />
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-save" /> Simpan Perubahan
              </button>
              <Link href={`/rahasia/resuman/${user?.id ?? ""}`} className="btn btn-outline-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
