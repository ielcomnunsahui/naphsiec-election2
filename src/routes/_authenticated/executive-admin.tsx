import { createFileRoute, Outlet, Link, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

const MANAGER_ROLES = ["super_admin", "executive_admin", "admin"];

export const Route = createFileRoute("/_authenticated/executive-admin")({
  head: () => ({
    meta: [
      { title: "Executive Administration — NAPHS Digital" },
      {
        name: "description",
        content:
          "Internal NAPHS Executive Administration portal for managing leadership, library, research, events, alumni and achievements.",
      },
      { property: "og:title", content: "NAPHS Executive Administration" },
      {
        property: "og:description",
        content: "Manage NAPHS association content and records.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  beforeLoad: async ({ context }) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", (context as { user: { id: string } }).user.id);
    const roles = (data ?? []).map((r) => String(r.role));
    if (!roles.some((r) => MANAGER_ROLES.includes(r))) throw redirect({ to: "/dashboard" });
  },
  component: ExecutiveAdminLayout,
});

const TABS: { to: string; label: string; exact?: boolean }[] = [
  { to: "/executive-admin", label: "Overview", exact: true },
  { to: "/executive-admin/sessions", label: "Sessions" },
  { to: "/executive-admin/excos", label: "Excos" },
  { to: "/executive-admin/legislators", label: "Legislators" },
  { to: "/executive-admin/library", label: "Library" },
  { to: "/executive-admin/research", label: "Research" },
  { to: "/executive-admin/newsletters", label: "Newsletters" },
  { to: "/executive-admin/events", label: "Events" },
  { to: "/executive-admin/alumni", label: "Alumni" },
  { to: "/executive-admin/achievements", label: "Achievements" },
  { to: "/executive-admin/marketplace", label: "Marketplace" },
];

function ExecutiveAdminLayout() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Executive Administration</h1>
        <p className="text-sm text-muted-foreground">
          Manage association leadership, academic resources and public content.
        </p>
      </div>
      <nav className="flex gap-1 overflow-x-auto border-b">
        {TABS.map((t) => (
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
