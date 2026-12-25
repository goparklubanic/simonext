import AppLayout from "@/components/layout/AppLayout";
import DetailView from "@/components/views/renstra/DetailView";
import { requirePageUser } from "@/lib/guard";
import { detailCode } from "@/lib/queries";

export default async function RenstraDetailPage({
  params,
}: {
  params: Promise<{ master_id: string }>;
}) {
  await requirePageUser();
  const { master_id } = await params;
  const data = await detailCode(master_id);
  return (
    <AppLayout>
      <DetailView masterId={master_id} data={data} />
    </AppLayout>
  );
}
