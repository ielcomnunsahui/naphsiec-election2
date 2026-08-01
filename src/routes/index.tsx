import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Vote,
  BookOpen,
  FlaskConical,
  Newspaper,
  Users,
  CalendarDays,
  GraduationCap,
  ShieldCheck,
  Clock,
  Trophy,
  Building2,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import logoAsset from "@/assets/naphs-logo.png.asset.json";

const sealUrl = logoAsset.url;
import { SiteShell, Section, PersonCard } from "@/components/site-shell";
import { Skeleton } from "@/components/ui/skeleton";
import {
  NAPHS,
  MISSION,
  VISION,
  DEPARTMENT_OVERVIEW,
  EXECUTIVE_COUNCIL,
  NEWS,
  RESEARCH_SPOTLIGHT,
  LIBRARY_PREVIEW,
  ALUMNI_SPOTLIGHT,
  PHW_HIGHLIGHTS,
  CURRENT_SESSION,
} from "@/data/naphs-content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NAPHS Al-Hikmah — Nigerian Association of Public Health Students" },
      {
        name: "description",
        content:
          "Official digital home of the Nigerian Association of Public Health Students, Al-Hikmah University Chapter — leadership, research, digital library, events and the NAPHSIEC election portal.",
      },
      { property: "og:title", content: "NAPHS Al-Hikmah University Chapter" },
      {
        property: "og:description",
        content: "Advancing public health through knowledge, service and leadership.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: HomePage,
});

type Stage = {
  stage: "none" | "registration" | "voting" | "upcoming" | "concluded" | "results";
  election_id: string | null;
  election_title: string | null;
  voting_end_at: string | null;
  registration_end_at: string | null;
};

