import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { SiteShell, PageHero, Section, PersonCard } from "@/components/site-shell";
import {
  DEPARTMENT_OVERVIEW,
  UNIVERSITY_LEADERSHIP,
  DEPARTMENT_STAFF,
  NON_ACADEMIC_STAFF,
  ACCREDITATION,
  ACHIEVEMENTS,
  HISTORY,
} from "@/data/naphs-content";

export const Route = createFileRoute("/department")({
  head: () => ({
    meta: [
      { title: "Department of Public Health — Leadership, Staff & Accreditation" },
      {
        name: "description",
        content:
          "University and departmental leadership, academic and non-academic staff, department history, accreditation milestones and achievements of Public Health at Al-Hikmah University.",
      },
      { property: "og:title", content: "Department of Public Health — Al-Hikmah University" },
      {
        property: "og:description",
        content: "Leadership, staff, history and accreditation of the Department of Public Health.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/department" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/department" }],
  }),
  component: DepartmentPage,
});

function DepartmentPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Department"
        title="Department of Public Health"
        subtitle={DEPARTMENT_OVERVIEW}
      />

      <Section
        title="University leadership"
        description="Principal officers of Al-Hikmah University and the faculties that host our programme."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {UNIVERSITY_LEADERSHIP.map((p, i) => (
            <PersonCard key={i} name={p.name} role={p.role} />
          ))}
        </div>
      </Section>

      <Section muted title="Department leadership and academic staff">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENT_STAFF.map((p, i) => (
            <PersonCard key={i} name={p.name} role={p.role} />
          ))}
        </div>
      </Section>

      <Section title="Non-academic staff">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {NON_ACADEMIC_STAFF.map((p, i) => (
            <PersonCard key={i} name={p.name} role={p.role} />
          ))}
        </div>
      </Section>

      <Section muted title="Department history">
        <ol className="relative space-y-8 border-l pl-6">
          {HISTORY.slice(0, 4).map((h) => (
            <li key={h.year} className="relative">
              <span className="absolute -left-[31px] top-1 grid h-4 w-4 place-items-center rounded-full border-2 border-brand bg-background" />
              <p className="font-display text-sm font-semibold text-brand">{h.year}</p>
              <p className="mt-1 font-medium">{h.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{h.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Accreditation milestones">
        <div className="grid gap-4 sm:grid-cols-2">
          {ACCREDITATION.map((a) => (
            <div key={a.year} className="rounded-2xl border bg-card p-5">
              <p className="font-display text-sm font-semibold text-brand">{a.year}</p>
              <p className="mt-2 text-sm text-muted-foreground">{a.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section muted title="Achievements">
        <ul className="grid gap-3 md:grid-cols-2">
          {ACHIEVEMENTS.map((a) => (
            <li key={a} className="flex gap-3 rounded-xl border bg-card p-4 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span className="text-muted-foreground">{a}</span>
            </li>
          ))}
        </ul>
      </Section>
    </SiteShell>
  );
}
