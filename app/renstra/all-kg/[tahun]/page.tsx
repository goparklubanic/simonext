import RekapView from "@/components/views/renstra/RekapView";
import { requirePageUser } from "@/lib/guard";
import { rekapKG } from "@/lib/queries";

/** Route "/renstra/all-kg/{tahun}" — standalone allkg.blade.php (budget columns commented out). */
export default async function RenstraAllKgPage({
  params,
}: {
  params: Promise<{ tahun: string }>;
}) {
  await requirePageUser();
  const { tahun } = await params;
  const data = (await rekapKG(Number(tahun))) ?? [];
  const rows = data.flatMap((d) =>
    ((d.indicators as Record<string, unknown>[]) ?? []).map((ind) => ({ ...ind, deskripsi_2: d.deskripsi_2 as string })),
  );
  return <RekapView tahun={tahun} versi="Kegiatan" kolomLabel="Kegiatan" tampilkanAnggaran={false} rows={rows} />;
}
