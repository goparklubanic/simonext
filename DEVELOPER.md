# PapoRafe — Dokumen Teknis untuk Developer

Aplikasi **Simonev** (Pantauan Kinerja dan Anggaran, Dindikpora Kabupaten Banjarnegara):
UI + backend hasil porting aplikasi Laravel `laravel/papora` ke Next.js.
Dokumen ini pegangan developer berikutnya: cara menjalankan, peta kode,
kontrak API/database, dan hal-hal yang perlu diketahui sebelum mengubah kode.

---

## 1. Stack

| Komponen | Versi / catatan |
|---|---|
| Next.js (App Router) | 16.5.3 — **perhatikan**: middleware diganti `proxy.ts`, `params`/`searchParams` berupa `Promise`, `forbidden()` butuh `experimental.authInterrupts` (sudah aktif di `next.config.ts`) |
| React | 19.3.1 |
| Bahasa | TypeScript |
| Database | Neon Postgres (Lakebase) via driver HTTP `@neondatabase/serverless` |
| Auth | Sesi cookie HMAC + bcryptjs (hash kompatibel Laravel) |
| Tampilan | Bootstrap 5.3.2 + Bootstrap Icons lewat **CDN** di `app/layout.tsx` (persis Blade), plus `app/panjaang.css` (port `public/css/panjaang.css`) dan `app/ukin.css`. Paket npm `bootstrap`/`bootstrap-icons` terpasang tetapi **tidak dipakai** layout — jangan tambahkan import CSS-nya tanpa melepas CDN |
| Tailwind | Terpasang dari scaffold, **tidak dipakai** (tidak ada `@import "tailwindcss"`) |

Referensi perilaku asli selalu ada di folder `laravel/papora`
(Blade di `resources/views`, controller di `app/Http/Controllers`,
JS lama di `public/js`). Folder itu **gitignored** dan hanya untuk referensi —
jangan jadikan runtime.

## 2. Menjalankan

```bash
npm install
npm run dev        # pengembangan, http://localhost:3000
npm run build      # verifikasi produksi (wajib lulus sebelum selesai)
npm run start      # menjalankan hasil build
npm run lint       # ESLint
```

### Variabel lingkungan (`.env.local`, jangan commit)

`.env*` dan `/docs` sudah masuk `.gitignore`. File `.env.local` yang dibutuhkan:

| Variabel | Isi |
|---|---|
| `DATABASE_URL` | Connection string Neon **pooled** (host mengandung `-pooler`). Sumber awal: `docs/dbconnection.txt` |
| `DATABASE_URL_UNPOOLED` | Sama tanpa `-pooler`; dipakai skrip migrasi/opasional (`lib/db.ts` saat ini membaca `DATABASE_URL`) |
| `AUTH_SECRET` | Token rahasia penanda tangan cookie sesi (hex 32 byte). **Ganti bila bocor** — semua sesi lama otomatis tidak valid |

## 3. Struktur folder

```
app/
  layout.tsx              Root layout: <head> CDN Bootstrap + panjaang.css, Script bundle
  page.tsx, login/        Beranda & /login (keduanya menampilkan DashboardView, seperti Laravel)
  welcome/                Halaman welcome bawaan Laravel (tidak ter-routing di Laravel)
  renstra/  rensi/  edit/ Halaman pengguna (AppLayout + sidebar)
  admin/                  Area Wali Data (WdLayout + wd-sidebar)
  rahasia/resuman/        Manajemen user (route Laravel /rahasia/resuman)
  rahasia/stamplat/       Jendela terminal (UI saja, lihat §10)
  idgenerator/            Generator ID (UI saja, lihat §10)
  api/auth/               login | logout | me
  api/v0/...              Route Handler padanan API Laravel (lihat §7)
  forbidden.tsx           Halaman 403 (padanan abort(403) Laravel)
  panjaang.css, ukin.css  CSS porting Blade
proxy.ts                  Penjaga login tingkat-awal (pengganti middleware Next 16)
components/
  layout/                 AppLayout, WdLayout, LandingLayout, NavbarMin, Navbar, Sidebar,
                          WdSidebar, Footer, LoginForm & LogoutButton (klien), MenuButton
  views/<grup>/           Satu file view per halaman Blade (markup & id/class Blade dipertahankan)
  BackLink.tsx            Tombol "Kembali" (router.back)
lib/
  db.ts                   Klien Neon + helper query() dengan retry 3x
  auth.ts                 Sesi HMAC, verifikasi password, getCurrentUser, requireUser/requireRole
  auth-cookie-name.ts     Konstanta nama cookie (terpisah agar aman diimpor proxy.ts)
  guard.ts                requirePageUser / requirePageRole untuk Server Component
  queries.ts              Semua query BACA (server-only) — padanan fungsi baca controller Laravel
  mutations.ts            Semua query TULIS (server-only) + validasi
  actions.ts              Server Actions khusus Manajemen User ("use server")
  api.ts                  Wrapper Route Handler: HttpError -> JSON {message, errors}
  http-error.ts           Kelas HttpError(status, message, errors)
  evalIk.ts               topicFromMasterIk() — padanan eval_ik() PHP
  types.ts                Bentuk baris DeskripsiRow / IndikatorRow / UserRow
public/imgs/              Logo (salinan dari Laravel public/imgs)
```

