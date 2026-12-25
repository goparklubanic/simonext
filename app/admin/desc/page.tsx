import WdLayout from "@/components/layout/WdLayout";
import DeskripsiView from "@/components/views/walidata/DeskripsiView";
import { requirePageRole } from "@/lib/guard";
import { walidataDescs } from "@/lib/queries";

export default async function AdminDescPage() {
  await requirePageRole("walidata");
  const descs = await walidataDescs();
  return (
    <WdLayout isWalidata>
      <DeskripsiView descs={descs} />
    </WdLayout>
  );
}
