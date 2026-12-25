import AppLayout from "@/components/layout/AppLayout";
import UkurKinerjaView from "@/components/views/rensi/UkurKinerjaView";
import { topicFromMasterIk } from "@/lib/evalIk";
import { requirePageUser } from "@/lib/guard";
import { getAllIndikator } from "@/lib/queries";

export default async function UkurKinerjaPage({
  params,
}: {
  params: Promise<{ master_ik: string }>;
}) {
  await requirePageUser();
  const { master_ik } = await params;
  const { des, ind } = await getAllIndikator(master_ik).catch(() => ({ des: null, ind: null }));
  return (
    <AppLayout>
      <UkurKinerjaView masterIk={master_ik} topic={topicFromMasterIk(master_ik)} des={des} ind={ind} />
    </AppLayout>
  );
}
