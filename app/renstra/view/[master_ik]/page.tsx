import AppLayout from "@/components/layout/AppLayout";
import IndikatorDetailView from "@/components/views/renstra/IndikatorDetailView";
import { topicFromMasterIk } from "@/lib/evalIk";
import { requirePageUser } from "@/lib/guard";
import { detailCode, getAllIndikator, getBudgetRow } from "@/lib/queries";

export default async function RenstraViewPage({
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
    <AppLayout>
      <IndikatorDetailView
        masterIk={master_ik}
        topic={topic}
        variant="view"
        des={des}
        ind={ind}
        budget={budget}
        parents={parents as Record<string, Record<string, unknown>>}
      />
    </AppLayout>
  );
}
