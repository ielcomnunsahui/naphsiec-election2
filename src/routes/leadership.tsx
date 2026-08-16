import { createFileRoute } from "@tanstack/react-router";
import { Quote, Trophy } from "lucide-react";
import { SiteShell, PageHero, Section, PersonCard, Reveal } from "@/components/site-shell";
import {
  CURRENT_SESSION,
  EXECUTIVE_COUNCIL,
  LEGISLATIVE_COUNCIL,
  ELECTORAL_COMMITTEE,
  PAST_PRESIDENTS,
  PAST_SENATE_PRESIDENTS,
  PAST_ADMINISTRATIONS,
} from "@/data/naphs-content";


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
  return (
    <SiteShell>
      <PageHero
        eyebrow="Leadership"
        title="The people serving NAPHS"
        subtitle={`Executive, legislative and electoral arms for the ${CURRENT_SESSION} academic session, with an archive of past leaders.`}
      />

      <Section title="Current Executive Council" description={`${CURRENT_SESSION} session.`}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EXECUTIVE_COUNCIL.map((p, i) => (
            <PersonCard key={i} name={p.name} role={p.role} session={p.session} />
          ))}
        </div>
      </Section>

      <Section muted title="Current Legislative Council">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LEGISLATIVE_COUNCIL.map((p, i) => (
            <PersonCard key={i} name={p.name} role={p.role} session={p.session} />
          ))}
        </div>
      </Section>

      <Section
        title="Independent Electoral Committee (NAPHSIEC)"
        description="Members responsible for conducting credible elections."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ELECTORAL_COMMITTEE.map((p, i) => (
            <PersonCard key={i} name={p.name} role={p.role} session={p.session} />
          ))}
        </div>
      </Section>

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
