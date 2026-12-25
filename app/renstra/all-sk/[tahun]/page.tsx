import RekapView from "@/components/views/renstra/RekapView";
import { requirePageUser } from "@/lib/guard";
import { rekapSK } from "@/lib/queries";

/** Route "/renstra/all-sk/{tahun}" — standalone allsk.blade.php (with budget columns). */
export default async function RenstraAllSkPage({
  params,
}: {
  params: Promise<{ tahun: string }>;
}) {
  await requirePageUser();
  const { tahun } = await params;
  const rows = (await rekapSK(Number(tahun))) ?? [];
  return <RekapView tahun={tahun} versi="Sub Kegiatan" kolomLabel="Sub Kegiatan" tampilkanAnggaran rows={rows} />;
}