Pola nama view mengikuti Blade: `components/views/renstra/DetailView.tsx`
← `resources/views/renstra/detail.blade.php`. Halaman di `app/.../page.tsx`
hanya bertugas mengambil data + membungkus layout, view yang menggambar UI.

## 4. Pola aliran data (3 pola, jangan dicampur)

1. **Server fetch** (halaman baca): `page.tsx` (async Server Component) memanggil
   `lib/queries.ts`, hasilnya diteruskan sebagai props ke view.
   Contoh: Jelajah, Detail, Rensi, Rekap, List Kerja, halaman admin.
2. **Route Handler + fetch klien**: interaksi yang di Blade memakai AJAX
   (submit form, pencarian, modal CRUD) memanggil `/api/v0/...` dari komponen
   `"use client"` dengan `fetch`, lalu `router.refresh()`.
   Contoh: form edit, Input Kinerja, Nilai Kinerja, modal walidata, finder.
3. **Server Actions**: khusus Manajemen User (`lib/actions.ts`) karena formnya
   form POST biasa di Blade. Hasil sukses/gagal diteruskan lewat query
   `?success=` / `?error=` dan dibaca halaman.

Aturan: `lib/db.ts`, `lib/queries.ts`, `lib/mutations.ts`, `lib/auth.ts`
**server-only** — jangan import dari komponen klien (kecuali
`lib/auth-cookie-name.ts` dan `lib/evalIk.ts` yang aman).

## 5. Autentikasi & otorisasi

- Login: form inline di navbar (`LoginForm`, klien) → `POST /api/auth/login`
  → verifikasi bcrypt terhadap tabel `users` → cookie `simonev_session`
  (httpOnly, SameSite=Lax, 30 hari). Password tersimpan sebagai hash Laravel
  `$2y$...`; `verifyPassword` menormalisasinya ke `$2b$` agar terbaca bcryptjs.
  Password baru di-hash bcryptjs (10 round) — tetap bisa dibaca Laravel.
- Sesi diverifikasi ulang tiap akses: token HMAC dicek tandatangannya, lalu
  baris `users` dimuat ulang dari DB (`getCurrentUser`) — user terhapus atau
  berganti role langsung berpengaruh.
- Penjagaan dua lapis:
  1. `proxy.ts` — optimistic check keberadaan cookie saja (matcher:
     `/renstra/*`, `/rensi/*`, `/edit/*`, `/admin/*`, `/rahasia/*`, `/api/v0/*`).
     Tanpa cookie: halaman → redirect `/login?next=...`, API → 401 JSON.
  2. Guard server — `requirePageUser()` / `requirePageRole()` di halaman,
     `requireUser()` / `requireRole()` di Route Handler.
- Role (`users.role`): `kadin`, `kabid`, `kasi`, `staff`, `walidata`.

