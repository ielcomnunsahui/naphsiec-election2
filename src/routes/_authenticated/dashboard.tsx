import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Vote as VoteIcon,
  Trophy,
  BookOpen,
  FlaskConical,
  GraduationCap,
  CalendarDays,
  Newspaper,
  Users,
  ArrowRight,
} from "lucide-react";


export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — NAPHSIEC" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = Route.useRouteContext();

  const { data: profile } = useQuery({
    queryKey: ["profile", user.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      return data;
    },
  });

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const { data } = await supabase.from("app_settings").select("*").eq("id", 1).single();
      return data;
    },
  });

  const { data: activeElection } = useQuery({
    queryKey: ["active-election"],
    queryFn: async () => {
      const { data } = await supabase
        .from("elections")
        .select("*")
        .in("status", ["active", "upcoming"])
        .order("start_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      return data;
    },
  });

  const { data: myVotes } = useQuery({
    queryKey: ["my-votes", user.id],
    queryFn: async () => {
      const { data } = await supabase.from("votes").select("position_id").eq("voter_id", user.id);
      return data ?? [];
    },
  });

  const { data: totalPositions } = useQuery({
    queryKey: ["positions-count", activeElection?.id],
    enabled: !!activeElection?.id,
    queryFn: async () => {
      const { count } = await supabase
        .from("positions")
        .select("id", { count: "exact", head: true })
        .eq("election_id", activeElection!.id);
      return count ?? 0;
    },
  });


  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground"
      >
        <p className="text-sm text-primary-foreground/70">Welcome back</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">
          {profile?.matric_number ?? "Voter"}
        </h1>
        <p className="mt-2 text-sm text-primary-foreground/70">
          Level {profile?.level ?? "—"} · {profile?.email}
        </p>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          icon={VoteIcon}
          label="Voting status"
          value={settings?.voting_open ? "Open" : "Closed"}
          tone={settings?.voting_open ? "brand" : "muted"}
        />
        <StatCard
          icon={CheckCircle2}
          label="Positions voted"
          value={`${myVotes?.length ?? 0} / ${totalPositions ?? 0}`}
        />
        <StatCard
          icon={Clock}
          label="Active election"
          value={activeElection?.title ?? "None"}
        />
      </div>

      {activeElection && (
        <div className="rounded-2xl border bg-card p-8">
          <div className="flex items-center gap-2 text-sm text-brand">
            <Trophy className="h-4 w-4" />
            {activeElection.status.toUpperCase()}
          </div>
          <h2 className="mt-2 font-display text-2xl font-semibold">{activeElection.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{activeElection.description}</p>
          <p className="mt-3 text-xs text-muted-foreground">
            {new Date(activeElection.start_at).toLocaleString()} —{" "}
            {new Date(activeElection.end_at).toLocaleString()}
          </p>
          <div className="mt-6 flex gap-3">
            {settings?.voting_open ? (
              <Link
                to="/vote"
                className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Cast your vote
              </Link>
            ) : (
              <span className="rounded-md bg-muted px-5 py-2.5 text-sm text-muted-foreground">
                Voting not yet open
              </span>
            )}
            <Link
              to="/results"
              className="rounded-md border px-5 py-2.5 text-sm font-medium hover:bg-muted"
            >
              View results
            </Link>
          </div>
        </div>
      )}

      <div>
        <h2 className="font-display text-xl font-semibold">Student resources</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Everything the association publishes for members.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { to: "/library", icon: BookOpen, label: "Digital library", body: "Lecture notes, slides and past questions by level." },
            { to: "/research", icon: FlaskConical, label: "Research repository", body: "Projects, seminar papers and publications." },
            { to: "/alumni", icon: GraduationCap, label: "Alumni network", body: "Graduates, achievements and newsletters." },
            { to: "/events", icon: CalendarDays, label: "Events & activities", body: "Outreaches, seminars and congresses." },
            { to: "/leadership", icon: Users, label: "Leadership", body: "Executive, legislative and electoral councils." },
            { to: "/constitution", icon: Newspaper, label: "Constitution", body: "Read the association's governing document." },
          ].map((r) => (
            <Link
              key={r.to}
              to={r.to}
              className="group rounded-2xl border bg-card p-5 shadow-soft transition-colors hover:border-brand/40"
            >
              <r.icon className="h-5 w-5 text-brand" />
              <p className="mt-4 font-medium">{r.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand">
                Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>

    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone = "default",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone?: "default" | "brand" | "muted";
}) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
        <Icon className="h-4 w-4" /> {label}
      </div>
      <p
        className={`mt-2 font-display text-2xl font-semibold ${
          tone === "brand" ? "text-brand" : tone === "muted" ? "text-muted-foreground" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}
