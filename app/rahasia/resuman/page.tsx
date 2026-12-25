import AppLayout from "@/components/layout/AppLayout";
import IndexView from "@/components/views/resuman/IndexView";
import { deleteUserAction } from "@/lib/actions";
import { USER_ROLES } from "@/lib/auth";
import { requirePageRole } from "@/lib/guard";
import { usersList } from "@/lib/queries";

/** Route "/rahasia/resuman" — ResumanController resource, index action. */
export default async function ResumanIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; page?: string; success?: string; error?: string }>;
}) {
  await requirePageRole("walidata");
  const sp = await searchParams;
  const { rows, total, page, perPage } = await usersList({
    q: sp.q || undefined,
    role: sp.role || undefined,
    page: Number(sp.page) || 1,
  });
  return (
    <AppLayout>
      <IndexView
        users={rows}
        roles={[...USER_ROLES]}
        query={sp.q ?? ""}
        role={sp.role ?? ""}
        successMessage={sp.success ?? null}
        errorMessage={sp.error ?? null}
        currentPage={page}
        totalPages={Math.max(1, Math.ceil(total / perPage))}
        deleteAction={deleteUserAction}
      />
    </AppLayout>
  );
}
