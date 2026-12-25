import RekapView from "@/components/views/renstra/RekapView";
import { requirePageUser } from "@/lib/guard";
import { rekapPG } from "@/lib/queries";

/** Route "/renstra/all-pg/{tahun}" — standalone allpg.blade.php (2nd column header says "Kegiatan" in the Blade). */
export default async function RenstraAllPgPage({
  params,
}: {
  params: Promise<{ tahun: string }>;
}) {
  await requirePageUser();
  const { tahun } = await params;
  const data = (await rekapPG(Number(tahun))) ?? [];
  const rows = data.flatMap((d) =>
    ((d.indicators as Record<string, unknown>[]) ?? []).map((ind) => ({ ...ind, deskripsi_2: d.deskripsi_2 as string })),
  );
  return <RekapView tahun={tahun} versi="Program" kolomLabel="Kegiatan" tampilkanAnggaran={false} rows={rows} />;
}
