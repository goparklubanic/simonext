"use client";

/**
 * Tombol "Menu" navbar — padanan inline script layouts/app.blade.php:
 * toggle tampilan #app-sidebar.
 */
export default function MenuButton() {
  return (
    <a
      className="nav-link nav-white"
      id="menu-btn"
      href="#"
      onClick={(e) => {
        e.preventDefault();
        const sidebar = document.getElementById("app-sidebar");
        if (!sidebar) return;
        sidebar.style.display = sidebar.style.display === "block" ? "none" : "block";
      }}
    >
      Menu
    </a>
  );
}
