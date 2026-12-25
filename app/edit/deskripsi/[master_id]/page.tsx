import AppLayout from "@/components/layout/AppLayout";
import DescEditView from "@/components/views/renstra/DescEditView";
import { requirePageRole } from "@/lib/guard";
import { getDescription } from "@/lib/queries";

export default async function EditDeskripsiPage({
  params,
}: {
  params: Promise<{ master_id: string }>;
}) {
  // Route Laravel edit.deskripsi dilindungi middleware role:staff.
  await requirePageRole("staff");
  const { master_id } = await params;
  const desc = await getDescription(master_id).catch(() => null);
  return (
    <AppLayout>
      <DescEditView masterId={master_id} deskripsi_1={desc?.deskripsi_1 as string | null} deskripsi_2={desc?.deskripsi_2 as string | null} />
    </AppLayout>
  );
}
