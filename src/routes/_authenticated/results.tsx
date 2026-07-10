import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, UserRound } from "lucide-react";
import { candidatePhotoUrl } from "@/lib/candidate-photo";

export const Route = createFileRoute("/_authenticated/results")({
  head: () => ({ meta: [{ title: "Results — NAPHSIEC" }] }),
  component: ResultsPage,
});

interface Tally {
  position_id: string;
  position_name: string;
  candidate_id: string;
  candidate_name: string;
  photo_url: string | null;
  vote_count: number;
}

function ResultsPage() {
  const { data: election } = useQuery({
    queryKey: ["result-election"],
    queryFn: async () => {
      const { data } = await supabase
        .from("elections")
        .select("*")
        .in("status", ["active", "closed"])
        .order("start_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
  });

  const { data: tallies } = useQuery({
    queryKey: ["tallies", election?.id],
    enabled: !!election?.id,
    refetchInterval: 10_000,
    queryFn: async () => {
      const { data } = await supabase.rpc("vote_tallies", { _election_id: election!.id });
      return (data ?? []) as Tally[];
    },
  });

  if (!election) {
    return (
      <div className="rounded-2xl border bg-card p-12 text-center text-muted-foreground">
        No election results available yet.
      </div>
    );
  }

  // Group by position
  const grouped = new Map<string, { name: string; rows: Tally[] }>();
  (tallies ?? []).forEach((t) => {
    if (!grouped.has(t.position_id))
      grouped.set(t.position_id, { name: t.position_name, rows: [] });
    grouped.get(t.position_id)!.rows.push(t);
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Live results</h1>
        <p className="mt-1 text-muted-foreground">
          {election.title} · updates every 10 seconds
        </p>
      </div>

      {[...grouped.entries()].map(([pid, group]) => {
        const total = group.rows.reduce((a, b) => a + Number(b.vote_count), 0);
        return (
          <section key={pid} className="rounded-2xl border bg-card p-6">
            <h2 className="mb-4 font-display text-xl font-semibold">{group.name}</h2>
            <div className="space-y-3">
              {group.rows.map((r, i) => {
                const pct = total > 0 ? (Number(r.vote_count) / total) * 100 : 0;
                const photo = candidatePhotoUrl(r.photo_url);
                return (
                  <div key={r.candidate_id} className="flex items-center gap-3">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">
                      {photo ? (
                        <img
                          src={photo}
                          alt={r.candidate_name}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <UserRound className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 font-medium">
                          {i === 0 && total > 0 && <Trophy className="h-4 w-4 text-gold" />}
                          {r.candidate_name}
                        </span>
                        <span className="text-muted-foreground">
                          {r.vote_count} · {pct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-brand transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
