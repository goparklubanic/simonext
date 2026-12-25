import RekapView from "@/components/views/renstra/RekapView";
import { requirePageUser } from "@/lib/guard";
import { rekapSS } from "@/lib/queries";

/** Route "/renstra/all-ss/{tahun}" — standalone allss.blade.php (2nd column header says "Kegiatan" in the Blade). */
export default async function RenstraAllSsPage({
  params,
}: {
  params: Promise<{ tahun: string }>;
}) {
  await requirePageUser();
  const { tahun } = await params;
  const data = (await rekapSS(Number(tahun))) ?? [];
  const rows = data.flatMap((d) =>
    ((d.indicators as Record<string, unknown>[]) ?? []).map((ind) => ({ ...ind, deskripsi_2: d.deskripsi_2 as string })),
  );
  return <RekapView tahun={tahun} versi="Sasaran" kolomLabel="Kegiatan" tampilkanAnggaran={false} rows={rows} />;
}
