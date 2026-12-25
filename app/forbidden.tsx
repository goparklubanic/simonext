import Link from "next/link";

/** Padanan abort(403) Laravel ("Anda tidak memiliki akses ke halaman ini."). */
export default function ForbiddenPage() {
  return (
    <div className="container py-5">
      <div className="alert alert-danger" role="alert">
        <h4 className="alert-heading">403 — Akses ditolak</h4>
        <p className="mb-0">Anda tidak memiliki akses ke halaman ini.</p>
      </div>
      <Link href="/" className="btn btn-primary">
        Kembali ke Beranda
      </Link>
    </div>
  );
}
