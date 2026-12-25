import WdLayout from "@/components/layout/WdLayout";
import WdDashboardView from "@/components/views/walidata/WdDashboardView";
import { requirePageRole } from "@/lib/guard";

export default async function AdminDashboardPage() {
  await requirePageRole("walidata");
  return (
    <WdLayout isWalidata>
      <WdDashboardView />
    </WdLayout>
  );
}
