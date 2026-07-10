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

  useEffect(() => {
    // Seed default admin on first load (idempotent)
    ensure().catch(() => undefined);
  }, [ensure]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const trimmed = email.trim().toLowerCase();
      const { isAdmin } = await checkAdmin({ data: { email: trimmed } });
      if (!isAdmin) {
        toast.error("Access denied.");
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmed,
        password,
      });
      if (error) {
        toast.error("Invalid credentials.");
        return;
      }
      await logAudit("admin_login", { email: trimmed });
      toast.success("Welcome, administrator.");
      navigate({ to: "/admin" });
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