| Area | Siapa yang boleh | Padanan Laravel |
|---|---|---|
| `/`, `/login`, `/welcome`, `/idgenerator` | Publik | di luar grup `auth` |
| `/renstra/*`, `/rensi/*` (kecuali input TW) | Semua user login | grup `auth` |
| `/edit/*`, `/rensi/ukur-kinerja/{ik}/{tw}` | **staff saja** (role lain termasuk walidata → 403) | middleware `role:staff` |
| `/admin/*` | **walidata saja** | middleware `admin` |
| `/rahasia/resuman/*` | **walidata saja** (di Laravel rute ini publik — sengaja diperketat) | — |
| `/rahasia/stamplat` | Wajib login (di Laravel publik + throttle) | — |
| `/api/v0/*` | Login; mutasi tertentu staff/walidata (lihat §7) | grup `auth` |

Sidebar hanya menampilkan menu admin bila `users.name === "Walidata"`
(persis Blade, bukan berdasarkan role).

## 6. Peta route halaman

| URL | Halaman Laravel | Layout |
|---|---|---|
| `/` | `dashboard.blade.php` | Landing (tanpa sidebar) |
| `/login` | `LoginController::showLoginForm` → `dashboard` (tidak ada halaman login terpisah) | Landing |
| `/renstra/jelajah` | `renstra/jelajah` | App |
| `/renstra/detail/{master_id}` | `renstra/detail` | App |
| `/renstra/view/{master_ik}` | `renstra/indi_view` | App |
| `/renstra/print/{master_ik}` | `renstra/indi_print` (standalone, untuk cetak) | — |
| `/renstra/all-sk|all-kg|all-pg|all-ss/{tahun}` | `renstra/all*` (standalone) | — |
| `/renstra` | `renstra/index` (file Blade kosong) → halaman kosong | App |
| `/rensi` | `rensi/index` (Rencana Aksi) | App |
| `/rensi/sk-list` | `rensi/sklist` | App |
| `/rensi/ukur-kinerja/{master_ik}` | `rensi/ukur-kinerja` | App |
| `/rensi/ukur-kinerja/{master_ik}/{tw}` | `rensi/input-kinerja` | App |
| `/rensi/iku/{master_ik}` | `rensi/iku` | App |
| `/rensi/nilai-kinerja` | `rensi/nilai-kinerja` | App |
| `/rensi/list-kerja` | `rensi/list-kerja` (standalone) | — |
| `/edit/deskripsi/{master_id}` | `renstra/desc_edit` | App |
| `/edit/indikator/{master_ik}` | `renstra/indi_edit` | App |
| `/edit/analisa/{master_ik}` | `renstra/anal_edit` | App |
| `/admin` | `walidata/dashboard` | Wd |
| `/admin/desc` | `walidata/deskripsi` | Wd |
| `/admin/indikator` | `walidata/indikator` | Wd |
| `/admin/tgkinerja` | `walidata/form-indikator` | Wd |
| `/admin/tganggaran` | `walidata/form-anggaran` | Wd |
| `/admin/desc/form-sk` | `walidata/form-sk` | Wd |
| `/rahasia/resuman[/create|/{id}|/{id}/edit]` | `resuman/*` (resource) | App |
| `/rahasia/stamplat` | `stamplat` | — |
| `/idgenerator` | `generator_id` | — |
| `/welcome` | `welcome` bawaan Laravel | — |

## 7. Peta API (`/api/v0/...`)

Semua Route Handler membungkus error sebagai JSON
`{message, errors?}` dengan status sesuai Laravel (401/403/404/422).
Handler ada di `app/api/v0/**/route.ts`, logika di `lib/queries.ts`/`lib/mutations.ts`.

