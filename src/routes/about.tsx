import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Flag, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { SiteShell, PageHero, Section } from "@/components/site-shell";
import {
  NAPHS,
  MISSION,
  VISION,
  CORE_VALUES,
  OBJECTIVES,
  HISTORY,
  ACHIEVEMENTS,
  FOUNDING_STORY,
  DIGITAL_CREDIT,
} from "@/data/naphs-content";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About NAPHS — History, Mission & Objectives" },
      {
        name: "description",
        content:
          "History, mission, vision, core values, constitutional objectives and achievements of the Nigerian Association of Public Health Students, Al-Hikmah University Chapter.",
      },
      { property: "og:title", content: "About NAPHS Al-Hikmah" },
      {
        property: "og:description",
        content: "History, mission, vision, core values and achievements of NAPHS Al-Hikmah.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/about" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="About the association"
        title="Built by public health students, for public health students"
        subtitle={`${NAPHS.name} — ${NAPHS.chapter}. Established ${NAPHS.founded}.`}
      />

      <Section title="Mission and vision">
        <div className="grid gap-5 md:grid-cols-2">
          <article className="rounded-2xl border bg-card p-6">
            <h3 className="font-display text-lg font-semibold">Mission</h3>
            <p className="mt-3 text-sm text-muted-foreground">{MISSION}</p>
          </article>
          <article className="rounded-2xl border bg-card p-6">
            <h3 className="font-display text-lg font-semibold">Vision</h3>
            <p className="mt-3 text-sm text-muted-foreground">{VISION}</p>
          </article>
        </div>
      </Section>

      <Section muted title="Core values">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_VALUES.map((v) => (
            <div key={v.title} className="rounded-2xl border bg-card p-6">
              <Flag className="h-5 w-5 text-brand" />
              <p className="mt-4 font-display font-semibold">{v.title}</p>
              <p className="mt-2 text-sm text-muted-foreground">{v.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Constitutional objectives">
        <ul className="grid gap-3 md:grid-cols-2">
          {OBJECTIVES.map((o) => (
            <li key={o} className="flex gap-3 rounded-xl border bg-card p-4 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span className="text-muted-foreground">{o}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="How NAPHS began"
        description="The origin of the Al-Hikmah University Chapter, in its own words."
      >
        <div className="space-y-4 rounded-2xl border bg-card p-6 shadow-soft md:p-8">
          {FOUNDING_STORY.map((p) => (
            <p key={p} className="text-sm leading-relaxed text-muted-foreground md:text-base">
              {p}
            </p>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border border-gold/40 bg-gold/10 p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            {DIGITAL_CREDIT.administration} · {DIGITAL_CREDIT.session}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{DIGITAL_CREDIT.body}</p>
          <p className="mt-3 text-sm font-medium">{DIGITAL_CREDIT.president}, President</p>
        </div>
      </Section>

      <Section muted title="Our timeline" description="Milestones in the life of the chapter.">
        <ol className="relative space-y-8 border-l pl-6">
          {HISTORY.map((h) => (
            <li key={h.year} className="relative">
              <span className="absolute -left-[31px] top-1 grid h-4 w-4 place-items-center rounded-full border-2 border-brand bg-background" />
              <p className="font-display text-sm font-semibold text-brand">{h.year}</p>
              <p className="mt-1 font-medium">{h.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{h.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Achievements">
        <ul className="grid gap-3 md:grid-cols-2">
          {ACHIEVEMENTS.map((a) => (
            <li key={a} className="flex gap-3 rounded-xl border bg-card p-4 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span className="text-muted-foreground">{a}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Section
        muted
        eyebrow="Leadership"
        title="Meet the people leading NAPHS"
        description="Executive Council, Legislative Council and the Independent Electoral Committee for the current session."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            to="/leadership"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            View our leadership <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/elections"
            className="inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-medium hover:bg-muted"
          >
            NAPHSIEC election portal <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Section>

    </SiteShell>
  );
}
