import { notFound } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import ShowView from "@/components/views/resuman/ShowView";
import { deleteUserAction } from "@/lib/actions";
import { requirePageRole } from "@/lib/guard";
import { userById } from "@/lib/queries";

export default async function ResumanShowPage({
  params,
  searchParams,
}: {
  params: Promise<{ resuman: string }>;
  searchParams: Promise<{ success?: string }>;
}) {
  await requirePageRole("walidata");
  const { resuman } = await params;
  const sp = await searchParams;
  const user = await userById(Number(resuman));
  if (!user) notFound();
  return (
    <AppLayout>
      <ShowView user={user} successMessage={sp.success ?? null} deleteAction={deleteUserAction} />
    </AppLayout>
  );
}
