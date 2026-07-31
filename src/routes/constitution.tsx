import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import { SiteShell, PageHero, EmptyState } from "@/components/site-shell";
import { CONSTITUTION, CURRENT_SESSION } from "@/data/naphs-content";

export const Route = createFileRoute("/constitution")({
  head: () => ({
    meta: [
      { title: "NAPHS Constitution — Articles & Bye-Laws" },
      {
        name: "description",
        content:
          "Read the constitution of the Nigerian Association of Public Health Students, Al-Hikmah University Chapter — articles on membership, organs, elections, finance and amendments.",
      },
      { property: "og:title", content: "NAPHS Constitution" },
      {
        property: "og:description",
        content: "Articles and bye-laws governing NAPHS Al-Hikmah University Chapter.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/constitution" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/constitution" }],
  }),
  component: ConstitutionPage,
});

function ConstitutionPage() {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return CONSTITUTION;
    return CONSTITUTION.map((a) => ({
      ...a,
      clauses: a.clauses.filter(
        (c) =>
          c.toLowerCase().includes(term) ||
          a.title.toLowerCase().includes(term) ||
          a.article.toLowerCase().includes(term),
      ),
    })).filter((a) => a.clauses.length > 0);
  }, [q]);

  return (
    <SiteShell>
      <PageHero
        eyebrow="Governance"
        title="Constitution of NAPHS"
        subtitle={`The governing document of the Al-Hikmah University Chapter, as in force for the ${CURRENT_SESSION} session.`}
      />

      <div className="container-page grid gap-10 py-16 lg:grid-cols-[260px_1fr]">
        <nav aria-label="Articles" className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            Articles
          </p>
          <ul className="mt-4 space-y-1.5">
            {CONSTITUTION.map((a) => (
              <li key={a.article}>
                <a
                  href={`#${slug(a.article)}`}
                  className="block truncate rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {a.article} — {a.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <span className="sr-only">Search the constitution</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search articles and clauses…"
              className="h-11 w-full rounded-md border bg-background pl-10 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
            />
          </label>

          {filtered.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                title="No matching clauses"
                body="Try a different word, or clear the search to browse every article."
              />
            </div>
          ) : (
            <div className="mt-8 space-y-10">
              {filtered.map((a) => (
                <article key={a.article} id={slug(a.article)} className="scroll-mt-24">
                  <div className="flex min-w-0 items-center gap-2">
                    <BookOpen className="h-4 w-4 shrink-0 text-brand" />
                    <p className="text-xs font-semibold uppercase tracking-widest text-brand">
                      {a.article}
                    </p>
                  </div>
                  <h2 className="mt-2 font-display text-xl font-semibold md:text-2xl">
                    {a.title}
                  </h2>
                  <ol className="mt-4 space-y-3">
                    {a.clauses.map((c, i) => (
                      <li key={i} className="flex gap-3 rounded-xl border bg-card p-4 text-sm">
                        <span className="font-display text-xs font-semibold text-muted-foreground">
                          {i + 1}.
                        </span>
                        <span className="text-muted-foreground">{c}</span>
                      </li>
                    ))}
                  </ol>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </SiteShell>
  );
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
