import WdLayout from "@/components/layout/WdLayout";
import FormIndikatorView from "@/components/views/walidata/FormIndikatorView";
import { requirePageRole } from "@/lib/guard";

/** Route "/admin/tgkinerja" — WalidataController::tarkin() renders walidata/form-indikator. */
export default async function TgKinerjaPage() {
  await requirePageRole("walidata");
  return (
    <WdLayout isWalidata>
      <FormIndikatorView />
    </WdLayout>
  );
}
