# Migrant Helpdesk

Next.js (App Router) helpdesk for migrant workers in Taiwan: emergency hotlines, anonymous chat, health navigation, workplace safety, self-check, community, and home-country guides. Home has a separate **Staff** control that opens the back office (`/staff`): Super Admin, Administrators, and language-staff platforms (EN, zh-TW, ID, VI, TL, TH).

Stack: **Next.js 16**, **TypeScript**, **Tailwind CSS**, **Prisma** (PostgreSQL), **Zod**, **React Hook Form**, **lucide-react**. Installable as a **PWA** (`display: standalone`, service worker at `/sw.js`, manifest at `/manifest.webmanifest`).

## Environment variables

Copy `.env.example` to `.env` (never commit secrets):

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | For persist | Postgres connection string (local or Supabase) |
| `ADMIN_DEMO_PASSWORD` | No (default `helpdesk-admin`) | Password for seeded Super Admin and demo admin |

Without a reachable Postgres, APIs still run using the in-repo catalog / memory fallback so the UI can be previewed.

## Local setup

```bash
npm install
cp .env.example .env
# set DATABASE_URL
npx prisma migrate dev
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Staff back office: [http://localhost:3000/staff](http://localhost:3000/staff).

- **Super Admin:** `superadmin@example.com` / `helpdesk-admin` → admit queue at `/staff/super`, chat traces at `/staff/super/chats`
- **Admitted admin (demo):** `admin@example.com` / `helpdesk-admin` → `/admin/dashboard`
- **Language counselor (EN):** `counselor.en@example.com` / `helpdesk-admin` → inbox at `/staff/desk`
- New administrators and language staff register from `/staff`, then wait for Super Admin admission. They can update their profile at `/staff/profile`.

Visitor demo: Home icons pick a language first, then section options. **Anonymous Chat** is Medical / Legal / Counselor (admitted language staff only). **Emergency** is 1955 / 110 / 119 / 113. **Self-Check**, **Health**, **Safety**, **Community**, and **Home country** have their own options (not chat desks). Chat links only to `LANGUAGE_STAFF` with matching language, matching desk kind, and `ADMITTED` status. Use a second browser to reply as language staff. Super Admin traces chats at `/staff/super/chats`.

If Postgres is down:

```bash
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script
npx prisma generate
npm run dev
```

Apply SQL later with `npx prisma migrate deploy` then `npm run db:seed`.

```bash
npm run typecheck
```

## Deploy: Vercel + Supabase

1. Create a **Supabase** project → **Project Settings → Database**. Copy the URI (use the pooled connection on port `6543` with `?pgbouncer=true` for serverless, or the direct URI for migrations).
2. From your machine (direct URI): `npx prisma migrate deploy` and `npm run db:seed`.
3. On **Vercel**: import the GitHub repo, set **Root Directory** to the app root, add env vars:
   - `DATABASE_URL` = Supabase URI
   - `ADMIN_DEMO_PASSWORD` = a strong password
4. Deploy. `postinstall` runs `prisma generate`; `npm run build` generates the client then builds Next.js.
5. Open `/staff` on the production domain. Super Admin: `superadmin@example.com` plus `ADMIN_DEMO_PASSWORD`.

Anonymous `vercel deploy --temporary` previews work without login but expire (~60 minutes) and use catalog fallback unless `DATABASE_URL` is set.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | `prisma generate` + production build |
| `npm start` | Production server |
| `npm run db:seed` | Sample clinics, guides, users |
| `npm run typecheck` | `tsc --noEmit` |

## Layout

- `app/` pages and `app/api/` routes (Zod-validated)
- `app/visit/` language-first visitor gate, then available doctor/counselor options
- `app/staff/` back office (Super Admin, admin/language registration, profile, admit queue, chat traces)
- `app/admin/` clinic/guide tools (`middleware.ts` requires admitted `SUPER_ADMIN` or `ADMIN`)
- `components/` UI, i18n provider, admin CRUD
- `dictionaries/` en, zh-TW, id, vi, tl, th
- `lib/` Prisma, catalogs, admin/support data
- `prisma/` schema, migrations, seed
