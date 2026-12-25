import AppLayout from "@/components/layout/AppLayout";
import InputKinerjaView from "@/components/views/rensi/InputKinerjaView";
import { topicFromMasterIk } from "@/lib/evalIk";
import { requirePageRole } from "@/lib/guard";
import { getAllIndikator, getBenchmark } from "@/lib/queries";

export default async function InputKinerjaPage({
  params,
}: {
  params: Promise<{ master_ik: string; tw: string }>;
}) {
  // Route Laravel rensi.ukin.tw dilindungi middleware role:staff.
  await requirePageRole("staff");
  const { master_ik, tw } = await params;
  const [{ des, ind }, existing] = await Promise.all([
    getAllIndikator(master_ik).catch(() => ({ des: null, ind: null })),
    getBenchmark(master_ik, new Date().getFullYear(), Number(tw)).catch(() => null),
  ]);
  return (
    <AppLayout>
      <InputKinerjaView masterIk={master_ik} tw={tw} topic={topicFromMasterIk(master_ik)} des={des} ind={ind} existing={existing} />
    </AppLayout>
  );
}
