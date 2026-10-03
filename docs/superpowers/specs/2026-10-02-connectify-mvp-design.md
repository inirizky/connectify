# Connectify — WiFi Portal & Session Monitoring MVP — Design

Tanggal: 2026-10-02 · Status: disetujui (plan mode)

## Konteks

Portal WiFi kampus + dashboard monitoring session user, MVP web murni tanpa integrasi jaringan. **Session = login session Better Auth** (bukan session WiFi simulasi). Stack: Next.js App Router + TypeScript, shadcn/ui, TanStack Query v5, TanStack Table v8, Zustand, axios, nextjs-toploader, Better Auth, Prisma + PostgreSQL hosted (Neon/Supabase, `DATABASE_URL` di `.env`).

## Keputusan produk

- Monitoring dibaca langsung dari tabel `session` Better Auth (tanpa audit log terpisah); status aktif = `expiresAt > now`; polling 5 detik.
- RBAC: **admin** — monitoring semua session, force-logout, manage user, settings; **mahasiswa/dosen/tamu** — portal, session sendiri, profil.
- Login: NIM (mahasiswa) / NIP (dosen) / kode tamu / username admin + password, via plugin `username`. Tanpa registrasi mandiri (endpoint sign-up diblokir); user dibuat admin.
- Tamu: akun dibuat admin, **dibatasi session paralel** (default 3, bisa login banyak device sampai limit).
- Durasi session (default 168 jam) & limit tamu diatur admin di `/dashboard/settings`, berlaku untuk session baru tanpa restart.
- Halaman: landing portal publik → login → dashboard per role. UI Bahasa Indonesia.

## Arsitek

- Client-heavy: komponen client + TanStack Query + axios (`lib/api.ts`) → API routes. Server components untuk guard/layout.
- `lib/auth.ts`: Better Auth + Prisma adapter + plugin `username`; `databaseHooks.session.create.before` mengatur `expiresAt` dari settings dan memblokir tamu melebihi limit (via `lib/session-policy.ts`: `computeExpiresAt`, `canStartSession`).
- `middleware.ts`: cek session cookie (`getSessionCookie`) untuk `/dashboard/*` (redirect `/login?next=`); cek role server-side di layout/halaman admin.
- Settings: tabel singleton `Setting { id=1, sessionDurationHours, guestMaxSessions }`.
- Operasi admin (force-logout, buat user, reset password) memakai **API Better Auth (admin plugin)** — keputusan user; implementasi hybrid Prisma-direct adalah pendahuluan yang diganti setelah verifikasi docs.
- Force-logout = cabut session (`revokeSession`/`revokeUserSessions`); reset password menarik semua session user.
- State: Zustand hanya untuk UI (sidebar); data server di TanStack Query.
- Bahasa: Indonesia. Font: Bricolage Grotesque (display), Instrument Sans (body), IBM Plex Mono (data). Aksen brand teal.

## Route

```
/                       landing portal (publik)
/login                   NIM/NIP/kode + password
/api/auth/[...all]       Better Auth handler
/dashboard               beranda ringkas (semua role)
/dashboard/sessions      tabel session (admin: semua; lain: milik sendiri)
/dashboard/users         admin: list, create, edit role, reset password
/dashboard/settings      admin: durasi session, limit tamu
/dashboard/profile       profil (semua role)
/api/sessions            GET list · POST revoke
/api/users               GET/POST (admin) · /api/users/[id] PATCH role, POST reset-password (admin)
/api/settings            GET · PATCH (admin)
```

## Seed

`prisma/seed.ts`: admin, 2 mahasiswa, 1 dosen, 2 tamu — password default `Password123!` (override `SEED_PASSWORD`), di-hash `better-auth/crypto`.

## Verifikasi

1. `npx tsc --noEmit` + `npm run build` bersih.
2. Migrate + seed ke DATABASE_URL hosted.
3. E2E manual: login admin → lihat session aktif user lain (login di browser/incognito lain) → force logout mematikan session itu → non-admin hanya lihat session sendiri dan ditolak di route admin → login tamu ke-4 ditolak → ubah durasi di settings berlaku ke session baru.
4. Landing & login responsive.
