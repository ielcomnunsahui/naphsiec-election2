
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  FlaskConical,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero, Section, SiteShell } from "@/components/site-shell";
import { CURRENT_SESSION, DEPARTMENT_OVERVIEW } from "@/data/naphs-content";

// Leadership images from local assets
import founderPhoto from "@/assets/alhikmah-founder.jpg";
import vcPhoto from "@/assets/alhikmah-vice-chancellor.jpg";
import provost from "@/assets/alhikmah-provost.jpg";
import deanPhoto from "@/assets/alhikmah-dean.jpg";
import hodPhoto from "@/assets/alhikmah-hod.jpg";

export const Route = createFileRoute("/department")({
  head: () => ({
    meta: [
      {
        title: "Department of Community Health — Public Health at Al-Hikmah",
      },
      {
        name: "description",
        content:
          "Meet the university, faculty and department leaders behind Al-Hikmah University's Public Health programme, with official programme details and student resources.",
      },
      {
        property: "og:title",
        content: "Department of Community Health — Al-Hikmah University",
      },
      {
        property: "og:description",
        content:
          "Official leadership and programme information for Public Health at Al-Hikmah University.",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        property: "og:url",
        content: "/department",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
    ],
    links: [{ rel: "canonical", href: "/department" }],
  }),
  component: DepartmentPage,
});

type LeaderProfile = {
  name: string;
  role: string;
  level: "University" | "Faculty" | "Department";
  photo?: string;
  source: string;
};

const LEADERS: LeaderProfile[] = [
  {
    name: "Alhaji Chief (Dr.) AbdulRaheem Oladimeji, OFR",
    role: "Founder, Al-Hikmah University",
    level: "University",
    photo: founderPhoto,
    source:
      "https://alhikmahuniversity.edu.ng/faculty-of-health-sciences/",
  },
  {
    name: "Prof. Lateef Folorunsho Oladimeji",
    role: "Vice-Chancellor",
    level: "University",
    photo: vcPhoto,
    source:
      "https://alhikmahuniversity.edu.ng/the-vice-chancellor/",
  },
   {
    name: "Prof. Enoch A. Afolayan",
    role: "Provost, Faculty of Health Sciences",
    level: "University",
    photo: provost,
    source:
      "https://alhikmahuniversity.edu.ng/theprovost/",
  },
  {
    name: "Prof. O.O. Kayode",
    role: "Dean, Faculty of Health Sciences",
    level: "Faculty",
    photo: deanPhoto,
    source:
      "https://alhikmahuniversity.edu.ng/faculty-of-health-sciences/",
  },
  {
    name: "Prof. I.S. Abdulraheem",
    role: "Head, Department of Community Health",
    level: "Department",
    photo: hodPhoto,
    source:
      "https://alhikmahuniversity.edu.ng/department-of-community-health/",
  },
];

const QUICK_LINKS: {
  to: "/leadership" | "/library" | "/research" | "/events";
  title: string;
  description: string;
  icon: LucideIcon;
  tone: string;
}[] = [
  {
    to: "/leadership",
    title: "NAPHS leadership",
    description: "Meet the student councils",
    icon: UsersRound,
    tone: "bg-brand/10 text-brand",
  },
  {
    to: "/library",
    title: "Student library",
    description: "Browse learning materials",
    icon: BookOpen,
    tone: "bg-primary/10 text-primary",
  },
  {
    to: "/research",
    title: "Research repository",
    description: "Explore student research",
    icon: FlaskConical,
    tone: "bg-gold/20 text-gold-foreground",
  },
  {
    to: "/events",
    title: "Events calendar",
    description: "See association activities",
    icon: CalendarDays,
    tone: "bg-accent text-accent-foreground",
  },
];

function DepartmentPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Faculty of Health Sciences"
        title="Department of Community Health"
        subtitle={DEPARTMENT_OVERVIEW}
      />

      <Section
        title="Explore the NAPHS portal"
        description="Quick access to the people and resources around the programme."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_LINKS.map(
            ({ to, title, description, icon: Icon, tone }) => (
              <Link
                key={to}
                to={to}
                className="group flex min-h-28 items-start gap-4 border bg-card p-4 transition-colors hover:border-brand/50 hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-md ${tone}`}
                >
                  <Icon
                    className="h-5 w-5"
                    aria-hidden="true"
                  />
                </span>

                <span className="min-w-0">
                  <span className="block font-semibold leading-snug">
                    {title}
                  </span>

                  <span className="mt-1 block text-sm text-muted-foreground">
                    {description}
                  </span>
                </span>

                <ArrowUpRight
                  className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            )
          )}
        </div>
      </Section>

      <Section
        muted
        title="University and department leadership"
        description="Names and roles below are checked against Al-Hikmah University's official leadership and department pages."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LEADERS.map((leader) => (
            <LeaderCard
              key={leader.name}
              leader={leader}
            />
          ))}
        </div>
      </Section>

      <section className="bg-brand text-brand-foreground">
        <div className="container-page grid gap-8 py-12 md:grid-cols-[1.4fr_0.6fr] md:items-center md:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-foreground/75">
              Public Health at Al-Hikmah
            </p>

            <h2 className="mt-3 font-display text-2xl font-semibold leading-tight md:text-3xl">
              Learning grounded in prevention, evidence and community service.
            </h2>

            <p className="mt-4 max-w-xl text-sm text-brand-foreground/85 md:text-base">
              The Department of Community Health was established in 2018.
              The university lists B.Sc. Public Health and PGD Public Health
              among its programmes.
            </p>
          </div>

          <div className="grid grid-cols-2 border border-brand-foreground/20">
            <Fact
              value="2018"
              label="Department established"
            />

            <Fact
              value="B.Sc."
              label="Public Health"
            />

            <Fact
              value="PGD"
              label="Public Health"
            />

            <Fact
              value={CURRENT_SESSION}
              label="NAPHS academic session"
            />
          </div>
        </div>
      </section>

      <Section
        title="Learning and student life"
        description="Connect with the student resources and activities supporting the programme."
      >
        <div className="flex flex-col gap-5 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm text-muted-foreground">
            Find course materials, read student research, follow association
            events and connect with the elected NAPHS councils.
          </p>

          <Button asChild>
            <Link to="/library">
              Browse student resources
            </Link>
          </Button>
        </div>
      </Section>
    </SiteShell>
  );
}

