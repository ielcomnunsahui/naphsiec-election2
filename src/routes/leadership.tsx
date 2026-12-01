
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "framer-motion";

import {
  Quote,
  Trophy,
  CalendarDays,
  Users,
  RefreshCw,
} from "lucide-react";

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

import { driveImageUrl } from "@/lib/marketplace";

/* =====================================================
   ROUTE CONFIGURATION
===================================================== */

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
          "Current NAPHS Executive Council, Public Health Students Representative Council and NAPHSIEC electoral committee, plus past administrations and leaders by academic session.",
      },
      {
        property: "og:title",
        content: "NAPHS Leadership",
      },
      {
        property: "og:description",
        content:
          "Executive, legislative and electoral leadership of NAPHS Al-Hikmah University Chapter.",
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
   HELPER FUNCTIONS
===================================================== */

/**
 * Normalize academic session labels.
 *
 * Examples:
 * 2025/2026
 * 2025-2026
 * 2025 / 2026
 * 2025/2026 session
 *
 * All become: 2025/2026
 */

function normalizeSession(value?: string | null): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\bacademic\b/g, "")
    .replace(/\bsession\b/g, "")
    .replace(/\s+/g, "")
    .replace(/[-–—]/g, "/");
}

/**
 * Generate initials from a full name.
 */

function getInitials(name?: string | null): string {
  return (
    (name ?? "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "NA"
  );
}

/**
 * Convert Google Drive image URLs.
 * Preserve regular image URLs.
 */

function resolvePhoto(photo?: string | null): string | null {
  const source = photo?.trim();

  if (!source) return null;

  return driveImageUrl(source) ?? source;
}

/* =====================================================
   LEADERSHIP PAGE
===================================================== */

function LeadershipPage() {
  /* Fetch all leadership records */

  const {
    data: leaders = [],
    isLoading: leadersLoading,
    isError: leadersError,
    refetch: refetchLeaders,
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

  /* Fetch the active academic session */

  const {
    data: savedSession,
    isLoading: sessionLoading,
    isError: sessionError,
    refetch: refetchSession,
  } = useQuery({
    queryKey: ["current-session"],
    queryFn: fetchCurrentSession,
  });

  /* Resolve the current session */

  const session =
    savedSession?.trim() ||
    CURRENT_SESSION.trim();

  const sessionLabel = session || "Current";

  const normalizedCurrentSession =
    normalizeSession(session);

  /* Filter records belonging to the active session */

  const currentLeaders = leaders.filter((person) => {
    const personSession = normalizeSession(
      person.session_label
    );

    return (
      normalizedCurrentSession !== "" &&
      personSession === normalizedCurrentSession
    );
  });

  /* Separate the three arms of government */

  const executives = currentLeaders.filter(
    (person) =>
      normalizeLeadershipCategory(person.category) ===
      "executive"
  );

  const legislative = currentLeaders.filter(
    (person) =>
      normalizeLeadershipCategory(person.category) ===
      "legislative"
  );

  const electoral = currentLeaders.filter(
    (person) =>
      normalizeLeadershipCategory(person.category) ===
      "electoral"
  );

  /* Combined loading and error states */

  const loading =
    leadersLoading || sessionLoading;

  const error =
    leadersError || sessionError;

  /* Retry failed requests */

  const retry = () => {
    void refetchLeaders();
    void refetchSession();
  };

  return (
    <SiteShell>

      {/* =========================================
          PAGE HERO
      ========================================= */}

      <PageHero
        eyebrow="Leadership"
        title="The people serving NAPHS"
        subtitle={`Meet the executive, legislative and electoral leaders serving NAPHS Al-Hikmah University Chapter for the ${sessionLabel} academic session.`}
      />

      {/* =========================================
          CURRENT EXECUTIVE COUNCIL
      ========================================= */}

      <RosterSection
        eyebrow="Executive arm"
        title="Current Executive Council"
        description={`Dedicated leaders advancing public health education, student welfare and the association's development during the ${sessionLabel} academic session.`}
        session={sessionLabel}
        records={executives}
        loading={loading}
        error={error}
        onRetry={retry}
      />

      {/* =========================================
          LEGISLATIVE COUNCIL
      ========================================= */}

      <RosterSection
        muted
        eyebrow="Legislative arm"
        title="Public Health Students Representative Council"
        description={`The Public Health Students Representative Council (PHSRC), championing student representation, accountability and legislative excellence for the ${sessionLabel} session.`}
        session={sessionLabel}
        records={legislative}
        loading={loading}
        error={error}
        onRetry={retry}
      />

      {/* =========================================
          ELECTORAL COMMITTEE
      ========================================= */}

      <RosterSection
        eyebrow="Electoral body"
        title="Independent Electoral Committee (NAPHSIEC)"
        description="Members responsible for conducting credible, transparent, independent and democratic elections within the association."
        session={sessionLabel}
        records={electoral}
        loading={loading}
        error={error}
        onRetry={retry}
      />

      {/* =========================================
          PAST ADMINISTRATIONS
      ========================================= */}

      <Section
        muted
        eyebrow="Administration archive"
        title="Past administrations and their legacies"
        description="From the founding of the chapter in 2021 to the digital era — honouring the presidents and administrations that built NAPHS Al-Hikmah."
      >
        <div className="space-y-6">

          {PAST_ADMINISTRATIONS.map(
            (administration, i) => (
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
                  achievements={
                    administration.achievements
                  }
                  statement={administration.statement}
                />
              </Reveal>
            )
          )}

        </div>
      </Section>

      {/* =========================================
          PAST PRESIDENTS
      ========================================= */}

      <Section
        eyebrow="Executive leadership archive"
        title="Past presidents"
        description="Honouring the leaders who have served and contributed to the growth and development of NAPHS Al-Hikmah University Chapter."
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
                      normalizeSession(
                        administration.session
                      ) ===
                        normalizeSession(
                          president.session
                        ) &&
                      administration.name
                        .trim()
                        .toLowerCase() ===
                        president.name
                          .trim()
                          .toLowerCase()
                  )?.photo
                }
              />
            </Reveal>
          ))}

        </div>
      </Section>

      {/* =========================================
          PAST SENATE PRESIDENTS
      ========================================= */}

      <Section
        muted
        eyebrow="Legislative leadership archive"
        title="Past senate presidents"
        description="Recognising the leaders who have championed student representation, legislative excellence and accountability."
      >
        <div className="grid gap-5 lg:grid-cols-2">

          {PAST_SENATE_PRESIDENTS.map(
            (president, i) => (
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
            )
          )}

        </div>
      </Section>

    </SiteShell>
  );
}

