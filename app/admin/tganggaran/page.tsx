import WdLayout from "@/components/layout/WdLayout";
import FormAnggaranView from "@/components/views/walidata/FormAnggaranView";
import { requirePageRole } from "@/lib/guard";

/** Route "/admin/tganggaran" — WalidataController::tarang() renders walidata/form-anggaran. */
export default async function TgAnggaranPage() {
  await requirePageRole("walidata");
  return (
    <WdLayout isWalidata>
      <FormAnggaranView />
    </WdLayout>
  );
}