| Endpoint | Method | Role | Padanan Laravel |
|---|---|---|---|
| `/api/auth/login` · `/logout` · `/me` | POST · POST · GET | publik/login | `LoginController` |
| `/set/description` | POST | staff | `DescController::setdesctiption` |
| `/set/indikator` | POST | staff | `DescController::setindikator` (field `vat*`/`cat*` → anggaran) |
| `/setanalisa/{master_ik}` | PATCH | staff | `DescController::setAnalisa` |
| `/ukin/get-indi` `{data}` | POST | login | `IndicatorsController::getIndi` (LIKE awalan, maks 20) |
| `/ukin/indidata/{master_ik}` | GET | login | `IndicatorsController::getindiData` |
| `/ukin/benchmark` | POST | staff | `CcdBenchmarkController::save` (upsert per IK+tahun+triwulan) |
| `/ukin/nilai-kinerja?kategori&tahun&triwulan` | GET | login | `CcdBenchmarkController::nilaiKinerja` (+ peta `pjk`) |
| `/admin/set-indikator` | PATCH | walidata | `IndicatorsController::indi_update` |
| `/admin/set-anggaran` | POST | walidata | **Baru** — endpoint ini tidak ada di Laravel (JS Blade menunjuk URL mati); upsert `ccd_budgets` |
| `/admin/desc` · `/admin/desc/{master_id}` | POST · PUT/DELETE | walidata | `DescController::store/save/destroy` |
| `/admin/indikator[/{master_ik}]` | POST · GET/PUT/DELETE | walidata | `IndicatorsController::store/detail/save/destroy` |
| `/desc/skbaru` | POST | walidata | `DescController::skbaru` (buat SK + indikator 01 + anggaran dalam satu panggilan) |
| `/desc/skmax/{master_id}` | GET | walidata | `DescController::skmax` |
| `/desc/list-kegiatan` | GET | walidata | `DescController::lstsk` |

Endpoint baca lain di Laravel (`getTujuan`, `detailcode`, `all-sk`, …)
**tidak dibuat sebagai HTTP handler** karena halamannya kini server-rendered
langsung dari `lib/queries.ts`. Endpoint `pcpy/*` (PythonClientController)
dan `stamplat/exec` belum diporting (§10).

## 8. Database (Neon Postgres)

Satu database yang sama dengan Laravel. Tabel utama:

| Tabel | Kunci | Isi |
|---|---|---|
| `users` | `id` | Pengguna aplikasi (36+ baris; role lihat §5) |
| `ccd_descs` | `master_id` (string `TJ-SS-PG-KG-SK`) | Tujuan→Sub Kegiatan, `deskripsi_1/2`, `tahun`, soft-delete |
| `ccd_indicators` | `master_ik` (`TJ-SS-PG-KG-SK-IK`) | Indikator + target `t1..t5`, triwulanan `tt*`/`ct*`, field IKU, soft-delete |
| `ccd_budgets` | `budget_hash` (uuid), unik per `master_ik` secara aplikasi | Anggaran `t1..t5`, `tt*`, `ct*` (saat dokumen ini ditulis **0 baris** — rekap SK yang INNER JOIN anggaran karenanya kosong, sama seperti Laravel) |
| `ccd_benchmarks` | `id` uuid | Hasil ukur kinerja per IK+tahun+triwulan: `targ/real/capn_kinerja`, keuangan, `masalah/solusi/analisa`, soft-delete |

Perubahan skema yang dilakukan saat porting (sudah diterapkan di Neon):

- `ccd_indicators`: tambah `masalah TEXT`, `solusi TEXT`, `analisa TEXT`
  (dibaca/ditulis `getAnalisa/setAnalisa` Laravel, tetapi kolomnya tidak ada di migrasi).
- Unique index `ccd_benchmarks_master_ik_tahun_triwulan_unique`
  pada `(master_ik, tahun, triwulan)` untuk upsert benchmark.

Konvensi kode yang harus dipahami sebelum menyentuh query:

- Segmen `"00"` di ujung = level itu belum terisi. Level diturunkan dari
  segmen pertama yang bukan `"00"` dari belakang: SK≠00 → Sub Kegiatan,
  KG≠00 → Kegiatan, PG≠00 → Program, SS≠00 → Sasaran, else Tujuan
  (`lib/evalIk.ts`, `topicFromMasterIk`). Kode sentinel
  `00-00-00-00-00-00` berarti "pilih indikator dulu" (IKU, analisa).
- Tahun anggaran dipetakan ke suffix kolom: 2026→`t1`, 2027→`t2`, …,
  2030→`t5` (`suffix = tahun - 2025`). Di luar 2026–2030 kolomnya tidak ada.
- Soft-delete: semua query baca wajib `deleted_at IS NULL` (kecuali `ccd_budgets`
  yang tidak punya kolom itu). Hapus deskripsi = soft-delete deskripsi +
  indikatornya + hard-delete anggaran-indikator terkait.
- Kolom `numeric` dari driver Neon kembali sebagai **string** (`"85.15"`),
  sama seperti PDO Laravel di Postgres. View menampilkan apa adanya;
  hitung ulang (total/capaian) memakai `Number(...)`.
