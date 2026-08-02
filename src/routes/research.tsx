import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FlaskConical, ExternalLink, Search } from "lucide-react";
import { SiteShell, PageHero, Section, EmptyState, Reveal } from "@/components/site-shell";
import { fetchList, type ResearchRow } from "@/lib/portal-content";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "Research Repository — NAPHS Al-Hikmah" },
      {
        name: "description",
        content:
          "Explore student research from NAPHS Al-Hikmah: final-year projects, seminar papers and publications in public health.",
      },
      { property: "og:title", content: "NAPHS Research Repository" },
      {
        property: "og:description",
        content: "Final-year projects, seminar papers and publications by public health students.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResearchPage,
});

function ResearchPage() {
  const [q, setQ] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["research-all"],
    queryFn: () => fetchList<ResearchRow>("research_items", "created_at", false, 500),
  });

  const items = (data ?? []).filter((r) =>
    `${r.title} ${r.author ?? ""} ${r.supervisor ?? ""} ${r.category ?? ""} ${r.abstract ?? ""}`
      .toLowerCase()
      .includes(q.toLowerCase()),
  );

  return (
    <SiteShell>
      <PageHero
        eyebrow="Research"
        title="Student research repository"
        subtitle="A growing archive of the scholarly work produced by public health students of Al-Hikmah University."
      />
      <Section title="Publications & projects" description={`${items.length} entr(y/ies) available.`}>
        <label className="relative block max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title, author, supervisor or topic"
            aria-label="Search research repository"
            className="h-11 w-full rounded-md border bg-card pl-9 pr-3 text-sm outline-none focus:border-brand"
          />
        </label>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {items.map((r, i) => (
            <Reveal key={r.id} delay={Math.min(i, 6) * 0.05}>
              <article className="flex h-full flex-col rounded-2xl border bg-card p-6 shadow-soft">
                <FlaskConical className="h-5 w-5 text-brand" />
                <h3 className="mt-4 font-display text-base font-semibold leading-snug">{r.title}</h3>
                <p className="mt-2 text-xs text-muted-foreground">
                  {[r.author, r.supervisor && `supervised by ${r.supervisor}`, r.session_label, r.category]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {r.abstract && (
                  <p className="mt-3 text-sm text-muted-foreground">{r.abstract}</p>
                )}
                {r.file_url && (
                  <a
                    href={r.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
                  >
                    Read full paper <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </article>
            </Reveal>
          ))}
        </div>

        {!isLoading && items.length === 0 && (
          <div className="mt-8">
            <EmptyState
              title="No research entries yet"
              body="Approved projects and papers published by the executive administration will appear here."
            />
          </div>
        )}
      </Section>
    </SiteShell>
  );
}
