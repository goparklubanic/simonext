import Link from "next/link";
import LoginForm from "./LoginForm";
import LogoutButton from "./LogoutButton";

interface NavbarProps {
  userName?: string | null;
}

/**
 * Port of layouts/navbar.blade.php (the full navbar variant; no current
 * layout includes it, kept for parity with the Blade source).
 */
export default function Navbar({ userName = null }: NavbarProps) {
  const tahun = new Date().getFullYear();
  return (
    <nav className="navbar navbar-expand-lg" style={{ backgroundColor: "#120079" }} data-bs-theme="dark">
      <div className="container-fluid">
        <Link className="navbar-brand" href="/">
          Simonev
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link nav-white" href="/renstra/jelajah">
                Renstra
              </Link>
            </li>
            <li className="nav-item dropdown">
              <a
                className="nav-link nav-white dropdown-toggle"
                href="#"
                id="navbarDropdown"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Rekap
              </a>
              <ul className="dropdown-menu" aria-labelledby="navbarDropdown">
                <li>
                  <a target="_blank" className="dropdown-item nav-white" href={`/renstra/all-sk/${tahun}`}>
                    Sub Kegiatan {tahun}
                  </a>
                </li>
                <li>
                  <a target="_blank" className="dropdown-item nav-white" href={`/renstra/all-kg/${tahun}`}>
                    Kegiatan {tahun}
                  </a>
                </li>
                <li>
                  <a target="_blank" className="dropdown-item nav-white" href={`/renstra/all-pg/${tahun}`}>
                    Program {tahun}
                  </a>
                </li>
                <li>
                  <a target="_blank" className="dropdown-item nav-white" href={`/renstra/all-ss/${tahun}`}>
                    Sasaran {tahun}
                  </a>
                </li>
              </ul>
            </li>
          </ul>
          {userName ? (
            <>
              <span className="text-white me-2">{userName}</span>
              <LogoutButton />
            </>
          ) : (
            <LoginForm />
          )}
        </div>
      </div>
    </nav>
  );
}