function HomePage() {
  const { data: stage, isLoading } = useQuery({
    queryKey: ["public-stage"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data } = await supabase.rpc("public_stage");
      const row = Array.isArray(data) ? data[0] : data;
      return (row ?? null) as Stage | null;
    },
  });

  return (
    <SiteShell>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 15%, var(--color-brand) 0, transparent 45%), radial-gradient(circle at 85% 85%, var(--color-gold) 0, transparent 45%)",
          }}
          aria-hidden
        />
        <div className="container-page relative grid gap-12 py-20 md:grid-cols-[1.15fr_1fr] md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col justify-center"
          >
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-medium text-gold">
              <ShieldCheck className="h-3.5 w-3.5" /> {CURRENT_SESSION} Session
            </span>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-tight md:text-6xl">
              Nigerian Association of
              <br />
              <span className="text-gold">Public Health Students</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-primary-foreground/75">
              {NAPHS.chapter} — the official digital home for our governance, academics,
              research and community health work.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/elections"
                className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-3 text-sm font-semibold text-gold-foreground transition-opacity hover:opacity-90"
              >
                <Vote className="h-4 w-4" /> NAPHSIEC Election Portal
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-md border border-primary-foreground/25 px-5 py-3 text-sm font-medium transition-colors hover:bg-primary-foreground/10"
              >
                About NAPHS <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8">
              {isLoading ? (
                <Skeleton className="h-20 w-full max-w-md rounded-xl" />
              ) : (
                <ElectionNotice stage={stage} />
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center justify-center"
          >
            <div className="relative">
              <div className="absolute inset-0 -m-8 rounded-full bg-gradient-to-br from-brand/30 via-transparent to-gold/30 blur-3xl" />
              <img
                src={sealUrl}
                alt="NAPHS Al-Hikmah University Chapter seal"
                className="relative w-64 rounded-full shadow-2xl md:w-80"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* About */}
      <Section
        eyebrow="About NAPHS"
        title="A student body built on integrity, service and excellence"
        description={NAPHS.tagline}
      >
        <div className="grid gap-5 md:grid-cols-2">
          <article className="rounded-2xl border bg-card p-6">
            <h3 className="font-display text-lg font-semibold">Our mission</h3>
            <p className="mt-3 text-sm text-muted-foreground">{MISSION}</p>
          </article>
          <article className="rounded-2xl border bg-card p-6">
            <h3 className="font-display text-lg font-semibold">Our vision</h3>
            <p className="mt-3 text-sm text-muted-foreground">{VISION}</p>
          </article>
        </div>
        <Link
          to="/about"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          Read our full history and objectives <ArrowRight className="h-4 w-4" />
        </Link>
      </Section>

      {/* Department */}
      <Section
        muted
        eyebrow="Department"
        title="Department of Public Health"
        description={DEPARTMENT_OVERVIEW}
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Building2, label: "Accredited programme", body: "NUC-approved, CCMAS-aligned curriculum." },
            { icon: GraduationCap, label: "100 – 500 level", body: "Five-year professional training pathway." },
            { icon: FlaskConical, label: "Field practicum", body: "Community diagnosis and research projects." },
            { icon: Users, label: "Faculty & staff", body: "Academic and non-academic support teams." },
          ].map((f) => (
            <div key={f.label} className="rounded-2xl border bg-card p-5">
              <f.icon className="h-5 w-5 text-brand" />
              <p className="mt-4 font-medium">{f.label}</p>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
        <Link
          to="/department"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          Explore the department <ArrowRight className="h-4 w-4" />
        </Link>
      </Section>

      {/* Excos */}
      <Section
        eyebrow="Leadership"
        title="Meet the Excos"
        description={`Executive Council for the ${CURRENT_SESSION} academic session.`}
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EXECUTIVE_COUNCIL.slice(0, 6).map((p, i) => (
            <PersonCard key={`${p.role}-${i}`} name={p.name} role={p.role} session={p.session} />
          ))}
        </div>
        <Link
          to="/leadership"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          View all councils and past leaders <ArrowRight className="h-4 w-4" />
        </Link>
      </Section>

      {/* News */}
      <Section muted eyebrow="Latest news" title="What's happening at NAPHS">
        <div className="grid gap-5 md:grid-cols-3">
          {NEWS.map((n) => (
            <article key={n.slug} className="flex flex-col rounded-2xl border bg-card p-6">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Newspaper className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{n.category}</span>
                <span aria-hidden>·</span>
                <time dateTime={n.date}>{new Date(n.date).toLocaleDateString()}</time>
              </div>
              <h3 className="mt-3 font-display text-base font-semibold leading-snug">{n.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{n.excerpt}</p>
            </article>
          ))}
        </div>
      </Section>

      {/* Research */}
      <Section
        eyebrow="Research spotlight"
        title="Student research from our repository"
        description="Final-year projects, seminar papers and publications by NAPHS members."
      >
        <div className="grid gap-5 md:grid-cols-3">
          {RESEARCH_SPOTLIGHT.map((r) => (
            <article key={r.title} className="flex flex-col rounded-2xl border bg-card p-6">
              <FlaskConical className="h-5 w-5 text-brand" />
              <h3 className="mt-4 font-display text-base font-semibold leading-snug">{r.title}</h3>
              <p className="mt-2 text-xs text-muted-foreground">
                {r.author} · supervised by {r.supervisor} · {r.session}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">{r.abstract}</p>
            </article>
          ))}
        </div>
      </Section>

      {/* Library preview */}
      <Section
        muted
        eyebrow="Digital library"
        title="Course materials, level by level"
        description="A searchable archive of lecture notes, slides and reference material for every level."
      >
        <div className="overflow-hidden rounded-2xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Level</th>
                <th className="px-4 py-3 font-medium">Course</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Type</th>
              </tr>
            </thead>
            <tbody>
              {LIBRARY_PREVIEW.map((l) => (
                <tr key={l.code} className="border-t">
                  <td className="px-4 py-3 text-muted-foreground">{l.level}</td>
                  <td className="px-4 py-3 font-medium">{l.code}</td>
                  <td className="px-4 py-3">{l.title}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-medium text-brand">
                      <BookOpen className="h-3 w-3" /> {l.type}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Alumni */}
      <Section
        eyebrow="Alumni spotlight"
        title="Where our graduates are making impact"
      >
        <div className="grid gap-5 md:grid-cols-3">
          {ALUMNI_SPOTLIGHT.map((a, i) => (
            <PersonCard
              key={i}
              name={a.name}
              role={`${a.position} · ${a.organization}`}
              session={`Class of ${a.year}`}
            />
          ))}
        </div>
      </Section>

      {/* PHW */}
      <Section
        muted
        eyebrow="Public Health Week"
        title="Highlights from our flagship outreach"
        description="A week of screenings, education and community service held every academic session."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PHW_HIGHLIGHTS.map((h) => (
            <div key={h.title} className="rounded-2xl border bg-card p-5">
              <CalendarDays className="h-5 w-5 text-brand" />
              <p className="mt-4 font-medium">{h.title}</p>
              <p className="mt-1.5 text-sm text-muted-foreground">{h.body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Quick links */}
      <Section eyebrow="Quick links" title="Jump straight to what you need">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { to: "/elections", label: "NAPHSIEC Election Portal", icon: Vote },
            { to: "/about", label: "About NAPHS", icon: ShieldCheck },
            { to: "/department", label: "Department & Staff", icon: Building2 },
            { to: "/leadership", label: "Leadership & Councils", icon: Users },
            { to: "/constitution", label: "Constitution", icon: BookOpen },
            { to: "/dashboard", label: "Student Dashboard", icon: GraduationCap },
          ].map((q) => (
            <Link
              key={q.to + q.label}
              to={q.to}
              className="group flex items-center justify-between gap-4 rounded-2xl border bg-card px-5 py-4 transition-colors hover:border-brand/40 hover:bg-accent/40"
            >
              <span className="flex min-w-0 items-center gap-3">
                <q.icon className="h-4 w-4 shrink-0 text-brand" />
                <span className="truncate text-sm font-medium">{q.label}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </Section>
    </SiteShell>
  );
}

function ElectionNotice({ stage }: { stage: Stage | null | undefined }) {
  if (!stage || stage.stage === "none") {
    return (
      <div className="inline-flex flex-col items-start gap-1 rounded-xl border border-primary-foreground/20 bg-primary-foreground/5 px-4 py-3 text-sm">
        <span className="font-medium">No active election</span>
        <span className="text-xs text-primary-foreground/70">
          NAPHSIEC will announce the next election here.
        </span>
      </div>
    );
  }

  const copy: Record<string, { label: string; detail: string; target: string | null }> = {
    registration: {
      label: "Voter registration is open",
      detail: stage.election_title ?? "Registration ongoing",
      target: stage.registration_end_at,
    },
    voting: {
      label: "Voting is live now",
      detail: stage.election_title ?? "Election ongoing",
      target: stage.voting_end_at,
    },
    upcoming: {
      label: `Upcoming: ${stage.election_title ?? "Election"}`,
      detail: "Watch this space for registration",
      target: null,
    },
    concluded: {
      label: "Voting has concluded",
      detail: "Results will be announced shortly",
      target: null,
    },
    results: {
      label: "Results published",
      detail: stage.election_title ?? "Election results available",
      target: null,
    },
  };
  const c = copy[stage.stage];
  if (!c) return null;

  return (
    <Link
      to="/elections"
      className="inline-flex flex-col items-start gap-1.5 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm transition-colors hover:bg-gold/15"
    >
      <span className="inline-flex items-center gap-2 font-medium text-gold">
        {stage.stage === "results" ? (
          <Trophy className="h-4 w-4" />
        ) : (
          <Clock className="h-4 w-4" />
        )}
        {c.label}
      </span>
      <span className="text-xs text-primary-foreground/75">{c.detail}</span>
      {c.target && (
        <span className="text-xs text-primary-foreground/60">
          Closes {new Date(c.target).toLocaleString()}
        </span>
      )}
      <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-gold">
        Open election portal <ArrowRight className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}
