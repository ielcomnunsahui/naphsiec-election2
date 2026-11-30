import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Quote, Trophy } from "lucide-react";
import { SiteShell, PageHero, Section, PersonCard, Reveal, EmptyState } from "@/components/site-shell";
import {
  CURRENT_SESSION,
  PAST_PRESIDENTS,
  PAST_SENATE_PRESIDENTS,
  PAST_ADMINISTRATIONS,
} from "@/data/naphs-content";
import { fetchCurrentSession, fetchList, normalizeLeadershipCategory, type ExecutiveRow } from "@/lib/portal-content";


export const Route = createFileRoute("/leadership")({
  head: () => ({
    meta: [
      { title: "NAPHS Leadership — Executive, Legislative & Electoral Councils" },
      {
        name: "description",
        content:
          "Current NAPHS Executive Council, Legislative Council and NAPHSIEC electoral committee, plus past presidents and senate presidents by academic session.",
      },
      { property: "og:title", content: "NAPHS Leadership" },
      {
        property: "og:description",
        content: "Executive, legislative and electoral leadership of NAPHS Al-Hikmah.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/leadership" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/leadership" }],
  }),
  component: LeadershipPage,
});

function LeadershipPage() {
  const { data: leaders = [], isLoading: leadersLoading } = useQuery({
    queryKey: ["leadership-records"],
    queryFn: () => fetchList<ExecutiveRow>("executives", "display_order", true, 500),
  });
  const { data: savedSession, isLoading: sessionLoading } = useQuery({
    queryKey: ["current-session"],
    queryFn: fetchCurrentSession,
  });
  const session = savedSession ?? (sessionLoading ? "" : CURRENT_SESSION);
  const sessionLabel = session || "current";
  const currentLeaders = leaders.filter((person) => person.session_label?.trim() === session);
  const loading = leadersLoading || sessionLoading;

  return (
    <SiteShell>
      <PageHero
        eyebrow="Leadership"
        title="The people serving NAPHS"
        subtitle={`Executive, legislative and electoral arms for the ${sessionLabel} academic session, with an archive of past leaders.`}
      />

      <RosterSection
        title="Current Executive Council"
        session={sessionLabel}
        loading={loading}
        records={currentLeaders.filter((person) => normalizeLeadershipCategory(person.category) === "executive")}
      />

      <RosterSection
        muted
        title="Current Legislative Council"
        session={sessionLabel}
        loading={loading}
        records={currentLeaders.filter((person) => normalizeLeadershipCategory(person.category) === "legislative")}
      />

      <RosterSection
        title="Independent Electoral Committee (NAPHSIEC)"
        description="Members responsible for conducting credible elections."
        session={sessionLabel}
        loading={loading}
        records={currentLeaders.filter((person) => normalizeLeadershipCategory(person.category) === "electoral")}
      />

      <Section
        muted
        eyebrow="Administration archive"
        title="Past administrations and their legacies"
        description="From the founding of the chapter in 2021 to the digital era — the presidents who built NAPHS Al-Hikmah."
      >
        <div className="space-y-6">
          {PAST_ADMINISTRATIONS.map((a, i) => (
            <Reveal key={a.session} delay={Math.min(i, 4) * 0.06}>
              <article className="overflow-hidden rounded-3xl border bg-card shadow-soft">
                <div className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
                  <img
                    src={a.photo}
                    alt={`${a.name}, ${a.role}, ${a.session} session`}
                    loading="lazy"
                    className="mx-auto h-40 w-40 rounded-2xl object-cover ring-4 ring-brand/15 sm:mx-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
                      {a.session} session
                    </p>
                    <h3 className="mt-2 font-display text-xl font-semibold">{a.name}</h3>
                    <p className="text-sm text-muted-foreground">{a.role}</p>
                    <p className="mt-4 text-sm text-muted-foreground">{a.summary}</p>
                    <ul className="mt-5 grid gap-2.5 md:grid-cols-2">
                      {a.achievements.map((h) => (
                        <li key={h} className="flex gap-2.5 text-sm">
                          <Trophy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                          <span className="text-muted-foreground">{h}</span>
                        </li>
                      ))}
                    </ul>
                    {a.statement && (
                      <blockquote className="mt-5 flex gap-3 rounded-2xl bg-muted/60 p-4 text-sm italic text-muted-foreground">
                        <Quote className="h-4 w-4 shrink-0 text-brand" />
                        <span>{a.statement}</span>
                      </blockquote>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section title="Past presidents">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PAST_PRESIDENTS.map((p, i) => (
            <PersonCard key={i} name={p.name} role={p.role} session={p.session} />
          ))}
        </div>
      </Section>


      <Section muted title="Past senate presidents">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PAST_SENATE_PRESIDENTS.map((p, i) => (
            <PersonCard key={i} name={p.name} role={p.role} session={p.session} />
          ))}
        </div>
      </Section>
    </SiteShell>
  );
}

function RosterSection({
  title,
  session,
  records,
  loading,
  description,
  muted = false,
}: {
  title: string;
  session: string;
  records: ExecutiveRow[];
  loading: boolean;
  description?: string;
  muted?: boolean;
}) {
  return (
    <Section muted={muted} title={title} description={description ?? `${session} session.`}>
      {loading ? (
        <p className="text-sm text-muted-foreground" role="status">Loading leadership records…</p>
      ) : records.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {records.map((person) => (
            <Reveal key={person.id}>
              <PersonCard
                name={person.full_name}
                role={person.role_title}
                session={person.session_label ?? session}
                bio={person.bio ?? undefined}
                photoUrl={person.photo_url}
              />
            </Reveal>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No records for this council"
          body={`No ${title.toLowerCase()} members have been published for the ${session} session yet.`}
        />
      )}
    </Section>
  );
}
