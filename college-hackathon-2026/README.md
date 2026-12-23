# College Hackathon 2026

Full-stack starter for Yashwantrao Mohite College of Arts, Science and Commerce. Built with Next.js App Router, TypeScript, Tailwind CSS v4 and Supabase.

## Included
- Futuristic responsive event landing page
- Participant/team registration form
- Server-side validation and Supabase insert API
- Supabase email/password admin login
- Admin dashboard with registration metrics and CSV export
- PostgreSQL schema and Row Level Security policies

## Requirements
- Node.js 20.9+ (recommended current LTS)
- Supabase project

## Setup

```bash
npm install
cp .env.example .env.local
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

Create a Supabase project. In **Project Settings → API**, copy the Project URL and publishable/anon key into `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Open Supabase **SQL Editor**, paste and run `supabase/schema.sql`.

Create an admin account in Supabase **Authentication → Users** (invite or add a user with email/password). Then add that user's UUID to the admin allowlist using the SQL editor:

```sql
insert into public.admin_users(user_id)
values ('PASTE-AUTH-USER-UUID-HERE');
```

Run locally:

```bash
npm run dev
```

Open http://localhost:3000. Registration is at `/register`; admin login is at `/admin/login`.

## Important production checklist
- Confirm event date, duration, team size rules, themes, prizes, venue and registration deadline with the college before publishing. The landing page intentionally labels unconfirmed details.
- Add CAPTCHA / rate limiting to the public registration endpoint before public launch.
- Verify email addresses and phone numbers, and add duplicate/team-member validation appropriate to event rules.
- Configure Supabase Auth redirect URLs and a strong password policy.
- Use a server-side admin authorization check for every future admin API/action. The dashboard currently checks the authenticated user's admin allowlist before querying; RLS is the actual data boundary.
- Never expose a Supabase `service_role` key in browser code or `NEXT_PUBLIC_` variables.
- Add privacy notice, data retention policy and consent wording approved by the college.
- Test RLS policies using anon and authenticated test accounts before collecting real student data.

## Current scope / next development steps
The starter implements public registration, basic admin login, read-only registration dashboard and CSV export. Project submission editing, status management UI, judge assignment, scoring UI, certificate generation, QR attendance and email notifications are not implemented yet; the schema includes a starting evaluations table for the next phase.