function LeaderCard({ leader }: { leader: LeaderProfile }) {
  const initials = leader.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("");

  const tone =
    leader.level === "University"
      ? "bg-primary/10 text-primary"
      : leader.level === "Faculty"
        ? "bg-gold/20 text-gold-foreground"
        : "bg-brand/10 text-brand";

  return (
    <article className="flex h-full flex-col overflow-hidden border bg-card">
      <div className="aspect-[4/3] overflow-hidden bg-muted">
        {leader.photo ? (
          <img
            src={leader.photo}
            alt={`${leader.name}, ${leader.role}`}
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div
            className={`grid h-full w-full place-items-center font-display text-4xl font-semibold ${tone}`}
            aria-hidden="true"
          >
            {initials}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <span
          className={`mb-3 w-fit rounded-sm px-2 py-1 text-[11px] font-semibold uppercase tracking-wide ${tone}`}
        >
          {leader.level}
        </span>

        <h3 className="font-display text-base font-semibold leading-snug">
          {leader.name}
        </h3>

        <p className="mt-1 text-sm text-muted-foreground">
          {leader.role}
        </p>

        <a
          href={leader.source}
          target="_blank"
          rel="noreferrer"
          className="mt-auto inline-flex items-center gap-1 pt-5 text-xs font-medium text-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Official university page

          <ArrowUpRight
            className="h-3.5 w-3.5"
            aria-hidden="true"
          />
        </a>
      </div>
    </article>
  );
}

function Fact({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="min-w-0 border-b border-r border-brand-foreground/20 p-3 last:border-r-0 sm:p-4">
      <p className="break-words font-display text-lg font-semibold sm:text-xl">
        {value}
      </p>

      <p className="mt-1 text-xs text-brand-foreground/75">
        {label}
      </p>
    </div>
  );
}
