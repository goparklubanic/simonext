"use client";

import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

/** Form login inline navbar (padanan form POST /login di navbar-min.blade.php). */
export default function LoginForm() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      const next = searchParams.get("next");
      router.refresh();
      if (next && next !== pathname) router.push(next);
      else if (pathname === "/" || pathname === "/login") router.push("/renstra/jelajah");
    } else {
      setError("Email atau password salah.");
    }
  }

  return (
    <form className="d-flex" onSubmit={onSubmit}>
      <input className="form-control form-control-sm me-2" type="email" name="email" placeholder="Email" aria-label="Email" required />
      <input className="form-control form-control-sm me-2" type="password" name="password" placeholder="Password" aria-label="Password" required />
      <button className="btn btn-sm btn-primary btn-outline-white" type="submit" disabled={busy}>
        Login
      </button>
      {error && (
        <span className="text-danger small align-self-center ms-1" role="alert">
          {error}
        </span>
      )}
    </form>
  );
}