- Tanggal user diformat di SQL: `to_char(created_at,'DD-MM-YYYY HH24:MI')`.

## 9. Konvensi pengembangan

- Pertahankan **id, class, dan teks Blade** pada view (mis. `id="sk-data"`,
  `id="alert-phd"`, kelas `desc-sasaran`) — sengaja dipelihara agar mudah
  dibandingkan dengan Blade aslinya.
- Halaman baca baru: ambil data di `page.tsx` via `lib/queries.ts`, teruskan
  sebagai props; jangan fetch dari view server.
- Mutasi baru: tulis di `lib/mutations.ts` (validasi di sana, lempar
  `HttpError(422, pesan, {field: [...]})`), bungkus dengan `apiHandler` +
  `requireRole(...)` di `route.ts`. Resuman adalah pengecualian (Server Actions).
- Angka input form dikirim sebagai string dari FormData; konversi ke
  `number|null` di mutations (`numOrNull`). Kosong → `null`.
- Setelah mutasi dari klien: panggil `router.refresh()`; dari Server Action:
  `revalidatePath` lalu `redirect` dengan `?success=`/`?error=`.

## 10. Belum dikerjakan / deviasi yang disadari

- **Stamplat** (`/rahasia/stamplat`): hanya kerangka jendela terminal.
  Eksekusi perintah xterm + `StamplatController::exec` belum diporting.
- **Generator ID** (`/idgenerator`): UI statis; logika pembuatan kode
  bertingkat dari `generator_id.blade.php` belum diporting.
- **`/welcome`**: salinan halaman bawaan Laravel, tampil apa adanya.
- **`components/layout/Navbar.tsx`** (navbar lengkap dengan dropdown Rekap):
  tidak dipakai layout mana pun di Laravel maupun di sini — dipertahankan
  untuk paritas, sudah memakai form login yang sama.
- **Endpoint `pcpy/*`** (PythonClientController: permisi/getcsrft/setornilai)
  belum diporting.
- **Form Anggaran** master IK kini bisa diketik (Blade: readonly berisi
  `IK-001` contoh) karena endpoint lamanya tidak ada.
- **Detail Renstra**: kolom tahun mengikuti `[tahun berjalan, +1]` ∩ 2026–2030
  pada header *dan* baris (Blade asli tidak konsisten di antara keduanya).
- **Resuman & stamplat diperketat** menjadi wajib login/role walidata
  (§5); di Laravel keduanya berada di luar grup `auth`.

## 11. Checklist verifikasi setelah mengubah kode

```bash
npm run build          # wajib lulus (termasuk type-check)
npm run lint
npm run dev            # smoke test manual dengan akun dari UserSeeder:
#  - walidata@dindik.bna  -> bisa /admin/* dan /rahasia/resuman
#  - staff@dindik.bna     -> bisa /edit/* dan input triwulan
#  - kadin@dindik.bna     -> ditolak 403 di kedua area di atas
```

Jangan mengetes mutasi destruktif (hapus deskripsi/indikator/user,
SK baru) terhadap data produksi tanpa data cadangan — tidak ada
mekanisme rollback di aplikasi.

## 12. Troubleshooting

- **Login/query sesekali gagal timeout** — endpoint Neon (HTTP driver)
  kadang lambat/cold-start dari jaringan ini. `lib/db.ts` sudah me-retry
  3×; bila masih gagal, muat ulang halaman (compute Neon bangun setelah
  query pertama yang berhasil).
- **`forbidden()` error saat build/runtime** — pastikan
  `experimental.authInterrupts: true` di `next.config.ts` dan ada
  `app/forbidden.tsx`.
- **Selalu terarah ke `/login` padahal sudah login** — cookie
  `simonev_session` tidak terkirim: pastikan `AUTH_SECRET` sama antar
  instance dan cookie tidak terhapus browser; sesi user yang baris
  `users`-nya dihapus memang ditolak.
- **Halaman 500 saat prerender** — pemakaian `cookies()`/DB di halaman
  statis harus `export const dynamic = "force-dynamic"`
  (contoh: `app/page.tsx`).
- **401 dari `/api/v0/*` padahal sudah login** — `proxy.ts` hanya mengecek
  keberadaan cookie; token tidak valid ditolak `requireUser()` di handler.
