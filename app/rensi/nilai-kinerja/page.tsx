import AppLayout from "@/components/layout/AppLayout";
import NilaiKinerjaView from "@/components/views/rensi/NilaiKinerjaView";
import { requirePageUser } from "@/lib/guard";

export default async function NilaiKinerjaPage() {
  await requirePageUser();
  return (
    <AppLayout>
      <NilaiKinerjaView />
    </AppLayout>
  );
}
