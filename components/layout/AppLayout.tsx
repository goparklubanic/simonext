import type { ReactNode } from "react";
import Footer from "./Footer";
import NavbarMin from "./NavbarMin";
import Sidebar from "./Sidebar";
import { getCurrentUser } from "@/lib/auth";

interface AppLayoutProps {
  children: ReactNode;
  userName?: string | null;
  isWalidata?: boolean;
}

/** Port of layouts/app.blade.php (navbar-min + sidebar + footer). Pengguna diambil dari sesi. */
export default async function AppLayout({ children }: AppLayoutProps) {
  const user = await getCurrentUser().catch(() => null);
  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12 px-0">
          <NavbarMin userName={user?.name ?? null} />
        </div>
      </div>
      <div className="row" id="app-row">
        <div id="app-sidebar">
          <Sidebar isWalidata={user?.name === "Walidata"} />
        </div>
        <div id="app-content">{children}</div>
      </div>
      <div id="footer-spacer">&nbsp;</div>
      <div className="row">
        <div className="col-12">
          <Footer />
        </div>
      </div>
    </div>
  );
}
