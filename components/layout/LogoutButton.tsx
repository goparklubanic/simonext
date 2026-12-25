"use client";

import { useRouter } from "next/navigation";

/** Tombol logout navbar (padanan GET /logout Laravel). */
export default function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn btn-sm btn-primary btn-outline-white"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
        router.refresh();
        router.push("/");
      }}
    >
      Logout
    </button>
  );
}
