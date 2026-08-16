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
  Sparkles,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import logoUrl from "@/assets/naphs-logo.png";

const sealUrl = logoUrl;
import { SiteShell, Section, PersonCard, Reveal } from "@/components/site-shell";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchList,
  fetchCurrentSession,
  type ExecutiveRow,
  type EventRow,
  type LibraryRow,
  type ResearchRow,
  type AlumniRow,
  type AchievementRow,
} from "@/lib/portal-content";
import {
  NAPHS,
  MISSION,
  VISION,
  DEPARTMENT_OVERVIEW,
  CURRENT_SESSION,
  DIGITAL_CREDIT,
  PAST_ADMINISTRATIONS,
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

  const { data: session } = useQuery({
    queryKey: ["current-session"],
    queryFn: fetchCurrentSession,
  });
  const { data: excos } = useQuery({
    queryKey: ["home-excos"],
    queryFn: () => fetchList<ExecutiveRow>("executives", "display_order", true, 6),
  });
  const { data: events } = useQuery({
    queryKey: ["home-events"],
    queryFn: () => fetchList<EventRow>("events", "start_at", false, 3),
  });
  const { data: research } = useQuery({
    queryKey: ["home-research"],
    queryFn: () => fetchList<ResearchRow>("research_items", "created_at", false, 3),
  });
  const { data: library } = useQuery({
    queryKey: ["home-library"],
    queryFn: () => fetchList<LibraryRow>("library_items", "created_at", false, 6),
  });
  const { data: alumni } = useQuery({
    queryKey: ["home-alumni"],
    queryFn: () => fetchList<AlumniRow>("alumni", "created_at", false, 3),
  });
  const { data: achievements } = useQuery({
    queryKey: ["home-achievements"],
    queryFn: () => fetchList<AchievementRow>("achievements", "created_at", false, 4),
  });

  const sessionLabel = session ?? CURRENT_SESSION;
  const ukLeader =
    PAST_ADMINISTRATIONS.find((a) => a.session === DIGITAL_CREDIT.session) ??
    PAST_ADMINISTRATIONS[PAST_ADMINISTRATIONS.length - 1]!;

  return (
    <SiteShell>
      {/* Hero */}
      <section className="px-3 pb-4 pt-3 sm:px-4 md:px-6 md:pb-8 md:pt-5">
        <div className="container-page overflow-hidden rounded-3xl bg-hero-gradient text-primary-foreground shadow-elevated">
          <div className="grid items-stretch lg:grid-cols-[0.85fr_1.15fr]">
            {/* Visual panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex min-h-[240px] items-center justify-center overflow-hidden p-8 sm:min-h-[300px] lg:min-h-[560px]"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-50"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 30% 25%, var(--color-brand) 0, transparent 58%), radial-gradient(circle at 78% 88%, var(--color-gold) 0, transparent 52%)",
                }}
                aria-hidden
              />
              <motion.img
                src={sealUrl}
                alt="Nigerian Association of Public Health Students, Al-Hikmah University Chapter seal"
                width={320}
                height={320}
                fetchPriority="high"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10 w-40 drop-shadow-2xl sm:w-52 lg:w-72"
              />
            </motion.div>

            {/* Copy panel */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex flex-col justify-center gap-5 p-6 sm:p-9 lg:p-14"
            >
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-medium text-gold sm:text-xs">
                <ShieldCheck className="h-3.5 w-3.5" /> {sessionLabel} Session
              </span>
              <h1 className="font-display text-3xl font-semibold leading-[1.06] sm:text-4xl lg:text-6xl">
                Welcome to
                <br />
                <span className="bg-gradient-to-r from-brand-glow to-gold bg-clip-text text-transparent">
                  NAPHS Digital
                </span>
              </h1>
              <p className="max-w-lg text-sm text-primary-foreground/80 sm:text-base lg:text-lg">
                Nigerian Association of Public Health Students — advancing our community&rsquo;s
                health through knowledge, service and leadership.
              </p>
              <p className="font-display text-sm italic text-gold">
                &ldquo;Communi Nostra Salute Sollicita&rdquo;
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  to="/elections"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-foreground px-5 py-3 text-sm font-semibold text-primary transition-transform hover:scale-[1.02]"
                >
                  <Vote className="h-4 w-4" /> NAPHSIEC Election Portal
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-primary-foreground/25 bg-primary-foreground/5 px-5 py-3 text-sm font-medium transition-colors hover:bg-primary-foreground/15"
                >
                  About NAPHS <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-primary-foreground/15 pt-5 sm:gap-4 sm:pt-6">
                {[
                  { value: "100–500", label: "Levels served" },
                  { value: String(excos?.length ?? 5), label: "Council members" },
                  { value: String(library?.length ?? 0), label: "Library resources" },
                ].map((s, i) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.25 + i * 0.08 }}
                  >
                    <p className="font-display text-xl font-semibold text-brand-glow sm:text-2xl lg:text-3xl">
                      {s.value}
                    </p>
                    <p className="mt-1 text-[10px] uppercase tracking-wider text-primary-foreground/60 sm:text-[11px]">
                      {s.label}
                    </p>
                  </motion.div>
                ))}
              </div>

              <div>
                {isLoading ? (
                  <Skeleton className="h-20 w-full max-w-md rounded-xl" />
                ) : (
                  <ElectionNotice stage={stage} />
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* About */}
      <Section
        eyebrow="About NAPHS"
        title="A student body built on integrity, service and excellence"
        description={NAPHS.tagline}
      >
        <div className="grid gap-5 md:grid-cols-2">
          {[
            { h: "Our mission", b: MISSION },
            { h: "Our vision", b: VISION },
          ].map((c, i) => (
            <Reveal key={c.h} delay={i * 0.08}>
              <article className="h-full rounded-2xl border bg-card p-6 shadow-soft">
                <h3 className="font-display text-lg font-semibold">{c.h}</h3>
                <p className="mt-3 text-sm text-muted-foreground">{c.b}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-4">
          <Link
            to="/about"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
          >
            Read our full history and objectives <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/leadership"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
          >
            Meet our leadership <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Section>

      {/* Digital ecosystem credit */}
      <Section
        eyebrow="Digital ecosystem"
        title={`Delivered by the ${DIGITAL_CREDIT.administration}`}
        description={DIGITAL_CREDIT.body}
      >
        <Reveal>
          <div className="grid gap-6 rounded-3xl border bg-card p-6 shadow-soft sm:grid-cols-[auto_1fr] sm:p-8">
            <img
              src={ukLeader.photo}
              alt={`${ukLeader.name}, President, ${ukLeader.session} session`}
              loading="lazy"
              className="mx-auto h-32 w-32 rounded-2xl object-cover ring-4 ring-gold/30 sm:mx-0"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
                {DIGITAL_CREDIT.session} session
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold">{DIGITAL_CREDIT.president}</h3>
              <p className="text-sm text-muted-foreground">
                President, NAPHS Al-Hikmah University Chapter
              </p>
              <p className="mt-4 text-sm text-muted-foreground">{ukLeader.summary}</p>
              <Link
                to="/leadership"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
              >
                See every administration and its legacy <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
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
          ].map((f, i) => (
            <Reveal key={f.label} delay={i * 0.06}>
              <div className="h-full rounded-2xl border bg-card p-5 shadow-soft">
                <f.icon className="h-5 w-5 text-brand" />
                <p className="mt-4 font-medium">{f.label}</p>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Link
          to="/department"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          Explore the department <ArrowRight className="h-4 w-4" />
        </Link>
      </Section>

      {/* Excos — from database */}
      <Section
        eyebrow="Leadership"
        title="Meet the Excos"
        description={`Executive Council for the ${sessionLabel} academic session.`}
      >
        {excos && excos.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {excos.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.05}>
                <PersonCard
                  name={p.full_name}
                  role={p.role_title}
                  session={p.session_label ?? undefined}
                  photoUrl={p.photo_url}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <PendingNote body="Executive profiles will appear here once published by the Executive Administration." />
        )}
        <Link
          to="/leadership"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          View all councils and past leaders <ArrowRight className="h-4 w-4" />
        </Link>
      </Section>

      {/* Events / news — from database */}
      <Section muted eyebrow="Events & news" title="What's happening at NAPHS">
        {events && events.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-3">
            {events.map((n, i) => (
              <Reveal key={n.id} delay={i * 0.06}>
                <article className="flex h-full flex-col rounded-2xl border bg-card p-6 shadow-soft">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Newspaper className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{n.category ?? "Update"}</span>
                    {n.start_at && (
                      <>
                        <span aria-hidden>·</span>
                        <time dateTime={n.start_at}>
                          {new Date(n.start_at).toLocaleDateString("en-GB")}
                        </time>
                      </>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-base font-semibold leading-snug">
                    {n.title}
                  </h3>
                  <p className="mt-2 line-clamp-4 text-sm text-muted-foreground">{n.description}</p>
                  {n.venue && <p className="mt-3 text-xs text-muted-foreground">📍 {n.venue}</p>}
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <PendingNote body="Upcoming events and announcements published by the executives will show up here." />
        )}
        <Link
          to="/events"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          See all events <ArrowRight className="h-4 w-4" />
        </Link>
      </Section>

      {/* Research — from database */}
      <Section
        eyebrow="Research spotlight"
        title="Student research from our repository"
        description="Final-year projects, seminar papers and publications by NAPHS members."
      >
        {research && research.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-3">
            {research.map((r, i) => (
              <Reveal key={r.id} delay={i * 0.06}>
                <article className="flex h-full flex-col rounded-2xl border bg-card p-6 shadow-soft">
                  <FlaskConical className="h-5 w-5 text-brand" />
                  <h3 className="mt-4 font-display text-base font-semibold leading-snug">
                    {r.title}
                  </h3>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {[r.author, r.supervisor && `supervised by ${r.supervisor}`, r.session_label]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="mt-3 line-clamp-5 text-sm text-muted-foreground">{r.abstract}</p>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <PendingNote body="Approved research entries will be listed here." />
        )}
        <Link
          to="/research"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          Open the research repository <ArrowRight className="h-4 w-4" />
        </Link>
      </Section>

      {/* Library — from database */}
      <Section
        muted
        eyebrow="Digital library"
        title="Course materials, level by level"
        description="A searchable archive of lecture notes, slides and reference material for every level."
      >
        {library && library.length > 0 ? (
          <Reveal>
            <div className="overflow-x-auto rounded-2xl border bg-card shadow-soft">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Level</th>
                    <th className="px-4 py-3 font-medium">Course</th>
                    <th className="px-4 py-3 font-medium">Title</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {library.map((l) => (
                    <tr key={l.id} className="border-t">
                      <td className="px-4 py-3 text-muted-foreground">{l.level ?? "—"}</td>
                      <td className="px-4 py-3 font-medium">{l.course_code ?? "—"}</td>
                      <td className="px-4 py-3">{l.title}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-medium text-brand">
                          <BookOpen className="h-3 w-3" /> {l.category ?? "Resource"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        ) : (
          <PendingNote body="Library resources uploaded by the executives will appear here." />
        )}
        <Link
          to="/library"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          Browse the digital library <ArrowRight className="h-4 w-4" />
        </Link>
      </Section>

      {/* Alumni — from database */}
      <Section eyebrow="Alumni spotlight" title="Where our graduates are making impact">
        {alumni && alumni.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-3">
            {alumni.map((a, i) => (
              <Reveal key={a.id} delay={i * 0.06}>
                <PersonCard
                  name={a.full_name}
                  role={
                    [
                      a.position,
                      a.organization,
                      a.graduation_year && `Class of ${a.graduation_year}`,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Alumnus"
                  }
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <PendingNote body="Alumni profiles will be featured here." />
        )}
        <Link
          to="/alumni"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          Visit the alumni network <ArrowRight className="h-4 w-4" />
        </Link>
      </Section>

      {/* Achievements — from database */}
      <Section
        muted
        eyebrow="Achievements"
        title="Milestones worth celebrating"
        description="Awards, recognitions and outreach impact recorded by the association."
      >
        {achievements && achievements.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {achievements.map((h, i) => (
              <Reveal key={h.id} delay={i * 0.06}>
                <div className="h-full rounded-2xl border bg-card p-5 shadow-soft">
                  <Sparkles className="h-5 w-5 text-gold" />
                  <p className="mt-4 font-medium">{h.title}</p>
                  {h.year && <p className="mt-1 text-xs text-brand">{h.year}</p>}
                  <p className="mt-1.5 line-clamp-4 text-sm text-muted-foreground">
                    {h.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        ) : (
          <PendingNote body="Recorded achievements will be showcased here." />
        )}
      </Section>

      {/* Quick links */}
      <Section eyebrow="Quick links" title="Jump straight to what you need">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { to: "/elections", label: "NAPHSIEC Election Portal", icon: Vote },
            { to: "/about", label: "About NAPHS", icon: ShieldCheck },
            { to: "/department", label: "Department & Staff", icon: Building2 },
            { to: "/leadership", label: "Leadership & Councils", icon: Users },
            { to: "/library", label: "Digital Library", icon: BookOpen },
            { to: "/research", label: "Research Repository", icon: FlaskConical },
            { to: "/events", label: "Events & Activities", icon: CalendarDays },
            { to: "/alumni", label: "Alumni Network", icon: GraduationCap },
            { to: "/dashboard", label: "Student Dashboard", icon: GraduationCap },
          ].map((q, i) => (
            <Reveal key={q.to + q.label} delay={i * 0.04}>
              <Link
                to={q.to}
                className="group flex items-center justify-between gap-4 rounded-2xl border bg-card px-5 py-4 transition-colors hover:border-brand/40 hover:bg-accent/40"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <q.icon className="h-4 w-4 shrink-0 text-brand" />
                  <span className="truncate text-sm font-medium">{q.label}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>
    </SiteShell>
  );
}

function PendingNote({ body }: { body: string }) {
  return (
    <div className="rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
      <p className="text-sm text-muted-foreground">{body}</p>
    </div>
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

  const copy: Record<string, { label: string; detail: string }> = {
    registration: {
      label: "Voter registration is open",
      detail: stage.election_title ?? "Registration ongoing",
    },
    voting: {
      label: "Voting is live now",
      detail: stage.election_title ?? "Election ongoing",
    },
    upcoming: {
      label: `Upcoming: ${stage.election_title ?? "Election"}`,
      detail: "Watch this space for registration",
    },
    concluded: {
      label: "Voting has concluded",
      detail: "Results will be announced shortly",
    },
  };
  // Published results are intentionally not surfaced in the hero notice.
  if (stage.stage === "results") return null;
  const c = copy[stage.stage];
  if (!c) return null;

  return (
    <Link
      to="/elections"
      className="inline-flex flex-col items-start gap-1.5 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm transition-colors hover:bg-gold/15"
    >
      <span className="inline-flex items-center gap-2 font-medium text-gold">
        <Clock className="h-4 w-4" />
        {c.label}
      </span>
      <span className="text-xs text-primary-foreground/75">{c.detail}</span>
    </Link>
  );
}
