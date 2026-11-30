import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Vote,
  BookOpen,
  FlaskConical,
  Users,
  GraduationCap,
  Building2,
  Sparkles,
  Menu,
  X,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import logoUrl from "@/assets/naphs-logo.png";
import homeHeroAsset from "@/assets/naphs-home-hero.jpg";

const sealUrl = logoUrl;
import { SiteFooter } from "@/components/site-footer";
import {
  IntroSection,
  FeaturesSection,
  ExecutivesPreview,
  SessionCountdown,
  EventsPreview,
  NewsletterPreview,
  OfficialLinks,
  CTASection,
} from "@/components/home/home-sections";
import { Section, PersonCard, Reveal } from "@/components/site-shell";
import {
  fetchList,
  fetchCurrentSession,
  type ExecutiveRow,
  type EventRow,
  type LibraryRow,
  type ResearchRow,
  type AlumniRow,
  type AchievementRow,
  type NewsletterRow,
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

const HOME_NAV = [
  { to: "/", label: "Home", exact: true },
  { to: "/about", label: "About" },
  { to: "/leadership", label: "Team" },
  { to: "/events", label: "Events" },
  { to: "/research", label: "Research" },
  { to: "/library", label: "Resources" },
] as const;

function HomeHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-4 z-40 mx-auto mt-4 w-[calc(100%-1.5rem)] max-w-6xl">
      <div className="relative">
        <div className="flex h-16 items-center justify-between gap-3 rounded-2xl border bg-card/95 px-3 shadow-soft backdrop-blur sm:px-5">
          <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2.5" aria-label="NAPHS Al-Hikmah home">
            <img
              src={sealUrl}
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full object-contain"
            />
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="font-display text-sm font-bold text-foreground">NAPHS</span>
              <span className="text-[10px] text-muted-foreground">Al-Hikmah Chapter</span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
            {HOME_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "bg-brand text-brand-foreground" }}
                className="whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              to="/elections"
              className="hidden items-center gap-1.5 rounded-full bg-brand px-3 py-2 text-xs font-semibold text-brand-foreground transition-colors hover:bg-brand/90 xl:inline-flex"
            >
              <Vote className="h-3.5 w-3.5" />
              Election Portal
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
            </Link>
            <Link
              to="/auth"
              search={{ mode: "login" }}
              className="hidden rounded-full px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:inline-flex"
            >
              Sign In
            </Link>
            <Link
              to="/auth"
              search={{ mode: "register" }}
              className="hidden items-center gap-2 rounded-full bg-brand px-3.5 py-2.5 text-xs font-semibold text-brand-foreground shadow-soft transition-transform hover:-translate-y-0.5 md:inline-flex"
            >
              Join NAPHS <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={open}
              aria-controls="home-mobile-navigation"
              onClick={() => setOpen((current) => !current)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border text-foreground transition-colors hover:bg-muted lg:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {open && (
          <nav
            id="home-mobile-navigation"
            aria-label="Mobile navigation"
            className="absolute inset-x-0 top-full mt-2 grid gap-1 rounded-2xl border bg-card p-2 shadow-elevated lg:hidden"
          >
            {HOME_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "bg-brand text-brand-foreground" }}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-1 grid grid-cols-2 gap-2 border-t pt-2">
              <Link
                to="/elections"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-3 py-2.5 text-xs font-semibold text-brand-foreground"
              >
                <Vote className="h-3.5 w-3.5" /> Elections
              </Link>
              <Link
                to="/auth"
                search={{ mode: "login" }}
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center rounded-xl border px-3 py-2.5 text-xs font-semibold text-foreground"
              >
                Sign in
              </Link>
              <Link
                to="/auth"
                search={{ mode: "register" }}
                onClick={() => setOpen(false)}
                className="col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-3 py-2.5 text-xs font-semibold text-brand-foreground"
              >
                Join NAPHS <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

function HomePage() {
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
    queryFn: () => fetchList<EventRow>("events", "start_at", false, 12),
  });
  const { data: newsletters } = useQuery({
    queryKey: ["home-newsletters"],
    queryFn: () => fetchList<NewsletterRow>("newsletters", "published_date", false, 4),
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
    PAST_ADMINISTRATIONS.at(-1);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <HomeHeader />
      <main className="flex-1">
      {/* Hero */}
      <section className="px-3 pb-4 pt-5 sm:px-4 md:px-6 md:pb-6">
        <div className="relative mx-auto grid min-h-[720px] overflow-hidden rounded-[30px] bg-home-hero text-primary-foreground shadow-elevated md:min-h-[calc(100svh-104px)] md:grid-cols-[0.9fr_1.1fr]">
          <div className="absolute inset-x-0 top-0 h-[54%] md:inset-y-0 md:right-auto md:h-auto md:w-[57%]">
            <img
              src={homeHeroAsset}
              alt="Students of Al-Hikmah University gathered outdoors for a chapter photograph"
              width={648}
              height={706}
              fetchPriority="high"
              className="h-full w-full object-cover object-center md:object-top"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-home-hero-solid/35 to-home-hero-solid md:bg-gradient-to-r md:from-transparent md:via-home-hero-solid/15 md:to-home-hero-solid"
              aria-hidden="true"
            />
            <span className="absolute left-5 top-5 z-10 rounded-full border border-background/70 bg-background/85 px-3.5 py-2 text-[10px] font-bold uppercase text-foreground sm:left-7 sm:top-7 sm:text-[11px]">
              Al-Hikmah University Chapter
            </span>
          </div>

          <div
            className="relative z-10 col-start-1 flex min-h-[720px] flex-col justify-end gap-3 px-6 pb-6 pt-[330px] sm:gap-4 sm:px-10 sm:pb-10 md:col-start-2 md:min-h-0 md:justify-center md:gap-5 md:px-8 md:py-12 lg:px-12 xl:px-16"
          >
            <h1 className="font-display text-4xl font-bold leading-[0.98] sm:text-5xl lg:text-5xl xl:text-6xl 2xl:text-7xl">
              Welcome to <span className="text-home-accent">NAPHS</span>
              <span className="block text-home-accent">Digital</span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-primary-foreground/80 sm:text-base lg:text-lg">
              Nigerian Association of Public Health Students — advancing our community&rsquo;s health
              through <span className="font-semibold text-home-accent">knowledge, service and leadership.</span>
            </p>
            <p className="font-display text-sm italic text-home-accent sm:text-base">
              &ldquo;{NAPHS.tagline}&rdquo;
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                to="/auth"
                search={{ mode: "register" }}
                className="inline-flex min-h-11 items-center justify-between gap-4 rounded-full bg-primary-foreground px-5 py-2.5 text-sm font-semibold text-home-hero-solid transition-transform hover:-translate-y-0.5 sm:min-h-12 sm:py-3 sm:min-w-52 sm:px-6"
              >
                Join the Digital Era <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/auth"
                search={{ mode: "login" }}
                className="inline-flex min-h-11 items-center justify-center gap-3 rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/15 sm:min-h-12 sm:py-3"
              >
                <Vote className="h-4 w-4" /> Sign In to Portal
              </Link>
            </div>

            <div className="mt-1 grid grid-cols-3 gap-2 border-t border-primary-foreground/15 pt-3 sm:mt-2 sm:gap-5 sm:pt-5">
              {[
                { value: String(excos?.length ?? 0), label: "Council profiles" },
                { value: String(research?.length ?? 0), label: "Research projects" },
                { value: String(library?.length ?? 0), label: "Library resources" },
              ].map((stat) => (
                <div
                  key={stat.label}
                >
                  <p className="font-display text-xl font-bold sm:text-2xl lg:text-3xl">{stat.value}</p>
                  <p className="mt-1 max-w-24 text-[10px] leading-tight text-primary-foreground/65 sm:text-xs">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/events"
            aria-label="Explore NAPHS events"
            title="Explore NAPHS events"
            className="absolute bottom-5 right-5 z-20 hidden h-12 w-12 place-items-center rounded-full bg-primary-foreground text-home-hero-solid shadow-soft transition-transform hover:-translate-y-0.5 md:grid"
          >
            <ArrowUpRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <EventsPreview events={events} />

      <IntroSection />
      <FeaturesSection />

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
          {ukLeader && (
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
          )}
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

      <ExecutivesPreview excos={excos} sessionLabel={sessionLabel} />
      <SessionCountdown />
      
      <NewsletterPreview newsletters={newsletters} />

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

      <OfficialLinks />
      <CTASection />
      </main>
      <SiteFooter />
    </div>
  );
}

function PendingNote({ body }: { body: string }) {
  return (
    <div className="rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
      <p className="text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

