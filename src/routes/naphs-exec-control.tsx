import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Landmark } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { logAudit } from "@/lib/audit";

const MANAGER_ROLES = ["super_admin", "executive_admin", "admin"];

// Hidden executive-administration login. Not linked from anywhere public.
export const Route = createFileRoute("/naphs-exec-control")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Control · NAPHS Executive Administration" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: ExecLoginPage,
});

function ExecLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ title: string; hint?: string } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const trimmed = email.trim().toLowerCase();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmed,
        password,
      });
      if (signInError) {
        setError({
          title: "Invalid email or password.",
          hint: "Use the account the Super Admin assigned an executive role to.",
        });
        toast.error("Invalid email or password.");
        return;
      }
      const userId = data.user?.id;
      const { data: roleRows } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId ?? "");
      const roles = (roleRows ?? []).map((r) => String(r.role));
      if (!roles.some((r) => MANAGER_ROLES.includes(r))) {
        await supabase.auth.signOut();
        setError({
          title: "This account has no executive administration role.",
          hint: "Ask the Super Admin to grant super_admin or executive_admin access.",
        });
        toast.error("Not an executive administrator.");
        return;
      }
      await logAudit("executive_admin_login", { email: trimmed });
      toast.success("Welcome to the Executive Administration portal.");
      navigate({ to: "/executive-admin" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError({ title: msg || "Sign-in failed." });
      toast.error("Sign-in failed.");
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
          <Landmark className="h-5 w-5" />
          <span className="text-xs uppercase tracking-[0.3em]">Restricted</span>
        </div>
        <h1 className="font-display text-2xl font-semibold">Executive Administration Access</h1>
        <p className="text-sm text-primary-foreground/60">
          Portal for the NAPHS Executive Council content administrators. Voters and students should
          use{" "}
          <a href="/auth" className="text-brand hover:underline">
            the standard sign-in
          </a>
          .
        </p>
        {error && (
          <div className="rounded-md border border-red-400/40 bg-red-500/10 p-3 text-xs text-red-100">
            <div className="font-semibold">{error.title}</div>
            {error.hint && <div className="mt-1 opacity-80">{error.hint}</div>}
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
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Sign in to Executive portal
        </button>
      </form>
    </div>
  );
}
