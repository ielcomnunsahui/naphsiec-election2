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

      <Section muted title="Past presidents">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PAST_PRESIDENTS.map((p, i) => (
            <PersonCard key={i} name={p.name} role={p.role} session={p.session} />
          ))}
        </div>
      </Section>

      <Section title="Past senate presidents">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PAST_SENATE_PRESIDENTS.map((p, i) => (
            <PersonCard key={i} name={p.name} role={p.role} session={p.session} />
          ))}
        </div>
      </Section>
    </SiteShell>
  );
}
