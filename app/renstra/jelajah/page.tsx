import AppLayout from "@/components/layout/AppLayout";
import JelajahView from "@/components/views/renstra/JelajahView";
import { requirePageUser } from "@/lib/guard";
import { allDescs } from "@/lib/queries";

export default async function RenstraJelajahPage() {
  await requirePageUser();
  const descs = await allDescs();
  return (
    <AppLayout>
      <JelajahView descs={descs} />
    </AppLayout>
  );
}
