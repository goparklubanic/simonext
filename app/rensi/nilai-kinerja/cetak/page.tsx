import NilaiKinerjaCetakView from "@/components/views/rensi/NilaiKinerjaCetakView";
import { requirePageUser } from "@/lib/guard";

/** Route "/rensi/nilai-kinerja/cetak" — standalone (untuk cetak), judul + tabel penilaian kinerja. */
export default async function NilaiKinerjaCetakPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; tahun?: string; triwulan?: string }>;
}) {
  await requirePageUser();
  const sp = await searchParams;
  const currentYear = new Date().getFullYear();
  return (
    <NilaiKinerjaCetakView
      kategori={sp.kategori ?? "Sasaran"}
      tahun={sp.tahun ?? String(currentYear)}
      triwulan={sp.triwulan ?? "1"}
    />
  );
}
