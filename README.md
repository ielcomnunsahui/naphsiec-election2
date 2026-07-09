# NAPHSIEC E-Voting Platform

**Secure. Transparent. Credible Elections.**

The official online election management platform of the **Nigerian Association
of Public Health Students Independent Electoral Committee (NAPHSIEC)**,
Al-Hikmah University Chapter, Ilorin.

Built for real student elections: matric-based voter eligibility, one‑vote‑per‑position
ballot secrecy enforced at the database, live tallies, admin controls, one‑click
official PDF results, and branded email OTP verification.

---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Architecture overview](#architecture-overview)
4. [Local development](#local-development)
5. [Environment variables](#environment-variables)
6. [Default administrator account](#default-administrator-account)
7. [Election lifecycle](#election-lifecycle)
8. [Security model](#security-model)
9. [Deployment](#deployment)
10. [License](#license)

---

## Features

### Voter experience
- **Landing page** with a stage-aware CTA that mirrors the current election lifecycle:
  `Register` · `Login to vote` · `Upcoming election` · `Election concluded` · `View published results`.
- **Registration** with matric-number eligibility check, branded **6-digit email OTP**
  delivered by Resend, and instant account creation on verification.
- **Password reset** via branded email OTP — no magic links, no default provider emails.
- **Voting** with per-position candidate cards, confirmation modal, and
  database-enforced "one vote per position, immutable".
- **Live results** for signed-in voters, updating every 10 seconds.

### Public
- **Public election results page** (`/public-results/:electionId`) — appears
  automatically after admin publishes, listing every position with vote counts,
  percentages, and highlighted winners.
- **One-click PDF export** of the official results (letterhead, tables,
  winner callouts).

### Administration
- **Hidden admin login** at `/naphsiec-control` (not linked from anywhere,
  `noindex,nofollow`). Only accounts with the `admin` role can sign in there.
- **Dashboard** — turnout stats, registration + voting toggles.
- **Voter roll import** — upload CSV of eligible matric numbers.
- **Election management** — create elections with voting windows, registration
  windows, positions, and candidates (photo upload supported).
- **Publish results** — one toggle exposes the public results page + PDF export.
- **Audit log** — every login, registration, and vote is recorded.
- **Vote receipts** — admin-only ledger of who voted (never for whom).

### Email
- Fully custom, NAPHSIEC-branded HTML emails sent through **Resend**:
  - Signup OTP
  - Password reset OTP
  - Welcome email
- 10-minute OTP TTL, hashed at rest (SHA-256), max 5 attempts.

---

## Tech stack

| Layer         | Technology                                                            |
| ------------- | --------------------------------------------------------------------- |
| Framework     | [TanStack Start](https://tanstack.com/start) (React 19 + Vite 7)      |
| Router        | TanStack Router (file-based)                                          |
| Data          | TanStack Query                                                        |
| Styling       | Tailwind CSS v4                                                       |
| Backend       | Supabase (Postgres + Auth + Storage + RLS)                            |
| Server code   | `createServerFn` + TanStack server routes (Edge/Worker runtime)       |
| Email         | Resend HTTP API                                                       |
| PDF export    | `jspdf` + `jspdf-autotable`                                           |
| Hosting       | Lovable Cloud (primary). Vercel is possible with adaptation — see [DEPLOYMENT_VERCEL.md](./DEPLOYMENT_VERCEL.md) |

---

## Architecture overview

```
src/
├── routes/                       # File-based routing
│   ├── __root.tsx                # Root layout + global meta
│   ├── index.tsx                 # Public landing (stage-aware CTAs)
│   ├── auth.tsx                  # Voter sign-in / register (OTP) / forgot (OTP)
│   ├── naphsiec-control.tsx      # Hidden admin login (noindex)
│   ├── public-results.$electionId.tsx  # Public results + PDF
│   ├── api/public/photo.$.ts     # Candidate photo proxy (workaround for private bucket)
│   └── _authenticated/           # Requires signed-in session
│       ├── route.tsx             # Auth gate (ssr: false)
│       ├── dashboard.tsx
│       ├── vote.tsx
│       ├── results.tsx
│       ├── admin.tsx             # Admin layout (admin role required)
│       ├── admin.index.tsx       # Overview + toggles
│       ├── admin.voters.tsx      # Eligible voter CSV
│       ├── admin.elections.tsx   # Elections + positions + candidates + publish
│       ├── admin.candidates.tsx
│       ├── admin.receipts.tsx
│       └── admin.audit.tsx
├── lib/
│   ├── otp.functions.ts          # Custom signup / reset OTP flow
│   ├── admin.functions.ts        # Default admin seeding + admin email check
│   ├── auth.functions.ts         # Matric → email resolution
│   ├── resend.server.ts          # Branded email templates (server-only)
│   ├── results-pdf.ts            # PDF export
│   ├── candidate-photo.ts        # Photo URL helper (proxy)
│   └── audit.ts                  # Client audit logging helper
└── integrations/supabase/        # Auto-generated Supabase glue
```

### Database

Key tables (all in `public`, RLS enabled):

- `profiles` — voter identity linked to `auth.users`
- `user_roles` — role table (`admin` | `voter`) — **roles are stored separately
  from profiles to prevent privilege-escalation attacks**
- `eligible_voters` — matric roll uploaded by admins
- `elections` — with `registration_start/end_at`, `start/end_at` (voting),
  `results_published`, `results_published_at`
- `positions`, `candidates`
- `votes` — **no admin `SELECT` policy exists**, guaranteeing ballot secrecy at the DB
- `email_otps` — server-only OTP store (SHA-256 hashed codes, 10-minute TTL)
- `audit_logs`, `app_settings`

Key RPCs (SECURITY DEFINER):

- `public_stage()` — single source of truth for landing-page CTA
- `public_results(_election_id)` — returns published results to anonymous users
- `vote_tallies(_election_id)` — live tallies for signed-in voters
- `check_eligibility(_matric)` — used during registration
- `has_role(_user_id, _role)` — permission check used by RLS policies

---

## Local development

Prerequisites: Node 20+, [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

The app runs on <http://localhost:8080>.

### Applying database migrations

Migrations live under `supabase/migrations/`. On Lovable Cloud they are applied
automatically. If you self-host Supabase, run them with the Supabase CLI:

```bash
supabase db push
```

---

## Environment variables

| Variable                          | Where           | Purpose                                        |
| --------------------------------- | --------------- | ---------------------------------------------- |
| `VITE_SUPABASE_URL`               | Client + server | Supabase project URL                           |
| `VITE_SUPABASE_PUBLISHABLE_KEY`   | Client + server | Supabase publishable / anon key                |
| `SUPABASE_URL`                    | Server          | Same URL, server-side                          |
| `SUPABASE_PUBLISHABLE_KEY`        | Server          | Same key, server-side                          |
| `SUPABASE_SERVICE_ROLE_KEY`       | Server only     | Admin operations (user creation, OTP verify)   |
| `RESEND_API_KEY`                  | Server only     | Resend HTTP API key                            |
| `RESEND_FROM_EMAIL`               | Server only     | `NAPHSIEC <no-reply@your-verified-domain.com>` |

> On Lovable Cloud, `SUPABASE_*` variables are injected automatically. You only
> need to add `RESEND_API_KEY` and `RESEND_FROM_EMAIL` via Project Settings →
> Secrets.

To use your own sending domain, verify it in your Resend dashboard and set
`RESEND_FROM_EMAIL` to a `Name <address@domain>` value on that verified domain.

---

## Default administrator account

The platform seeds a default administrator the first time anyone visits the
hidden admin login page:

- **URL:** `/naphsiec-control`
- **Email:** `naphsiecalhikmah@gmail.com`
- **Password:** `Naphs@2026`

> ⚠️ **Change this password immediately after first login.** These defaults are
> published in this README and are only meant for the very first bootstrap.
> After signing in, open Lovable Cloud → Users, find the admin account, and
> rotate the password (or reset it through the standard "Forgot password?" flow
> on `/auth`).

The `/naphsiec-control` route is intentionally obfuscated:

- Not linked from any public navigation
- Has `<meta name="robots" content="noindex,nofollow">`
- Verifies the account has the `admin` role server-side before allowing sign-in
  — voter accounts are rejected there

---

## Election lifecycle

The landing page CTAs and gates are driven by a single database function
(`public_stage()`) so they always reflect real state:

| Stage         | Landing page shows                        | Trigger                                                                                                     |
| ------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `none`        | "No active election"                      | No election in `upcoming`/`active`/`closed`/`archived`                                                      |
| `upcoming`    | "Upcoming election" callout               | Latest election `start_at` is in the future                                                                  |
| `registration`| **Register** CTA                          | Admin toggled `registration_open = true` AND `now()` is within `registration_start_at` / `registration_end_at` |
| `voting`      | **Login to vote** CTA                     | Admin toggled `voting_open = true` AND `now()` is within `start_at` / `end_at`                              |
| `concluded`   | "Election concluded, results coming"      | Voting window ended; results not yet published                                                              |
| `results`     | **View election results** CTA + PDF       | Admin flipped `results_published = true` on that election                                                    |

Voter registration also refuses new signups server-side if the stage is not
`registration`, so admins cannot accidentally allow off-schedule signups by
leaving a page open.

---

## Security model

- **Ballot secrecy:** the `votes` table has no admin `SELECT` policy. Only the
  aggregation RPCs (`vote_tallies`, `public_results`) can read it, and they only
  expose counts — never the mapping from voter to candidate.
- **One vote per position:** enforced by a unique constraint on
  `(voter_id, position_id)`. Duplicate insert attempts fail at the DB.
- **RLS everywhere:** all `public` tables have Row Level Security enabled with
  scoped policies. `email_otps` is server-only (no client role has access).
- **Roles in a separate table (`user_roles`):** admin status is never stored on
  the profile row, preventing privilege-escalation via profile updates.
- **OTP hardening:** codes are SHA-256 hashed at rest, 10-minute TTL, max 5
  attempts, one-time consumption, previous unconsumed codes invalidated.
- **Hidden admin login:** `/naphsiec-control` is `noindex,nofollow` and
  rejects non-admin accounts server-side before password check.
- **Audit log:** logins, admin logins, registrations, and votes are recorded
  in `audit_logs` (visible only to admins).
- **Neutral errors on password reset:** the reset endpoint never reveals
  whether an email exists.

---

## Deployment

### Lovable (recommended)

1. Click **Publish** in the Lovable editor.
2. Your site is live at `https://<your-project>.lovable.app`.
3. (Optional) Attach a custom domain from **Project Settings → Domains**.
4. All environment variables (Supabase + Resend) are injected automatically.
5. Migrations, storage buckets, and RLS policies are already applied.

Post-deploy checklist:
- Log in at `/naphsiec-control` and change the default admin password.
- Verify your Resend sender domain and set `RESEND_FROM_EMAIL`.
- Upload the eligible voter roll in **Admin → Voters**.
- Create your first election with registration + voting windows and positions.

### Vercel

See [DEPLOYMENT_VERCEL.md](./DEPLOYMENT_VERCEL.md) for the full adaptation guide.

---

## Contributing

Pull requests are welcome. For substantial changes, please open an issue first
to discuss what you would like to change.

---

## License

[MIT](./LICENSE) © 2026 NAPHSIEC, Al-Hikmah University Chapter.
