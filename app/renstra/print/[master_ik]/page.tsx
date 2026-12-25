import IndikatorDetailView from "@/components/views/renstra/IndikatorDetailView";
import { topicFromMasterIk } from "@/lib/evalIk";
import { requirePageUser } from "@/lib/guard";
import { detailCode, getAllIndikator, getBudgetRow } from "@/lib/queries";

/** Route "/renstra/print/{master_ik}" — standalone indi_print.blade.php (opens in a new tab). */
export default async function RenstraPrintPage({
  params,
}: {
  params: Promise<{ master_ik: string }>;
}) {
  await requirePageUser();
  const { master_ik } = await params;
  const topic = topicFromMasterIk(master_ik);
  const [{ des, ind }, budget, parents] = await Promise.all([
    getAllIndikator(master_ik),
    topic === "Sub Kegiatan" ? getBudgetRow(master_ik) : Promise.resolve(null),
    detailCode(master_ik),
  ]);
  return (
    <IndikatorDetailView
      masterIk={master_ik}
      topic={topic}
      variant="print"
      des={des}
      ind={ind}
      budget={budget}
      parents={parents as Record<string, Record<string, unknown>>}
    />
  );
}
