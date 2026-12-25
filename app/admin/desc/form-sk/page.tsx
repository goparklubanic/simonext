import WdLayout from "@/components/layout/WdLayout";
import FormSkView from "@/components/views/walidata/FormSkView";
import { requirePageRole } from "@/lib/guard";
import { listKegiatan } from "@/lib/queries";

export default async function AdminFormSkPage() {
  await requirePageRole("walidata");
  const kegiatan = await listKegiatan();
  return (
    <WdLayout isWalidata>
      <FormSkView kegiatan={kegiatan} />
    </WdLayout>
  );
}
