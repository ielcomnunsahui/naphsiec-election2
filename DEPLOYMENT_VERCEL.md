# Deploying NAPHSIEC on Vercel

This project is built on **TanStack Start**, which officially supports Vercel
via its `nitro` preset. The Lovable-hosted setup uses Cloudflare Workers under
the hood; deploying to Vercel means adapting a few Lovable-specific pieces.

> **Heads up:** the primary supported host is Lovable (`bun run publish` in the
> Lovable editor). Vercel deployment is documented for teams that must self-host
> outside Lovable.

---

## Prerequisites

- A GitHub repo containing this codebase
- A Supabase project (either self-hosted or [supabase.com](https://supabase.com))
- A [Resend](https://resend.com) account with a verified sending domain
- A [Vercel](https://vercel.com) account

---

## 1. Provision Supabase manually

Lovable Cloud auto-provisions Supabase. On Vercel you own the Supabase project.

1. Create a new Supabase project.
2. In the SQL editor, run every file under `supabase/migrations/` in order.
3. Create the storage bucket **`candidate-photos`** (Private).
4. In **Project Settings → API**, copy:
   - Project URL
   - `anon` (publishable) key
   - `service_role` key (keep secret)

---

## 2. Configure the Vercel preset

Edit `vite.config.ts` and change the TanStack Start target from `cloudflare` (or
whatever ships in the template) to `vercel`:

```ts
import { tanstackStart } from "@tanstack/react-start/plugin/vite";

export default defineConfig({
  plugins: [
    tanstackStart({
      target: "vercel",
    }),
    // ...other plugins
  ],
});
```

The Vercel preset outputs a `.vercel/output` directory that Vercel deploys as-is
(Vercel Functions for server code, static hosting for assets).

---

## 3. Environment variables

In the Vercel dashboard, add these under **Project Settings → Environment
Variables** for both Preview and Production:

| Name                              | Example / notes                                    |
| --------------------------------- | -------------------------------------------------- |
| `VITE_SUPABASE_URL`               | `https://xxxx.supabase.co`                         |
| `VITE_SUPABASE_PUBLISHABLE_KEY`   | Your `anon` key                                    |
| `SUPABASE_URL`                    | Same as above                                      |
| `SUPABASE_PUBLISHABLE_KEY`        | Same as above                                      |
| `SUPABASE_SERVICE_ROLE_KEY`       | Your `service_role` key (server-only)              |
| `RESEND_API_KEY`                  | `re_...`                                           |
| `RESEND_FROM_EMAIL`               | `NAPHSIEC <no-reply@your-verified-domain.com>`     |

---

## 4. Deploy

1. Push the repo to GitHub.
2. In Vercel, click **New Project → Import** and select the repo.
3. Set the framework preset to **Other** (Vercel will detect the `.vercel/output`
   directory produced by TanStack Start).
4. Build command: `bun run build` (or `npm run build`).
5. Output directory: leave blank — the TanStack preset produces
   `.vercel/output` automatically.
6. Click **Deploy**.

---

## 5. Verify

After the first deployment:

1. Visit `https://<your-app>.vercel.app` — landing page should load with the
   NAPHSIEC seal.
2. Visit `/naphsiec-control` — sign in with the default admin credentials
   (`naphsiecalhikmah@gmail.com` / `Naphs@2026`) and change the password
   immediately.
3. In **Admin → Voters**, upload your matric CSV.
4. Register a test voter — the OTP email must arrive from your verified Resend
   domain.
5. Create an election, open registration, then open voting, then publish results.
6. Visit `/public-results/<election-id>` and download the PDF.

---

## 6. Notes and caveats

- **Storage:** the `/api/public/photo/$` route streams candidate photos through
  a signed URL. Vercel Functions cache the response for 5 minutes. If you'd
  rather serve photos directly, make the `candidate-photos` bucket public in
  Supabase and swap the URLs.
- **Cron / scheduled tasks:** none are required for this project.
- **Auth callback URLs:** if you add social OAuth later, add
  `https://<your-app>.vercel.app` to Supabase → Authentication → URL
  Configuration.
- **Custom domain:** attach in Vercel → Project → Domains. Update
  `RESEND_FROM_EMAIL` to a domain-matching sender for best deliverability.
- **Preview deployments:** each PR gets its own Vercel URL. Add its origin to
  Supabase's allowed redirect URLs if you use OAuth.

---

## Troubleshooting

| Symptom                             | Likely cause                                                       |
| ----------------------------------- | ------------------------------------------------------------------ |
| Blank page + `Failed to fetch`      | `SUPABASE_URL` / `VITE_SUPABASE_URL` not set in Vercel             |
| OTP emails never arrive             | `RESEND_API_KEY` missing, or `RESEND_FROM_EMAIL` uses an unverified domain |
| Admin login rejects credentials     | Default admin not seeded — visit `/naphsiec-control` once to trigger the idempotent seed |
| Candidate photos 404                | Storage bucket name mismatch or missing service-role key            |
| Public results page shows "not published" | Admin did not flip **Publish results** in the admin console  |

For anything else, open an issue in the repo.
