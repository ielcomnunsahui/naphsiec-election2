import { createFileRoute, Outlet, redirect, Link, useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { BrandMark } from "@/components/brand-mark";
import { LogOut, LayoutDashboard, Vote, BarChart3, Shield, Landmark } from "lucide-react";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth", search: { mode: "login" } });
    return { user: data.user };
  },
  component: AuthedLayout,
});

function AuthedLayout() {
  const { user } = Route.useRouteContext();
  const router = useRouter();

  const { data: roles } = useQuery({
    queryKey: ["my-roles", user.id],
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      return (data ?? []).map((r) => String(r.role));
    },
  });
  const isAdmin = !!roles?.includes("admin");
  const canManageContent = !!roles?.some((r) =>
    ["admin", "super_admin", "executive_admin"].includes(r),
  );


  async function signOut() {
    await supabase.auth.signOut();
    router.navigate({ to: "/auth", search: { mode: "login" }, replace: true });
  }

  return (
    <div className="min-h-dvh bg-muted/30">
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/dashboard">
              <BrandMark />
            </Link>
            <nav className="hidden gap-1 md:flex">
              <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
              <NavItem to="/vote" icon={Vote} label="Vote" />
              <NavItem to="/results" icon={BarChart3} label="Results" />
              {isAdmin && <NavItem to="/admin" icon={Shield} label="Admin" />}
              {canManageContent && (
                <NavItem to="/executive-admin" icon={Landmark} label="Executive" />
              )}

            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground md:inline">{user.email}</span>
            <button
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
        <nav className="container-page flex gap-1 overflow-x-auto pb-2 md:hidden">
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem to="/vote" icon={Vote} label="Vote" />
          <NavItem to="/results" icon={BarChart3} label="Results" />
          {isAdmin && <NavItem to="/admin" icon={Shield} label="Admin" />}
          {canManageContent && (
            <NavItem to="/executive-admin" icon={Landmark} label="Executive" />
          )}

        </nav>
      </header>
      <main className="container-page py-8">
        <Outlet />
      </main>
    </div>
  );
}

function NavItem({
  to,
  icon: Icon,
  label,
}: {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <Link
      to={to}
      activeProps={{ className: "bg-primary text-primary-foreground" }}
      activeOptions={{ exact: false }}
      className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium hover:bg-muted"
    >
      <Icon className="h-4 w-4" /> {label}
    </Link>
  );
}