/* =====================================================
   CURRENT LEADERSHIP PORTRAIT CARD

   Matches the homepage executive preview design.
===================================================== */

type ExecutivePortraitCardProps = {
  person: ExecutiveRow;
  session: string;
};

function ExecutivePortraitCard({
  person,
  session,
}: ExecutivePortraitCardProps) {
  const name =
    person.full_name?.trim() || "Executive Member";

  const role =
    person.role_title?.trim() || "Member";

  const photo = resolvePhoto(person.photo_url);

  const initials = getInitials(name);

  const [failedPhoto, setFailedPhoto] =
    useState<string | null>(null);

  const showPhoto =
    photo !== null && failedPhoto !== photo;

  return (
    <article className="overlay-card group relative isolate block aspect-[3/4] w-full overflow-hidden rounded-2xl bg-primary">

      {/* =========================================
          FALLBACK BACKGROUND
      ========================================= */}

      <div
        aria-hidden="true"
        className="absolute inset-0 grid place-items-center bg-gradient-to-br from-brand/60 to-primary"
      >
        <span className="font-display text-5xl font-bold text-primary-foreground/50">
          {initials}
        </span>
      </div>

      {/* =========================================
          EXECUTIVE PHOTOGRAPH
      ========================================= */}

      {showPhoto && photo && (
        <img
          src={photo}
          alt={`${name}, ${role}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedPhoto(photo)}
          className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-110"
        />
      )}

      {/* =========================================
          DARK GRADIENT OVERLAY
      ========================================= */}

      <div
        aria-hidden="true"
        className="overlay-gradient pointer-events-none absolute inset-0"
      />

      {/* =========================================
          EXECUTIVE DETAILS
      ========================================= */}

      <div className="overlay-content">

        {/* Position badge */}

        <div>
          <span className="tag-badge max-w-full whitespace-normal">
            {role}
          </span>
        </div>

        {/* Executive information */}

        <div className="min-w-0">

          <h3 className="mb-1 break-words font-display text-lg font-bold leading-tight tracking-tight">
            {name}
          </h3>

          <p className="flex items-center gap-1.5 text-xs text-primary-foreground/70">

            <CalendarDays
              aria-hidden="true"
              className="h-3 w-3 shrink-0"
            />

            {person.session_label?.trim() || session} session

          </p>

        </div>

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
  onRetry?: () => void;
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
  onRetry,
}: RosterSectionProps) {
  return (
    <Section
      muted={muted}
      eyebrow={eyebrow}
      title={title}
      description={
        description ??
        `Leadership for the ${session} academic session.`
      }
    >

      {loading ? (

        /* =====================================
           LOADING SKELETONS
        ===================================== */

        <div
          role="status"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4"
        >

          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              aria-hidden="true"
              className="relative aspect-[3/4] animate-pulse overflow-hidden rounded-2xl border bg-muted"
            >

              <div className="absolute inset-0 grid place-items-center">

                <Users className="h-16 w-16 text-muted-foreground/15" />

              </div>

              <div className="absolute inset-x-0 bottom-0 space-y-3 p-5">

                <div className="h-6 w-24 rounded-full bg-background/60" />

                <div className="h-5 w-3/4 rounded bg-background/60" />

                <div className="h-3 w-1/2 rounded bg-background/60" />

              </div>

            </div>
          ))}

          <span className="sr-only">
            Loading leadership records…
          </span>

        </div>

      ) : error ? (

        /* =====================================
           ERROR STATE
        ===================================== */

        <div className="space-y-4">

          <EmptyState
            title="Unable to load leadership records"
            body="Leadership records could not be retrieved. Please try again."
          />

          {onRetry && (
            <div className="text-center">

              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 rounded-full border bg-background px-6 py-3 text-sm font-semibold transition-colors hover:border-brand/40 hover:bg-accent"
              >

                <RefreshCw className="h-4 w-4" />

                Try Again

              </button>

            </div>
          )}

        </div>

      ) : records.length > 0 ? (

        /* =====================================
           LEADERSHIP PORTRAIT CARDS
        ===================================== */

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">

          {records.map((person) => (
            <motion.div
              key={person.id}
              initial={false}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25 }}
              className="min-w-0"
            >

              <ExecutivePortraitCard
                person={person}
                session={session}
              />

            </motion.div>
          ))}

        </div>

      ) : (

        /* =====================================
           EMPTY STATE
        ===================================== */

        <EmptyState
          title="No records for this council"
          body={`No ${title.toLowerCase()} members have been published for the ${session} session yet.`}
        />

      )}

    </Section>
  );
}

/* =====================================================
   HISTORICAL LEADERSHIP CARD

   Used for past administrations, past presidents
   and past senate presidents.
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
  const initials = getInitials(name);

  const imageSource = resolvePhoto(photo);

  const [failedPhoto, setFailedPhoto] =
    useState<string | null>(null);

  const showPhoto =
    imageSource !== null &&
    failedPhoto !== imageSource;

  return (
    <article className="grid h-full gap-6 rounded-3xl border bg-card p-6 shadow-soft transition-shadow duration-300 hover:shadow-md sm:grid-cols-[auto_1fr] sm:p-8">

      {/* =========================================
          PROFILE PHOTOGRAPH
      ========================================= */}

      <div className="flex justify-center sm:justify-start">

        {showPhoto && imageSource ? (

          <img
            src={imageSource}
            alt={`${name}, ${role}, ${session} session`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailedPhoto(imageSource)}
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

      {/* =========================================
          LEADERSHIP INFORMATION
      ========================================= */}

      <div className="min-w-0 text-center sm:text-left">

        {/* Academic session */}

        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
          {session} session
        </p>

        {/* Full name */}

        <h3 className="mt-2 break-words font-display text-lg font-semibold leading-snug">
          {name}
        </h3>

        {/* Leadership position */}

        <p className="mt-1 text-sm text-muted-foreground">
          {role}
        </p>

        {/* Association */}

        <p className="mt-1 text-xs text-muted-foreground">
          NAPHS Al-Hikmah University Chapter
        </p>

        {/* Administration summary */}

        {summary && (
          <p className="mt-4 text-left text-sm leading-relaxed text-muted-foreground">
            {summary}
          </p>
        )}

        {/* Administration achievements */}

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

        {/* Leadership statement */}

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
