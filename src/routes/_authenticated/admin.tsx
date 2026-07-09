import { createFileRoute, Outlet, Link, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — NAPHSIEC" }] }),
  beforeLoad: async ({ context }) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", (context as { user: { id: string } }).user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!data) throw redirect({ to: "/dashboard" });
  },
  component: AdminLayout,
});

function AdminLayout() {
  const tabs: { to: string; label: string; exact?: boolean }[] = [
    { to: "/admin", label: "Overview", exact: true },
    { to: "/admin/voters", label: "Eligible voters" },
    { to: "/admin/registered", label: "Registered voters" },
    { to: "/admin/elections", label: "Elections" },
    { to: "/admin/candidates", label: "Candidates" },
    { to: "/admin/receipts", label: "Vote receipts" },
    { to: "/admin/audit", label: "Audit log" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Admin console</h1>
        <p className="text-sm text-muted-foreground">
          Manage elections, voters, and monitor turnout.
        </p>
      </div>
      <nav className="flex gap-1 overflow-x-auto border-b">
        {tabs.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            activeOptions={{ exact: t.exact ?? false }}
            activeProps={{ className: "border-brand text-brand" }}
            className="whitespace-nowrap border-b-2 border-transparent px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
