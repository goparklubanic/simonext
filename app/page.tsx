import LandingLayout from "@/components/layout/LandingLayout";
import DashboardView from "@/components/views/misc/DashboardView";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Route "/" — Laravel returns view('dashboard') with layouts/app1. */
export default async function HomePage() {
  const user = await getCurrentUser().catch(() => null);
  return (
    <LandingLayout>
      <DashboardView isAuthenticated={Boolean(user)} />
    </LandingLayout>
  );
}
