import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap, Trophy, Newspaper, ExternalLink } from "lucide-react";
import { SiteShell, PageHero, Section, EmptyState, PersonCard, Reveal } from "@/components/site-shell";
import { driveImageUrl } from "@/lib/marketplace";
import {
  fetchList,
  type AlumniRow,
  type AchievementRow,
  type NewsletterRow,
} from "@/lib/portal-content";

export const Route = createFileRoute("/alumni")({
  head: () => ({
    meta: [
      { title: "Alumni Network — NAPHS Al-Hikmah" },
      {
        name: "description",
        content:
          "Meet NAPHS Al-Hikmah alumni making impact in public health, read association achievements and download past newsletters.",
      },
      { property: "og:title", content: "NAPHS Alumni Network" },
      {
        property: "og:description",
        content: "Graduates, milestones and newsletters of NAPHS Al-Hikmah University Chapter.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AlumniPage,
});

function AlumniPage() {
  const { data: alumni } = useQuery({
    queryKey: ["alumni-all"],
    queryFn: () => fetchList<AlumniRow>("alumni", "created_at", false, 300),
  });
  const { data: achievements } = useQuery({
    queryKey: ["achievements-all"],
    queryFn: () => fetchList<AchievementRow>("achievements", "created_at", false, 300),
  });
  const { data: newsletters } = useQuery({
    queryKey: ["newsletters-all"],
    queryFn: () => fetchList<NewsletterRow>("newsletters", "published_date", false, 300),
  });

  return (
    <SiteShell>
      <PageHero
        eyebrow="Alumni & legacy"
        title="Our graduates, milestones and publications"
        subtitle="The NAPHS family extends well beyond graduation — here is where our people are and what we have achieved."
      />

      <Section
        eyebrow="Alumni"
        title="Where our graduates are"
        description="Public health practitioners, researchers and leaders trained at Al-Hikmah University."
      >
        {alumni && alumni.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {alumni.map((a, i) => (
              <Reveal key={a.id} delay={Math.min(i, 6) * 0.05}>
                <PersonCard
                  name={a.full_name}
                  role={
                    [a.position, a.organization, a.graduation_year && `Class of ${a.graduation_year}`]
                      .filter(Boolean)
                      .join(" · ") || "Alumnus"
                  }
                  bio={a.note ?? undefined}
                  photoUrl={a.photo_url}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No alumni profiles yet"
            body="Alumni records published by the executive administration will appear here."
          />
        )}
      </Section>

      <Section muted eyebrow="Achievements" title="Milestones and recognitions">
        {achievements && achievements.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {achievements.map((h, i) => (
              <Reveal key={h.id} delay={Math.min(i, 6) * 0.05}>
                <div className="h-full overflow-hidden rounded-2xl border bg-card p-5 shadow-soft">
                  {h.image_url ? (
                    <img
                      src={driveImageUrl(h.image_url) ?? h.image_url}
                      alt={h.title}
                      loading="lazy"
                      className="mb-4 h-32 w-full rounded-xl object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : null}
                  <Trophy className="h-5 w-5 text-gold" />
                  <p className="mt-4 font-medium">{h.title}</p>
                  {h.year && <p className="mt-1 text-xs text-brand">{h.year}</p>}
                  {h.description && (
                    <p className="mt-1.5 text-sm text-muted-foreground">{h.description}</p>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState title="No achievements recorded" body="Association milestones will be listed here." />
        )}
      </Section>

      <Section eyebrow="Newsletters" title="Association publications">
        {newsletters && newsletters.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-3">
            {newsletters.map((n, i) => (
              <Reveal key={n.id} delay={Math.min(i, 6) * 0.05}>
                <article className="flex h-full flex-col rounded-2xl border bg-card p-6 shadow-soft">
                  <Newspaper className="h-5 w-5 text-brand" />
                  <h3 className="mt-4 font-display text-base font-semibold leading-snug">
                    {n.title}
                  </h3>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {[n.edition, n.published_date && new Date(n.published_date).toLocaleDateString("en-GB")]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {n.summary && <p className="mt-3 text-sm text-muted-foreground">{n.summary}</p>}
                  {n.file_url && (
                    <a
                      href={n.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
                    >
                      Download edition <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState title="No newsletters yet" body="Published editions will be available for download here." />
        )}
      </Section>

      <Section muted title="Are you an alumnus?">
        <div className="flex flex-col items-start gap-4 rounded-2xl border bg-card p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm text-muted-foreground">
            <GraduationCap className="mr-2 inline h-4 w-4 text-brand" />
            Contact the Executive Council through the department to have your profile featured in the
            alumni network.
          </p>
        </div>
      </Section>
    </SiteShell>
  );
}
