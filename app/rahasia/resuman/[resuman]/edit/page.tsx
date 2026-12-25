import { notFound } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import EditView from "@/components/views/resuman/EditView";
import { updateUserAction } from "@/lib/actions";
import { USER_ROLES } from "@/lib/auth";
import { requirePageRole } from "@/lib/guard";
import { userById } from "@/lib/queries";

export default async function ResumanEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ resuman: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePageRole("walidata");
  const { resuman } = await params;
  const sp = await searchParams;
  const id = Number(resuman);
  const user = await userById(id);
  if (!user) notFound();
  return (
    <AppLayout>
      <EditView user={user} roles={[...USER_ROLES]} errors={sp.error ? { _global: sp.error } : {}} action={updateUserAction.bind(null, id)} />
    </AppLayout>
  );
}
