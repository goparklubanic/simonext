import AppLayout from "@/components/layout/AppLayout";
import CreateView from "@/components/views/resuman/CreateView";
import { createUserAction } from "@/lib/actions";
import { USER_ROLES } from "@/lib/auth";
import { requirePageRole } from "@/lib/guard";
import type { UserRow } from "@/lib/types";

export default async function ResumanCreatePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; name?: string; email?: string; role?: string }>;
}) {
  await requirePageRole("walidata");
  const sp = await searchParams;
  const user: UserRow | undefined = sp.name || sp.email || sp.role
    ? { id: "", name: sp.name ?? "", email: sp.email ?? "", role: sp.role ?? "" }
    : undefined;
  return (
    <AppLayout>
      <CreateView roles={[...USER_ROLES]} errors={sp.error ? { _global: sp.error } : {}} user={user} action={createUserAction} />
    </AppLayout>
  );
}
