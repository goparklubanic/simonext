import AppLayout from "@/components/layout/AppLayout";
import IndiEditView from "@/components/views/renstra/IndiEditView";
import { requirePageRole } from "@/lib/guard";
import { getIndikatorDanBudget } from "@/lib/queries";

export default async function EditIndikatorPage({
  params,
}: {
  params: Promise<{ master_ik: string }>;
}) {
  await requirePageRole("staff");
  const { master_ik } = await params;
  const { indikator, budget } = await getIndikatorDanBudget(master_ik).catch(() => ({ indikator: null, budget: null }));
  return (
    <AppLayout>
      <IndiEditView masterIk={master_ik} ind={indikator} budget={budget} />
    </AppLayout>
  );
}
