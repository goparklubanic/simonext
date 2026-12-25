import type { ReactNode } from "react";
import Footer from "./Footer";
import NavbarMin from "./NavbarMin";
import WdSidebar from "./WdSidebar";
import { getCurrentUser } from "@/lib/auth";

interface WdLayoutProps {
  children: ReactNode;
  userName?: string | null;
  isWalidata?: boolean;
}

/** Port of layouts/wd-app.blade.php (Wali Data layout). Pengguna diambil dari sesi. */
export default async function WdLayout({ children }: WdLayoutProps) {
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
          <WdSidebar isWalidata={user?.name === "Walidata"} />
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
