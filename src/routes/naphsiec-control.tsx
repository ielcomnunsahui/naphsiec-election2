import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Loader2, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ensureDefaultAdmin, isAdminEmail } from "@/lib/admin.functions";
import { logAudit } from "@/lib/audit";

// Hidden admin login. Not linked from anywhere.
export const Route = createFileRoute("/naphsiec-control")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Control · NAPHSIEC" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const ensure = useServerFn(ensureDefaultAdmin);
  const checkAdmin = useServerFn(isAdminEmail);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [seedError, setSeedError] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<{ title: string; hint?: string } | null>(null);

  useEffect(() => {
    // Seed default admin on first load (idempotent). Surface server config problems.
    ensure()
      .then((res: unknown) => {
        const r = res as { ok?: boolean; error?: string } | undefined;
        if (r && r.ok === false && r.error) setSeedError(r.error);
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        setSeedError(msg);
      });
  }, [ensure]);

  function friendlyError(raw: string): { title: string; hint?: string } {
    const m = raw.toLowerCase();
    if (m.includes("service_role") || m.includes("service role") || m.includes("supabase_service_role_key")) {
      return {
        title: "Server misconfigured: SUPABASE_SERVICE_ROLE_KEY missing.",
        hint: "Add SUPABASE_SERVICE_ROLE_KEY in Vercel → Project → Settings → Environment Variables (Production + Preview) and redeploy.",
      };
    }
    if (m.includes("supabase_url")) {
      return {
        title: "Server misconfigured: SUPABASE_URL missing.",
        hint: "Add SUPABASE_URL to Vercel env vars and redeploy.",
      };
    }
    if (m.includes("fetch failed") || m.includes("network") || m.includes("enotfound")) {
      return {
        title: "Cannot reach Supabase from the server.",
        hint: "Check SUPABASE_URL is correct and that the Supabase project isn't paused.",
      };
    }
    if (m.includes("invalid login") || m.includes("invalid credentials") || m.includes("invalid_grant")) {
      return {
        title: "Invalid email or password.",
        hint: "Default admin: naphsiecalhikmah@gmail.com / Naphs@2026 (change after first login).",
      };
    }
    if (m.includes("email not confirmed")) {
      return { title: "Admin email is not confirmed in Supabase Auth." };
    }
    if (m.includes("rate limit") || m.includes("too many")) {
      return { title: "Too many attempts. Wait a minute and try again." };
    }
    return { title: raw || "Sign-in failed." };
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorDetail(null);
    try {
      const trimmed = email.trim().toLowerCase();
      let isAdmin = false;
      try {
        const res = await checkAdmin({ data: { email: trimmed } });
        isAdmin = !!res.isAdmin;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const f = friendlyError(msg);
        setErrorDetail(f);
        toast.error(f.title);
        return;
      }
      if (!isAdmin) {
        const f = {
          title: "This email is not an administrator.",
          hint: "Only accounts with the admin role can sign in here. Voters must use /auth.",
        };
        setErrorDetail(f);
        toast.error(f.title);
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmed,
        password,
      });
      if (error) {
        const f = friendlyError(error.message);
        setErrorDetail(f);
        toast.error(f.title);
        return;
      }
      await logAudit("admin_login", { email: trimmed });
      toast.success("Welcome, administrator.");
      navigate({ to: "/admin" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const f = friendlyError(msg);
      setErrorDetail(f);
      toast.error(f.title);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-primary p-6 text-primary-foreground">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md space-y-4 rounded-2xl border border-primary-foreground/10 bg-primary-foreground/[0.03] p-8 backdrop-blur"
      >
        <div className="flex items-center gap-2 text-brand">
          <Shield className="h-5 w-5" />
          <span className="text-xs uppercase tracking-[0.3em]">Restricted</span>
        </div>
        <h1 className="font-display text-2xl font-semibold">Electoral Committee Access</h1>
        <p className="text-sm text-primary-foreground/60">
          Admin console for the Independent Electoral Committee. Voters must use{" "}
          <a href="/auth" className="text-brand hover:underline">
            the voter sign-in
          </a>{" "}
          instead.
        </p>
        {seedError && (
          <div className="rounded-md border border-amber-400/40 bg-amber-400/10 p-3 text-xs text-amber-100">
            <div className="font-semibold">Admin seed warning</div>
            <div className="mt-1 opacity-90">{friendlyError(seedError).title}</div>
            {friendlyError(seedError).hint && (
              <div className="mt-1 opacity-75">{friendlyError(seedError).hint}</div>
            )}
          </div>
        )}
        {errorDetail && (
          <div className="rounded-md border border-red-400/40 bg-red-500/10 p-3 text-xs text-red-100">
            <div className="font-semibold">{errorDetail.title}</div>
            {errorDetail.hint && <div className="mt-1 opacity-80">{errorDetail.hint}</div>}
          </div>
        )}
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            className="h-11 w-full rounded-md border border-primary-foreground/20 bg-primary-foreground/5 px-3 text-sm text-primary-foreground outline-none placeholder:text-primary-foreground/30 focus:border-brand"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="h-11 w-full rounded-md border border-primary-foreground/20 bg-primary-foreground/5 px-3 text-sm text-primary-foreground outline-none placeholder:text-primary-foreground/30 focus:border-brand"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-brand text-sm font-semibold text-primary hover:opacity-90 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Sign in as administrator
        </button>
        <p className="text-center text-xs text-primary-foreground/40">
          For security, change the default administrator password immediately after first login.
        </p>
      </form>
    </div>
  );
}
