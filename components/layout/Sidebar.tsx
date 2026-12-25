import Link from "next/link";
import { SENTINEL_MASTER_IK } from "@/lib/evalIk";

interface SidebarProps {
  /** Blade only renders the admin links when Auth user name == 'Walidata'. */
  isWalidata?: boolean;
}

/** Port of layouts/sidebar.blade.php */
export default function Sidebar({ isWalidata = false }: SidebarProps) {
  return (
    <ul className="nav flex-column">
      <li className="nav-item bg-link">
        <Link className="nav-link my-1 p-0" href="/renstra/jelajah">
          Renstra
        </Link>
      </li>
      <li className="nav-item bg-link">
        <Link className="nav-link my-1 p-0" href="/rensi">
          Rencana Aksi
        </Link>
      </li>
      <li className="nav-item bg-link">
        <Link className="nav-link my-1 p-0" href="/rensi/sk-list">
          Pengukuran Kinerja
        </Link>
      </li>
      <li className="nav-item bg-link">
        <Link className="nav-link my-1 p-0" href="/rensi/nilai-kinerja">
          Penilaian Kinerja
        </Link>
      </li>
      <li className="nav-item bg-link">
        <Link className="nav-link my-1 p-0" href={`/rensi/iku/${SENTINEL_MASTER_IK}`}>
          I K U
        </Link>
      </li>
      {isWalidata && (
        <>
          <li className="nav-item bg-link">
            <Link className="nav-link my-1 p-0" href="/admin">
              Administrator
            </Link>
          </li>
          <li className="nav-item bg-link">
            <Link className="nav-link my-1 p-0" href="/rahasia/resuman">
              Manajemen User
            </Link>
          </li>
          <li className="nav-item bg-link">
            <Link className="nav-link my-1 p-0" href="/admin/desc">
              Data Deskripsi
            </Link>
          </li>
          <li className="nav-item bg-link">
            <Link className="nav-link my-1 p-0" href="/admin/indikator">
              Data Indikator
            </Link>
          </li>
        </>
      )}
    </ul>
  );
}
