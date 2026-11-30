import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BrandMark } from "@/components/brand-mark";
import { Download, Trophy, ArrowLeft } from "lucide-react";
import { exportResultsPdf, exportResultsJpeg } from "@/lib/results-pdf";

interface PublicRow {
  election_title: string;
  results_published: boolean;
  position_id: string;
  position_name: string;
  position_order: number;
  candidate_id: string;
  candidate_name: string;
  photo_url: string | null;
  vote_count: number;
  total_position_votes: number;
}

export const Route = createFileRoute("/public-results/$electionId")({
  head: ({ params }) => ({
    meta: [
      { title: `Election Results · ${params.electionId} · NAPHSIEC` },
      {
        name: "description",
        content: `Official published results, vote totals, and winners for NAPHSIEC election ${params.electionId}.`,
      },
      { property: "og:title", content: `NAPHSIEC Results · ${params.electionId}` },
      {
        property: "og:description",
        content: `Published vote totals and winners for NAPHSIEC election ${params.electionId}.`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PublicResults,
});

function PublicResults() {
  const { electionId } = Route.useParams();

  const { data: rows, isLoading } = useQuery({
    queryKey: ["public-results", electionId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("public_results", { _election_id: electionId });
      if (error) throw error;
      return (data ?? []) as PublicRow[];
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-muted-foreground">
        Loading results…
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        <BrandMark />
        <h1 className="font-display text-2xl font-semibold">Results not published</h1>
        <p className="text-sm text-muted-foreground">
          The electoral committee has not published these results yet.
        </p>
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-brand hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
      </div>
    );
  }

  const title = rows[0].election_title;
  const grouped = new Map<string, { name: string; total: number; rows: PublicRow[] }>();
  for (const r of rows) {
    if (!grouped.has(r.position_id))
      grouped.set(r.position_id, { name: r.position_name, total: Number(r.total_position_votes), rows: [] });
    grouped.get(r.position_id)!.rows.push(r);
  }

  return (
    <div className="min-h-dvh bg-muted/20">
      <header className="border-b bg-background">
        <div className="container-page flex h-16 items-center justify-between">
          <Link to="/">
            <BrandMark />
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportResultsPdf(title, [...grouped.entries()].map(([id, g]) => ({ id, name: g.name, total: g.total, rows: g.rows })))}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Download className="h-4 w-4" /> PDF
            </button>
            <button
              onClick={() => exportResultsJpeg(title, [...grouped.entries()].map(([id, g]) => ({ id, name: g.name, total: g.total, rows: g.rows })))}
              className="inline-flex items-center gap-2 rounded-md border bg-card px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              <Download className="h-4 w-4" /> JPEG
            </button>
          </div>
        </div>
      </header>

      <main className="container-page py-10">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-gold/20 px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-primary">
            <Trophy className="h-3.5 w-3.5" /> Official Published Results
          </div>
          <h1 className="mt-4 font-display text-4xl font-semibold">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            NAPHS Al-Hikmah University Chapter · Independent Electoral Committee
          </p>
        </div>

        <div className="space-y-6">
          {[...grouped.entries()].map(([pid, g]) => {
            const winner = g.rows[0];
            return (
              <section key={pid} className="rounded-2xl border bg-card p-6 shadow-sm">
                <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-semibold">{g.name}</h2>
                  <span className="text-sm text-muted-foreground">
                    {g.total} total votes
                  </span>
                </div>
                <div className="space-y-3">
                  {g.rows.map((r, i) => {
                    const pct = g.total > 0 ? (Number(r.vote_count) / g.total) * 100 : 0;
                    const isWinner = i === 0 && Number(r.vote_count) > 0;
                    return (
                      <div key={r.candidate_id}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 font-medium">
                            {isWinner && <Trophy className="h-4 w-4 text-gold" />}
                            {r.candidate_name}
                            {isWinner && (
                              <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
                                Winner
                              </span>
                            )}
                          </span>
                          <span className="text-muted-foreground">
                            {r.vote_count} · {pct.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className={`h-full transition-all duration-500 ${isWinner ? "bg-gold" : "bg-brand"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                {winner && Number(winner.vote_count) > 0 && (
                  <p className="mt-4 text-xs text-muted-foreground">
                    Winner: <span className="font-medium text-foreground">{winner.candidate_name}</span> with {winner.vote_count} votes ({((Number(winner.vote_count) / g.total) * 100).toFixed(1)}%)
                  </p>
                )}
              </section>
            );
          })}
        </div>

        <footer className="mt-12 border-t pt-6 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} NAPHSIEC · Al-Hikmah University Chapter
        </footer>
      </main>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _notFound = notFound;
