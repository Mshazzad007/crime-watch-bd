<div align="center">
  <img src="frontend/public/logo-full.png" alt="Crime Watch BD — জনস্বার্থে তথ্য ও জবাবদিহি" width="220" />
</div>

# Crime Watch BD

**জনস্বার্থে তথ্য ও জবাবদিহি** — An independent public-interest incident reporting, verification, and civic transparency platform for Bangladesh.

> **Live Web App:** [https://crime-watch-bd.vercel.app](https://crime-watch-bd.vercel.app)  
> **Disclaimer:** Crime Watch BD is an independent civic transparency initiative and is **not** affiliated with any government agency. Submitted reports are allegations subject to human verification and are never published automatically.

---

## Overview

Crime Watch BD provides citizens in Bangladesh with a structured, privacy-conscious portal to submit public-interest incident reports, track moderation progress with an anonymous Tracking ID, review verified published decisions, and access essential national emergency helplines.

## Key Features

- **5-Step Citizen Reporting Wizard (`/submit`):** Cascading Bangladesh administrative locations (8 Divisions, 64 Districts, 495 Upazilas), flexible time precision, neutral reporting guidelines, and client-side EXIF/GPS metadata stripping on uploaded raster images before storage.
- **Anonymous Tracking & Published Decisions (`/reports`):** Public Tracking ID lookup via security-definer RPC (returning minimal status info without leaking unpublished details) alongside verified `Published` reports and safe attachments.
- **Division-Scoped RBAC Moderation (`/admin/login`, `/admin/dashboard`):** Supabase Auth-backed moderators restricted by PostgreSQL Row Level Security (`ALL` or specific division scope), 6-state workflow transitions, Proof Inspector, and mandatory victim-safe publication checklists.
- **Super Admin Governance & Audit Console (`/super-admin/login`, `/super-admin/dashboard`):** Root administration to provision division-scoped moderators, pause/resume or revoke accounts with immediate RLS enforcement, and inspect immutable `audit_logs`.
- **Emergency Helplines & Blood Finder (`/emergency`, `/blood-finder`):** Quick-dial access to national helplines (`999`, `109`, `1098`, `333`, `16430`) and integrated Blood Finder support.

## Tech Stack

- **Frontend:** React 19, Vite, React Router DOM, Lucide Icons, Glassmorphism CSS design system
- **Backend & Storage:** Supabase (PostgreSQL, Row Level Security, RPC functions, Auth, Private Storage bucket)
- **Deployment:** Vercel (`frontend/` root with SPA rewrites and SEO static assets)

## Project Structure

```text
crime-watch-bd/
├── frontend/                 # React 19 + Vite web application
│   ├── public/               # Brand PNGs, map backdrop SVG, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── app/              # Router & RouteSeoManager
│   │   ├── components/       # Layouts, header, footer, modals, config banner
│   │   ├── context/          # ModerationContext & Supabase session sync
│   │   ├── data/             # Bangladesh admin dataset, helplines, categories
│   │   ├── features/         # Report form wizard, Admin & Super Admin consoles
│   │   ├── pages/            # Public route pages
│   │   ├── services/         # Supabase client & typed RPC/storage wrappers
│   │   ├── styles/           # Global tokens, backdrop, responsive site styles
│   │   └── utils/            # Client-side EXIF stripper & route SEO helper
│   ├── .env.example          # Environment variable template (VITE_SUPABASE_*)
│   └── vercel.json           # Vercel SPA rewrite config
└── supabase/
    ├── schema.sql            # Tables, RLS policies, RPCs, and storage bucket setup
    └── README.md             # Supabase SQL & initial Super Admin bootstrap guide
```

## Local Setup

1. **Configure Supabase Backend:**
   - Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL Editor.
   - Follow [`supabase/README.md`](./supabase/README.md) to create your first `super_admin` user in `public.profiles`.
2. **Configure Frontend Environment:**
   ```bash
   cd frontend
   cp .env.example .env
   ```
   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `frontend/.env` (never commit `.env`).
3. **Install & Run Locally:**
   ```bash
   npm install
   npm run dev
   ```

## Security & Privacy

- **Strict Row Level Security (RLS):** Unverified, `In Review`, `Unpublished`, and `Refused` reports are never exposed via public table reads; public visitors only access `Published` reports, `publish_safe = true` attachments via short-lived signed URLs, and minimal Tracking ID statuses via RPC.
- **Client-Side EXIF Stripping:** Raster images (`JPEG`, `PNG`, `WebP`, `AVIF`, `BMP`) are re-encoded via offscreen `<canvas>` in the browser prior to upload to strip GPS and device EXIF metadata.
- **Zero Committed Secrets:** `frontend/.env`, `.env.*`, `.vercel/`, `node_modules/`, and `dist/` are excluded via `.gitignore`.
