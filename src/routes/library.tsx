import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { BookOpen, ExternalLink, Search } from "lucide-react";
import { SiteShell, PageHero, Section, EmptyState, Reveal } from "@/components/site-shell";
import { fetchList, type LibraryRow } from "@/lib/portal-content";

export const Route = createFileRoute("/library")({
  head: () => ({
    meta: [
      { title: "Digital Library — NAPHS Al-Hikmah" },
      {
        name: "description",
        content:
          "Searchable NAPHS digital library: lecture notes, slides, past questions and references for public health students from 100 to 500 level.",
      },
      { property: "og:title", content: "NAPHS Digital Library" },
      {
        property: "og:description",
        content: "Course materials and references for every level of public health study.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LibraryPage,
});

function LibraryPage() {
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("all");
  const { data, isLoading } = useQuery({
    queryKey: ["library-all"],
    queryFn: () => fetchList<LibraryRow>("library_items", "created_at", false, 500),
  });

  const items = (data ?? []).filter((l) => {
    const matchLevel = level === "all" || l.level === level;
    const hay = `${l.title} ${l.course_code ?? ""} ${l.category ?? ""} ${l.description ?? ""}`.toLowerCase();
    return matchLevel && hay.includes(q.toLowerCase());
  });
  const levels = Array.from(new Set((data ?? []).map((l) => l.level).filter(Boolean))) as string[];

  return (
    <SiteShell>
      <PageHero
        eyebrow="Digital library"
        title="Course materials, level by level"
        subtitle="Lecture notes, slides, past questions and curated references maintained by the NAPHS executives."
      />
      <Section title="Browse resources" description={`${items.length} resource(s) available.`}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by title, course code or topic"
              aria-label="Search library"
              className="h-11 w-full rounded-md border bg-card pl-9 pr-3 text-sm outline-none focus:border-brand"
            />
          </label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            aria-label="Filter by level"
            className="h-11 rounded-md border bg-card px-3 text-sm outline-none focus:border-brand"
          >
            <option value="all">All levels</option>
            {levels.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((l, i) => (
            <Reveal key={l.id} delay={Math.min(i, 6) * 0.05}>
              <article className="flex h-full flex-col rounded-2xl border bg-card p-5 shadow-soft">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <BookOpen className="h-3.5 w-3.5 text-brand" />
                  {[l.level, l.course_code, l.category].filter(Boolean).join(" · ") || "Resource"}
                </div>
                <h3 className="mt-3 font-display text-base font-semibold leading-snug">{l.title}</h3>
                {l.description && (
                  <p className="mt-2 line-clamp-4 text-sm text-muted-foreground">{l.description}</p>
                )}
                {(l.file_url || l.external_url) && (
                  <a
                    href={(l.file_url || l.external_url) as string}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
                  >
                    Open resource <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </article>
            </Reveal>
          ))}
        </div>

        {!isLoading && items.length === 0 && (
          <div className="mt-8">
            <EmptyState
              title="No resources found"
              body="Try a different search term or level. New materials are added by the executive administration."
            />
          </div>
        )}
      </Section>
    </SiteShell>
  );
}
