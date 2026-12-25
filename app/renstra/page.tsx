import AppLayout from "@/components/layout/AppLayout";
import { requirePageUser } from "@/lib/guard";

export const dynamic = "force-dynamic";

/** Route "/renstra" — renstra/index.blade.php is an empty file, so this is intentionally blank. */
export default async function RenstraIndexPage() {
  await requirePageUser();
  return <AppLayout>{null}</AppLayout>;
}
