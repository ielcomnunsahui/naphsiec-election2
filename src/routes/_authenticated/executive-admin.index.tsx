import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Landmark,
  BookOpen,
  FlaskConical,
  Newspaper,
  CalendarDays,
  GraduationCap,
  Trophy,
  CalendarRange,
  ArrowRight,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/executive-admin/")({
  component: ExecutiveAdminOverview,
});

const CARDS = [
  { to: "/executive-admin/sessions", table: "academic_sessions", label: "Academic sessions", icon: CalendarRange },
  { to: "/executive-admin/excos", table: "executives", label: "Excos & legislators", icon: Users },
  { to: "/executive-admin/library", table: "library_items", label: "Library items", icon: BookOpen },
  { to: "/executive-admin/research", table: "research_items", label: "Research entries", icon: FlaskConical },
  { to: "/executive-admin/newsletters", table: "newsletters", label: "Newsletters", icon: Newspaper },
  { to: "/executive-admin/events", table: "events", label: "Events", icon: CalendarDays },
  { to: "/executive-admin/alumni", table: "alumni", label: "Alumni", icon: GraduationCap },
  { to: "/executive-admin/achievements", table: "achievements", label: "Achievements", icon: Trophy },
] as const;

function ExecutiveAdminOverview() {
  const { data: counts } = useQuery({
    queryKey: ["executive-admin-counts"],
    queryFn: async () => {
      const client = supabase as unknown as {
        from: (t: string) => {
          select: (
            cols: string,
            opts: { count: "exact"; head: true },
          ) => Promise<{ count: number | null }>;
        };
      };
      const entries = await Promise.all(
        CARDS.map(async (c) => {
          const { count } = await client.from(c.table).select("id", { count: "exact", head: true });
          return [c.table, count ?? 0] as const;
        }),
      );
      return Object.fromEntries(entries) as Record<string, number>;
    },
  });

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="group rounded-2xl border bg-card p-5 transition-colors hover:border-brand/40"
          >
            <c.icon className="h-5 w-5 text-brand" />
            <p className="mt-4 font-display text-2xl font-semibold">
              {counts?.[c.table] ?? "—"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{c.label}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand">
              Manage <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border bg-card p-6">
        <div className="flex items-center gap-2">
          <Landmark className="h-5 w-5 text-brand" />
          <h2 className="font-display text-lg font-semibold">Scope of this portal</h2>
        </div>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Content published here powers the public NAPHS portal. The NAPHSIEC electoral system
          is a protected module and is managed separately from the Admin console — nothing in
          this portal can alter elections, candidates or votes.
        </p>
      </div>
    </div>
  );
}
