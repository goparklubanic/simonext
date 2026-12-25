import Link from "next/link";

interface WdSidebarProps {
  isWalidata?: boolean;
}

/** Port of layouts/wd-sidebar.blade.php */
export default function WdSidebar({ isWalidata = false }: WdSidebarProps) {
  if (!isWalidata) return <ul className="nav flex-column" />;
  return (
    <ul className="nav flex-column">
      <li className="nav-item bg-link">
        <Link className="nav-link my-1 p-0" href="/renstra/jelajah">
          Beranda
        </Link>
      </li>
      <li className="nav-item bg-link">
        <Link className="nav-link my-1 p-0" href="/admin/tgkinerja">
          Target Kinerja
        </Link>
      </li>
      <li className="nav-item bg-link">
        <Link className="nav-link my-1 p-0" href="/admin/tganggaran">
          Target Keuangan
        </Link>
      </li>
      <li className="nav-item bg-link">
        <Link className="nav-link my-1 p-0" href="/admin/desc/form-sk">
          Sub Kegiatan Baru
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
    </ul>
  );
}
