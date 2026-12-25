import AppLayout from "@/components/layout/AppLayout";
import IkuView from "@/components/views/rensi/IkuView";
import { SENTINEL_MASTER_IK } from "@/lib/evalIk";
import { requirePageUser } from "@/lib/guard";
import { detailCode, getAllIndikator } from "@/lib/queries";

export default async function IkuPage({
  params,
}: {
  params: Promise<{ master_ik: string }>;
}) {
  await requirePageUser();
  const { master_ik } = await params;
  if (master_ik === SENTINEL_MASTER_IK) {
    return (
      <AppLayout>
        <IkuView masterIk={master_ik} />
      </AppLayout>
    );
  }
  const [{ des, ind }, parents] = await Promise.all([
    getAllIndikator(master_ik).catch(() => ({ des: null, ind: null })),
    detailCode(master_ik).catch(() => ({} as Record<string, Record<string, unknown>>)),
  ]);
  return (
    <AppLayout>
      <IkuView masterIk={master_ik} des={des} ind={ind} parents={parents as Record<string, Record<string, unknown>>} />
    </AppLayout>
  );
}
