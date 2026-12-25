import type { ReactNode } from "react";
import Footer from "./Footer";
import NavbarMin from "./NavbarMin";
import { getCurrentUser } from "@/lib/auth";

interface LandingLayoutProps {
  children: ReactNode;
  userName?: string | null;
}

/** Port of layouts/app1.blade.php (no sidebar; used by the dashboard page). Pengguna diambil dari sesi. */
export default async function LandingLayout({ children }: LandingLayoutProps) {
  const user = await getCurrentUser().catch(() => null);
  return (
    <>
      <NavbarMin userName={user?.name ?? null} />
      <div className="container-fluid">{children}</div>
      <div style={{ height: 80, backgroundColor: "#d6d6d6" }}>&nbsp;</div>
      <Footer />
    </>
  );
}
