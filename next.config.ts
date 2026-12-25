import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    authInterrupts: true,
  },
  // cacheComponents dimatikan: halaman memakai new Date().getFullYear()
  // seperti date('Y') di Blade, yang dilarang saat prerender oleh flag itu.
  // UI memakai Bootstrap 5 + panjaang.css (port dari Blade), bukan Tailwind.
};

export default nextConfig;
