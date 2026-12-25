import AppLayout from "@/components/layout/AppLayout";
import IndexView from "@/components/views/rensi/IndexView";
import { requirePageUser } from "@/lib/guard";
import { rensiData } from "@/lib/queries";

export default async function RensiIndexPage() {
  await requirePageUser();
  const nodes = await rensiData();
  return (
    <AppLayout>
      <IndexView nodes={nodes} />
    </AppLayout>
  );
}
