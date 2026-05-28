# Softplix CRM

Internal sales CRM for selling to coaching teachers. Same data-handling pattern as the Jyothi build: Next.js (App Router) + Tailwind + Supabase/Postgres + Prisma, custom JWT auth, UUIDs and slugs, ownership checks on every API, Zod validation, JavaScript (no TypeScript).

The lead is the teacher/coaching institute. Leads come in via Meta/Google webhooks, CSV import, or manual entry, move through a B2B funnel, and on win you record a Deal (plan + price + billing cycle).

## Stack

- Next.js 14 (App Router) + JavaScript
- Tailwind CSS + react-icons
- PostgreSQL via Prisma (works with Supabase)
- Custom JWT auth (jose) in an httpOnly cookie, enforced in middleware
- bcryptjs for password hashing, Zod for validation, papaparse for CSV
- Supabase Storage for document uploads, web-push for browser notifications

## Setup

1. Install dependencies:

   ```
   npm install
   ```

   This runs `prisma generate`. The Prisma engine downloads from binaries.prisma.sh on first generate. If you are behind a restricted network, allow that host (the deliverable was build-verified in a sandbox that blocks it, so the client was stubbed for the compile check only).

2. Copy `.env.example` to `.env` and fill in. Minimum to run: DATABASE_URL and JWT_SECRET. Document uploads need the SUPABASE_* keys; browser notifications need the VAPID keys (generate with `npx web-push generate-vapid-keys`). The app runs fine without those two groups - the related features just stay inactive until configured.

3. Create the schema and seed:

   ```
   npx prisma migrate dev --name init
   npm run seed
   ```

   Seed creates one admin, one manager (manager@softplix.in), two reps (rep1@/rep2@softplix.in), four starter message templates, three sample plans, and default settings. All seeded users share the password ChangeMe123! - change them before real use.

4. Run:

   ```
   npm run dev
   ```

   Open http://localhost:3000 and sign in. `/` redirects to `/admin/dashboard`.

## Roles

Three tiers, enforced server-side on every route, not just hidden in the UI.

- admin: full access - all leads, reports, plus Team (users), Templates, Attendance, Settings, and plan catalog. Can delete leads.
- manager: sees all leads and reports, manages Templates, sees team Attendance. Cannot manage users, plans, or settings.
- rep: scoped to their own assigned leads, demos, and tasks. No reports, users, templates management, attendance overview, or settings.

## Modules

- Dashboard: totals, open pipeline, onboarded, new this week, active revenue, conversion, pipeline by stage, upcoming demos, open tasks.
- Leads: list with search, clickable stage filter pills with live counts, source and student-bucket filters, sortable columns (teacher, students, updated), add lead with up to three phone numbers, CSV import, detail view.
- Lead detail: stage control, click-to-call and WhatsApp, primary/secondary/alternate phones, template-driven WhatsApp/email/call outreach, document uploads (proposal/agreement/invoice/other), activity timeline with notes, demos, tasks, convert-to-deal.
- Templates (manager+): reusable WhatsApp, email, and call scripts with placeholders ({{teacherName}}, {{coachingName}}, {{city}}, {{numStudents}}, {{repName}}, {{company}}). Reps pick them from a lead; placeholders fill from the lead and the message opens in WhatsApp or the mail client.
- Documents: per-lead file uploads stored in Supabase Storage, with signed-URL download and delete.
- Demos: schedule and update status (scheduled / done / no-show / cancelled).
- Tasks: create, due dates, mark done.
- Deals: recorded on win with plan, amount, billing cycle, start date; active revenue total.
- Reports: funnel by stage, leads by source, rep performance with revenue.
- Attendance (manager+): team check-in/out history with durations. Every user gets a Check in / Check out control in the sidebar.
- Notifications: in-app records plus optional browser push. When a lead is assigned to a rep (manual, round-robin, or webhook), the rep gets a notification and, if subscribed, a push alert. PWA-installable via the manifest and service worker.
- Team (admin): add reps, managers, admins, activate/deactivate.
- Settings (admin): branding and plan catalog.

## Lead pipeline

new, contacted, interested, demo_scheduled, demo_done, negotiation, trial, onboarded (won), not_interested, dropped, lost.

## Lead capture endpoints

- `POST /api/webhooks/meta` - Meta Lead Ads (GET on the same path handles the verify handshake using META_WEBHOOK_SECRET).
- `POST /api/webhooks/google` - Google Ads Lead Form (checks `x-webhook-key` against GOOGLE_WEBHOOK_SECRET).
- `POST /api/leads/import` - CSV rows (headers: teacherName, coachingName, mobile, email, numStudents, city, area, address).

New leads from any source are auto-assigned to the rep with the fewest leads (round-robin). Reps see only their own leads; managers and admins see everything.

## Document uploads (Supabase Storage)

1. In your Supabase project, create a Storage bucket (default name `documents`, keep it private).
2. Set SUPABASE_URL, SUPABASE_SERVICE_KEY (service role key), and SUPABASE_BUCKET in `.env`.
3. Uploads accept files up to 15 MB. Downloads use short-lived signed URLs. If the keys are absent the upload endpoint returns a clear 503 and the rest of the app is unaffected.

## Browser push (web-push)

1. Generate keys: `npx web-push generate-vapid-keys`.
2. Set VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and VAPID_SUBJECT in `.env`.
3. Each user clicks "Enable alerts" in the sidebar to subscribe. Push requires HTTPS (works on localhost and any HTTPS deployment).

## Access model

JWT carries the full user (id, name, email, role). Middleware protects `/admin/*` and `/api/*` (except login and webhooks). Reps are scoped to their assigned leads on every read and write. Manager-only actions use a manager guard (admin or manager); admin-only actions (delete lead, manage users, plans, settings) use an admin guard.

## Notes

- No public website (internal CRM only).
- No inline code comments by design.
- To deploy on Vercel, set the env vars in the project settings and point DATABASE_URL at your Supabase pooled connection.
