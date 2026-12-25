import ListKerjaView from "@/components/views/rensi/ListKerjaView";
import { requirePageUser } from "@/lib/guard";
import { allIndicators } from "@/lib/queries";
import "@/app/ukin.css";

/** Route "/rensi/list-kerja" — standalone list-kerja.blade.php (loads ukin.css). */
export default async function ListKerjaPage() {
  await requirePageUser();
  const rows = await allIndicators();
  return <ListKerjaView rows={rows} />;
}
