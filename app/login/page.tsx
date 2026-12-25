import LandingLayout from "@/components/layout/LandingLayout";
import DashboardView from "@/components/views/misc/DashboardView";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Route "/login" — LoginController::showLoginForm() renders view('dashboard'),
 * so there is no separate login Blade. The login UI is the inline navbar form.
 */
export default async function LoginPage() {
  const user = await getCurrentUser().catch(() => null);
  return (
    <LandingLayout>
      <DashboardView isAuthenticated={Boolean(user)} />
    </LandingLayout>
  );
}
