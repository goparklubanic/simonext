import AppLayout from "@/components/layout/AppLayout";
import AnalEditView from "@/components/views/renstra/AnalEditView";
import { SENTINEL_MASTER_IK } from "@/lib/evalIk";
import { requirePageRole } from "@/lib/guard";
import { getAnalisa } from "@/lib/queries";

export default async function EditAnalisaPage({
  params,
}: {
  params: Promise<{ master_ik: string }>;
}) {
  await requirePageRole("staff");
  const { master_ik } = await params;
  const data = master_ik === SENTINEL_MASTER_IK ? null : await getAnalisa(master_ik).catch(() => null);
  return (
    <AppLayout>
      <AnalEditView
        masterIk={master_ik}
        masalah={data?.masalah as string | null}
        solusi={data?.solusi as string | null}
        analisa={data?.analisa as string | null}
      />
    </AppLayout>
  );
}
