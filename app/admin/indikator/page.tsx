import WdLayout from "@/components/layout/WdLayout";
import IndikatorView from "@/components/views/walidata/IndikatorView";
import { requirePageRole } from "@/lib/guard";
import { walidataIndicators } from "@/lib/queries";

export default async function AdminIndikatorPage() {
  await requirePageRole("walidata");
  const indicators = await walidataIndicators();
  return (
    <WdLayout isWalidata>
      <IndikatorView indicators={indicators} />
    </WdLayout>
  );
}
