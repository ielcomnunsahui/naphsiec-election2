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
  Gavel,
} from "lucide-react";
import { fetchCount, fetchList, normalizeLeadershipCategory } from "@/lib/portal-content";

export const Route = createFileRoute("/_authenticated/executive-admin/")({
  component: ExecutiveAdminOverview,
});

const CARDS = [
  { to: "/executive-admin/sessions", table: "academic_sessions", label: "Academic sessions", icon: CalendarRange },
  { to: "/executive-admin/excos", table: "executives", label: "Leadership records", icon: Users },
  { to: "/executive-admin/library", table: "library_items", label: "Library items", icon: BookOpen },
  { to: "/executive-admin/research", table: "research_items", label: "Research entries", icon: FlaskConical },
  { to: "/executive-admin/newsletters", table: "newsletters", label: "Newsletters", icon: Newspaper },
  { to: "/executive-admin/events", table: "events", label: "Events", icon: CalendarDays },
  { to: "/executive-admin/alumni", table: "alumni", label: "Alumni", icon: GraduationCap },
  { to: "/executive-admin/achievements", table: "achievements", label: "Achievements", icon: Trophy },
] as const;

type Recent = { id: string } & Record<string, unknown>;

function ExecutiveAdminOverview() {
  const { data: counts } = useQuery({
    queryKey: ["executive-admin-counts"],
    queryFn: async () => {
      const entries = await Promise.all(
        CARDS.map(async (c) => [c.table, await fetchCount(c.table)] as const),
      );
      return Object.fromEntries(entries) as Record<string, number>;
    },
  });

  const { data: sessions } = useQuery({
    queryKey: ["ea-recent-sessions"],
    queryFn: () => fetchList<Recent>("academic_sessions", "created_at", false, 5),
  });
  const { data: people } = useQuery({
    queryKey: ["ea-recent-people"],
    queryFn: () => fetchList<Recent>("executives", "created_at", false, 20),
  });
  const { data: events } = useQuery({
    queryKey: ["ea-recent-events"],
    queryFn: () => fetchList<Recent>("events", "start_at", false, 5),
  });

  const excos = (people ?? []).filter((p) => normalizeLeadershipCategory(p.category) === "executive").slice(0, 5);
  const legislators = (people ?? []).filter((p) => normalizeLeadershipCategory(p.category) === "legislative").slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="group rounded-2xl border bg-card p-5 shadow-soft transition-colors hover:border-brand/40"
          >
            <c.icon className="h-5 w-5 text-brand" />
            <p className="mt-4 font-display text-2xl font-semibold">{counts?.[c.table] ?? "—"}</p>
            <p className="mt-1 text-sm text-muted-foreground">{c.label}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand">
              Manage <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentList
          title="Recent academic sessions"
          icon={CalendarRange}
          to="/executive-admin/sessions"
          items={(sessions ?? []).map((s) => ({
            id: s.id,
            primary: String(s.label ?? "Session"),
            secondary: s.is_current ? "Current session" : "Archived",
          }))}
        />
        <RecentList
          title="Recent events"
          icon={CalendarDays}
          to="/executive-admin/events"
          items={(events ?? []).map((e) => ({
            id: e.id,
            primary: String(e.title ?? "Event"),
            secondary: e.start_at
              ? new Date(String(e.start_at)).toLocaleDateString("en-GB")
              : "Date pending",
          }))}
        />
        <RecentList
          title="Recent excos"
          icon={Users}
          to="/executive-admin/excos"
          items={excos.map((p) => ({
            id: p.id,
            primary: String(p.full_name ?? ""),
            secondary: String(p.role_title ?? ""),
          }))}
        />
        <RecentList
          title="Recent legislators"
          icon={Gavel}
          to="/executive-admin/excos"
          items={legislators.map((p) => ({
            id: p.id,
            primary: String(p.full_name ?? ""),
            secondary: String(p.role_title ?? ""),
          }))}
        />
      </div>

      <div className="rounded-2xl border bg-card p-6 shadow-soft">
        <div className="flex items-center gap-2">
          <Landmark className="h-5 w-5 text-brand" />
          <h2 className="font-display text-lg font-semibold">Scope of this portal</h2>
        </div>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Content published here powers the public NAPHS portal. The NAPHSIEC electoral system is a
          protected module and is managed separately from the Admin console — nothing in this portal
          can alter elections, candidates or votes.
        </p>
      </div>
    </div>
  );
}

function RecentList({
  title,
  icon: Icon,
  to,
  items,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  to: string;
  items: { id: string; primary: string; secondary: string }[];
}) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-brand" />
          <h3 className="font-medium">{title}</h3>
        </div>
        <Link to={to} className="text-xs font-medium text-brand hover:underline">
          Manage
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nothing added yet.</p>
      ) : (
        <ul className="mt-4 divide-y">
          {items.map((i) => (
            <li key={i.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="truncate font-medium">{i.primary}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{i.secondary}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
