# Doctor Hub

Doctor Hub is a secure healthcare consultation and patient history platform built with:

- Next.js App Router
- Supabase Auth, PostgreSQL, Storage, and RLS
- Tailwind CSS
- TypeScript
- Vercel deployment

## What is included

- Role-based dashboards for patients, doctors, assistants, admins, and super admins
- Supabase auth flows for register and login
- Middleware-based route protection
- Server actions for core write workflows
- API routes for the required REST entry points
- PostgreSQL schema, RLS policies, triggers, and private storage buckets

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env.local` and fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_JWT_SECRET=
```

3. Apply the Supabase migration in `supabase/migrations/0001_doctor_hub_schema.sql`.

4. Start the app:

```bash
npm run dev
```

## Deploying to Vercel

- Push the repository to GitHub
- Import the project into Vercel
- Add the Supabase environment variables in the Vercel project settings
- Run the Supabase migration against your production database

## Security notes

- The service role key is only used in server-only code
- All clinical tables have row level security enabled
- Prescription and medical history tables are append-only
- Storage buckets are private

## Suggested next steps

- Connect the role approval flow to an admin review screen
- Add richer patient profile forms
- Add signed upload URLs for large file uploads
- Wire realtime updates for the assistant queue
