import Link from "next/link";
import LoginForm from "./LoginForm";
import LogoutButton from "./LogoutButton";
import MenuButton from "./MenuButton";

interface NavbarMinProps {
  /** Authenticated user name; null (default) renders the inline login form. */
  userName?: string | null;
}

/** Port of layouts/navbar-min.blade.php (used by app, app1, and wd-app layouts). */
export default function NavbarMin({ userName = null }: NavbarMinProps) {
  return (
    <nav className="navbar navbar-expand-lg" style={{ backgroundColor: "#120079" }} data-bs-theme="dark">
      <div className="container-fluid">
        <Link className="navbar-brand" href="/">
          Simonev
        </Link>
        <button
          className="navbar-toggler"
          id="nav-toggler"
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
              <MenuButton />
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
