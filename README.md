# ChangeFlow

Design change management platform for UK construction projects running on NEC and JCT contracts.

## Tech Stack

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Database:** Supabase (Postgres + Auth + Realtime)
- **UI:** Tailwind CSS + shadcn/ui
- **Forms:** Zod + react-hook-form
- **Icons:** Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- A Supabase project (or use mock data mode for local development)

### 1. Install Dependencies

```bash
cd changeflow
npm install
```

### 2. Configure Environment

Copy the example env file:

```bash
cp .env.example .env.local
```

**For mock data mode (recommended for initial setup):**

Set `NEXT_PUBLIC_USE_MOCK_DATA=true` in `.env.local`. This lets you run the app with realistic sample data without needing a Supabase project.

**For Supabase mode:**

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key from Settings > API
3. Update `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_USE_MOCK_DATA=false
```

### 3. Run Database Migrations (Supabase mode only)

Apply the migration to your Supabase database:

```bash
# Using Supabase CLI
supabase db push

# Or manually run the SQL in Supabase Dashboard > SQL Editor
# File: supabase/migrations/00001_initial_schema.sql
```

### 4. Seed Data (Supabase mode only)

1. Create test users via Supabase Auth Dashboard
2. Update the UUIDs in `scripts/seed.sql`
3. Run the seed script in Supabase SQL Editor

### 5. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

In mock data mode, click "Sign in" on the login page to proceed directly to the dashboard.

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Auth routes (login)
│   ├── (app)/           # Protected app routes
│   │   ├── dashboard/   # Dashboard with stats
│   │   └── projects/    # Projects & design changes
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Redirects to /dashboard
├── components/
│   ├── domain/          # App-specific components
│   └── ui/              # shadcn/ui components
├── lib/
│   ├── supabase/        # Supabase clients (browser, server, middleware)
│   └── utils.ts         # Utility functions
├── server/
│   ├── data.ts          # Data access layer (mock/Supabase toggle)
│   └── mock-data.ts     # Mock data for development
└── types/
    └── database.ts      # TypeScript types + Zod schemas
```

## Key Pages

| Route | Description |
|-------|-------------|
| `/login` | Email/password authentication |
| `/dashboard` | Overview stats, recent activity |
| `/projects` | Project list with cards |
| `/projects/[id]` | Project detail with tabs (Overview, Changes, Team, Reports) |
| `/projects/[id]/changes` | Design changes table with filters |
| `/projects/[id]/changes/new` | Create new design change form |
| `/projects/[id]/changes/[changeId]` | Change detail with timeline, comments, attachments |

## Design Change Workflow

```
Draft -> Submitted -> Under Review -> Approved -> Implemented
                   \               \
                    Rejected        Rejected -> Draft (resubmit)
```

Every status transition is logged to the audit trail.

## Database Schema

The database includes 10 tables with Row Level Security:

- `organisations` / `organisation_members`
- `projects` / `project_organisations` / `project_members`
- `design_changes`
- `change_comments` / `change_attachments` / `change_notifications`
- `audit_log`

See `supabase/migrations/00001_initial_schema.sql` for the complete schema.

## Roles

**Organisation-level:** `owner_admin`, `org_member`

**Project-level:** `project_manager`, `commercial_manager`, `site_manager`, `qs`, `engineer`

## License

Private - All rights reserved.
