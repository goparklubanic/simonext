import type { Metadata } from "next";
import Script from "next/script";
import "./panjaang.css";

export const metadata: Metadata = {
  title: "Simonev",
  description: "Pantauan Kinerja dan Anggaran — Dindikpora Kabupaten Banjarnegara",
  icons: {
    shortcut: "/imgs/logo-01.png",
    icon: "/imgs/logo-01.png",
  },
};

// Root layout — port of the shared <head> in layouts/app.blade.php,
// layouts/app1.blade.php, and layouts/wd-app.blade.php.
// Panjaang.css is imported above; Bootstrap CSS/Icons stay on the CDN
// exactly as in the Blade layouts.
export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        <link rel="shortcut icon" href="/imgs/logo-01.png" type="image/x-icon" />
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"
          rel="stylesheet"
          integrity="sha384-T3c6CoIi6uLrA9TneNEoa7RxnatzjcDSCmG1MXxSR1GAsXEV/Dwwykc2MPK8M2HN"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/font/bootstrap-icons.min.css"
          integrity="sha384-CK2SzKma4jA5H/MXDUU7i1TqZlCFaD4T01vtyDFvPlD97JQyS+IsSh1nI2EFbpyk"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {children}
        <Script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"
          integrity="sha384-C6RzsynM9kWDrMNeT87bh95OGNyZPhcTNXj1NW7RuBCsyN/o0jlpcV8Qyq46cDfL"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
