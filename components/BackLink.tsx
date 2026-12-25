"use client";

import { useRouter } from "next/navigation";

/** Tombol kembali (padanan url()->previous() / history.go(-1)). */
export default function BackLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <a
      href="#"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        if (window.history.length > 1) router.back();
      }}
    >
      {children}
    </a>
  );
}
