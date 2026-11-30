
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Quote, Trophy } from "lucide-react";

import {
  SiteShell,
  PageHero,
  Section,
  Reveal,
  EmptyState,
} from "@/components/site-shell";

import {
  CURRENT_SESSION,
  PAST_PRESIDENTS,
  PAST_SENATE_PRESIDENTS,
  PAST_ADMINISTRATIONS,
} from "@/data/naphs-content";

import {
  fetchCurrentSession,
  fetchList,
  normalizeLeadershipCategory,
  type ExecutiveRow,
} from "@/lib/portal-content";

export const Route = createFileRoute("/leadership")({
  head: () => ({
    meta: [
      {
        title:
          "NAPHS Leadership — Executive, Legislative & Electoral Councils",
      },
      {
        name: "description",
        content:
          "Current NAPHS Executive Council, Legislative Council and NAPHSIEC electoral committee, plus past presidents and senate presidents by academic session.",
      },
      {
        property: "og:title",
        content: "NAPHS Leadership",
      },
      {
        property: "og:description",
        content:
          "Executive, legislative and electoral leadership of NAPHS Al-Hikmah.",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        property: "og:url",
        content: "/leadership",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
    ],
    links: [
      {
        rel: "canonical",
        href: "/leadership",
      },
    ],
  }),
  component: LeadershipPage,
});

/* =====================================================
   LEADERSHIP PAGE
===================================================== */

function LeadershipPage() {
  const {
    data: leaders = [],
    isLoading: leadersLoading,
    isError: leadersError,
  } = useQuery({
    queryKey: ["leadership-records"],
    queryFn: () =>
      fetchList<ExecutiveRow>(
        "executives",
        "display_order",
        true,
        500
      ),
  });

  const {
    data: savedSession,
    isLoading: sessionLoading,
  } = useQuery({
    queryKey: ["current-session"],
    queryFn: fetchCurrentSession,
  });

  const session = (
    savedSession ??
    (sessionLoading ? "" : CURRENT_SESSION)
  ).trim();

  const sessionLabel = session || "current";

  const currentLeaders = leaders.filter(
    (person) => person.session_label?.trim() === session
  );

  const loading = leadersLoading || sessionLoading;

  return (
    <SiteShell>
      {/* Page Hero */}

      <PageHero
        eyebrow="Leadership"
        title="The people serving NAPHS"
        subtitle={`Executive, legislative and electoral arms for the ${sessionLabel} academic session, with an archive of past leaders.`}
      />

      {/* Executive Council */}

      <RosterSection
        title="Current Executive Council"
        eyebrow="Executive arm"
        session={sessionLabel}
        loading={loading}
        error={leadersError}
        records={currentLeaders.filter(
          (person) =>
            normalizeLeadershipCategory(person.category) ===
            "executive"
        )}
      />

      {/* Legislative Council */}

      <RosterSection
        muted
        eyebrow="Legislative arm"
        title="Current Legislative Council"
        session={sessionLabel}
        loading={loading}
        error={leadersError}
        records={currentLeaders.filter(
          (person) =>
            normalizeLeadershipCategory(person.category) ===
            "legislative"
        )}
      />

      {/* Electoral Committee */}

      <RosterSection
        eyebrow="Electoral body"
        title="Independent Electoral Committee (NAPHSIEC)"
        description="Members responsible for conducting credible, transparent and democratic elections."
        session={sessionLabel}
        loading={loading}
        error={leadersError}
        records={currentLeaders.filter(
          (person) =>
            normalizeLeadershipCategory(person.category) ===
            "electoral"
        )}
      />

      {/* Past Administrations */}

      <Section
        muted
        eyebrow="Administration archive"
        title="Past administrations and their legacies"
        description="From the founding of the chapter in 2021 to the digital era — the presidents who built NAPHS Al-Hikmah."
      >
        <div className="space-y-6">
          {PAST_ADMINISTRATIONS.map((administration, i) => (
            <Reveal
              key={administration.session}
              delay={Math.min(i, 4) * 0.06}
            >
              <LeadershipCard
                name={administration.name}
                role={administration.role}
                session={administration.session}
                photo={administration.photo}
                summary={administration.summary}
                achievements={administration.achievements}
                statement={administration.statement}
              />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Past Presidents */}

      <Section
        eyebrow="Executive leadership archive"
        title="Past presidents"
        description="Honouring the leaders who have served and contributed to the growth of NAPHS Al-Hikmah University Chapter."
      >
        <div className="grid gap-5 lg:grid-cols-2">
          {PAST_PRESIDENTS.map((president, i) => (
            <Reveal
              key={`${president.name}-${president.session}`}
              delay={Math.min(i, 4) * 0.06}
            >
              <LeadershipCard
                name={president.name}
                role={president.role}
                session={president.session}
                photo={
                  PAST_ADMINISTRATIONS.find(
                    (administration) =>
                      administration.session ===
                        president.session &&
                      administration.name === president.name
                  )?.photo
                }
              />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Past Senate Presidents */}

      <Section
        muted
        eyebrow="Legislative leadership archive"
        title="Past senate presidents"
        description="Recognising the leaders who have championed student representation, legislative excellence and accountability."
      >
        <div className="grid gap-5 lg:grid-cols-2">
          {PAST_SENATE_PRESIDENTS.map((president, i) => (
            <Reveal
              key={`${president.name}-${president.session}`}
              delay={Math.min(i, 4) * 0.06}
            >
              <LeadershipCard
                name={president.name}
                role={president.role}
                session={president.session}
              />
            </Reveal>
          ))}
        </div>
      </Section>
    </SiteShell>
  );
}

/* =====================================================
   REUSABLE LEADERSHIP CARD
===================================================== */

type LeadershipCardProps = {
  name: string;
  role: string;
  session: string;
  photo?: string | null;
  summary?: string | null;
  achievements?: readonly string[];
  statement?: string | null;
};

function LeadershipCard({
  name,
  role,
  session,
  photo,
  summary,
  achievements,
  statement,
}: LeadershipCardProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <article className="grid h-full gap-6 rounded-3xl border bg-card p-6 shadow-soft transition-shadow duration-300 hover:shadow-md sm:grid-cols-[auto_1fr] sm:p-8">

      {/* Profile Photograph */}

      <div className="flex justify-center sm:justify-start">
        {photo ? (
          <img
            src={photo}
            alt={`${name}, ${role}, ${session} session`}
            loading="lazy"
            className="h-32 w-32 shrink-0 rounded-2xl object-cover object-top ring-4 ring-gold/30"
          />
        ) : (
          <div
            aria-hidden="true"
            className="grid h-32 w-32 shrink-0 place-items-center rounded-2xl bg-brand/10 font-display text-3xl font-semibold text-brand ring-4 ring-gold/30"
          >
            {initials}
          </div>
        )}
      </div>

      {/* Leadership Information */}

      <div className="min-w-0 text-center sm:text-left">

        {/* Academic Session */}

        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
          {session} session
        </p>

        {/* Full Name */}

        <h3 className="mt-2 break-words font-display text-lg font-semibold leading-snug">
          {name}
        </h3>

        {/* Leadership Position */}

        <p className="mt-1 text-sm text-muted-foreground">
          {role}
        </p>

        {/* Association */}

        <p className="mt-1 text-xs text-muted-foreground">
          NAPHS Al-Hikmah University Chapter
        </p>

        {/* Biography or Administration Summary */}

        {summary && (
          <p className="mt-4 text-left text-sm leading-relaxed text-muted-foreground">
            {summary}
          </p>
        )}

        {/* Administration Achievements */}

        {achievements && achievements.length > 0 && (
          <div className="mt-5 border-t pt-5 text-left">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-brand">
              Key achievements
            </h4>

            <ul className="grid gap-3 md:grid-cols-2">
              {achievements.map((achievement, i) => (
                <li
                  key={`${achievement}-${i}`}
                  className="flex items-start gap-2.5 text-sm"
                >
                  <Trophy
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                  />

                  <span className="leading-relaxed text-muted-foreground">
                    {achievement}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Leadership Statement */}

        {statement && (
          <blockquote className="mt-5 flex gap-3 rounded-2xl bg-muted/60 p-4 text-left text-sm italic leading-relaxed text-muted-foreground">
            <Quote
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-brand"
            />

            <span>{statement}</span>
          </blockquote>
        )}
      </div>
    </article>
  );
}

/* =====================================================
   CURRENT COUNCIL ROSTER SECTION
===================================================== */

type RosterSectionProps = {
  title: string;
  eyebrow?: string;
  session: string;
  records: ExecutiveRow[];
  loading: boolean;
  error?: boolean;
  description?: string;
  muted?: boolean;
};

function RosterSection({
  title,
  eyebrow,
  session,
  records,
  loading,
  error = false,
  description,
  muted = false,
}: RosterSectionProps) {
  return (
    <Section
      muted={muted}
      eyebrow={eyebrow}
      title={title}
      description={
        description ?? `Leadership for the ${session} academic session.`
      }
    >
      {loading ? (

        /* Loading State */

        <div
          role="status"
          className="grid gap-5 lg:grid-cols-2"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              aria-hidden="true"
              className="grid animate-pulse gap-6 rounded-3xl border bg-card p-6 sm:grid-cols-[auto_1fr] sm:p-8"
            >
              <div className="mx-auto h-32 w-32 rounded-2xl bg-muted sm:mx-0" />

              <div className="space-y-3">
                <div className="h-3 w-24 rounded bg-muted" />
                <div className="h-5 w-3/4 rounded bg-muted" />
                <div className="h-4 w-1/2 rounded bg-muted" />
                <div className="h-4 w-full rounded bg-muted" />
              </div>
            </div>
          ))}

          <span className="sr-only">
            Loading leadership records…
          </span>
        </div>

      ) : error ? (

        /* Error State */

        <EmptyState
          title="Unable to load leadership records"
          body="Leadership records could not be retrieved. Please refresh the page to try again."
        />

      ) : records.length > 0 ? (

        /* Leadership Cards */

        <div className="grid gap-5 lg:grid-cols-2">
          {records.map((person, i) => (
            <Reveal
              key={person.id}
              delay={Math.min(i, 4) * 0.06}
            >
              <LeadershipCard
                name={person.full_name}
                role={person.role_title}
                session={person.session_label ?? session}
                photo={person.photo_url}
                summary={person.bio}
              />
            </Reveal>
          ))}
        </div>

      ) : (

        /* Empty State */

        <EmptyState
          title="No records for this council"
          body={`No ${title.toLowerCase()} members have been published for the ${session} session yet.`}
        />

      )}
    </Section>
  );
}
