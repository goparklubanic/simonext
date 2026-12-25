import AppLayout from "@/components/layout/AppLayout";
import SkListView from "@/components/views/rensi/SkListView";
import { requirePageUser } from "@/lib/guard";
import { deskripsiMap } from "@/lib/queries";

export default async function SkListPage() {
  await requirePageUser();
  const items = await deskripsiMap();
  return (
    <AppLayout>
      <SkListView items={items} />
    </AppLayout>
  );
}
