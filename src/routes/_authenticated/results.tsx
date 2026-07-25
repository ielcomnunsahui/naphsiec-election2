import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, UserRound, Radio, RefreshCw, WifiOff, Loader2, Maximize2, Minimize2, Download } from "lucide-react";
import { candidatePhotoUrl } from "@/lib/candidate-photo";
import { exportResultsPdf, exportResultsJpeg } from "@/lib/results-pdf";
import { toast } from "sonner";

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
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();

  const { data: isAdmin, isLoading: adminLoading } = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      return !!data;
    },
  });

  const { data: election, isLoading: electionLoading } = useQuery({
    queryKey: ["result-election"],
    queryFn: async () => {
      const { data } = await supabase
        .from("elections")
        .select("*")
        .in("status", ["active", "closed", "archived"])
        .order("start_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
  });

  const { data: tallies } = useQuery({
    queryKey: ["tallies", election?.id],
    enabled: !!election?.id && !!isAdmin,
    refetchInterval: 15_000,
    placeholderData: keepPreviousData,
    // Don't let transient network errors blank out the numbers
    retry: 5,
    retryDelay: (attempt) => Math.min(30_000, 1000 * 2 ** attempt),
    queryFn: async () => {
      const { data, error } = await supabase
        .rpc("vote_tallies", { _election_id: election!.id })
        .range(0, 999_999); // bypass PostgREST default 1000-row limit
      if (error) throw error;
      return (data ?? []) as Tally[];
    },
  });

  // Realtime status: "connecting" | "live" | "offline"
  const [rtStatus, setRtStatus] = useState<"connecting" | "live" | "offline">("connecting");
  const [rtAttempt, setRtAttempt] = useState(0);
  const [lastEventAt, setLastEventAt] = useState<Date | null>(null);
  const [exporting, setExporting] = useState(false);

  const reconnect = useCallback(() => {
    setRtAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!isAdmin || !election?.id) return;
    setRtStatus("connecting");
    const channel = supabase
      .channel(`votes-live-${election.id}-${rtAttempt}`)
      .on(
        "postgres_changes",
        // NOTE: votes table has no election_id column, so listen to all inserts
        // and let the RPC re-aggregate. Filtering here silently matched nothing.
        { event: "INSERT", schema: "public", table: "votes" },
        () => {
          setLastEventAt(new Date());
          queryClient.invalidateQueries({ queryKey: ["tallies", election.id] });
        },
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setRtStatus("live");
        else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED")
          setRtStatus("offline");
      });

    // Auto-retry with backoff when offline
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    const backoffMs = Math.min(30_000, 2000 * Math.pow(2, Math.min(rtAttempt, 4)));
    if (rtStatus === "offline") {
      retryTimer = setTimeout(() => setRtAttempt((n) => n + 1), backoffMs);
    }

    return () => {
      if (retryTimer) clearTimeout(retryTimer);
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, election?.id, queryClient, rtAttempt]);

  // Projection mode — compact grid so all positions fit one screen for live monitoring
  const [projection, setProjection] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("results-projection") === "1";
  });
  const [cols, setCols] = useState<number>(() => {
    if (typeof window === "undefined") return 3;
    return Number(localStorage.getItem("results-projection-cols")) || 3;
  });
  useEffect(() => {
    if (typeof window !== "undefined")
      localStorage.setItem("results-projection", projection ? "1" : "0");
  }, [projection]);
  useEffect(() => {
    if (typeof window !== "undefined")
      localStorage.setItem("results-projection-cols", String(cols));
  }, [cols]);

  if (adminLoading || electionLoading) {
    return (
      <div className="rounded-2xl border bg-card p-12 text-center text-muted-foreground">
        Loading…
      </div>
    );
  }

  // Voters: only see results after admin publishes them → redirect to the public results page
  if (!isAdmin) {
    if (election?.results_published) {
      return <Navigate to="/public-results/$electionId" params={{ electionId: election.id }} replace />;
    }
    return (
      <div className="rounded-2xl border bg-card p-12 text-center">
        <h1 className="font-display text-2xl font-semibold">Results not yet published</h1>
        <p className="mt-2 text-muted-foreground">
          Live tallies are restricted to the electoral committee. Final results will appear here once
          the election concludes and the committee publishes them.
        </p>
      </div>
    );
  }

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

  const gridClass =
    cols === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : cols === 3
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        : cols === 4
          ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
          : cols === 5
            ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
            : "grid-cols-2 md:grid-cols-3 lg:grid-cols-6";

  return (
    <div className={projection ? "min-h-screen space-y-4" : "space-y-8"}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className={`font-display font-semibold ${projection ? "text-2xl" : "text-3xl"}`}>
            Live results
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {election.title} · admin-only view
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={async () => {
              if (!tallies || tallies.length === 0) {
                toast.error("No results to export yet");
                return;
              }
              const g = new Map<string, { name: string; rows: Tally[] }>();
              tallies.forEach((t) => {
                if (!g.has(t.position_id)) g.set(t.position_id, { name: t.position_name, rows: [] });
                g.get(t.position_id)!.rows.push(t);
              });
              const groups = [...g.entries()].map(([id, grp]) => ({
                id,
                name: grp.name,
                total: grp.rows.reduce((a, b) => a + Number(b.vote_count), 0),
                rows: grp.rows,
              }));
              try {
                setExporting(true);
                await exportResultsPdf(
                  { title: election.title, startAt: election.start_at, endAt: election.end_at },
                  groups,
                );
                toast.success("Results PDF downloaded");
              } catch (err) {
                toast.error((err as Error).message || "Failed to export PDF");
              } finally {
                setExporting(false);
              }
            }}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-md border bg-card px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-60"
          >
            {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            {exporting ? "Preparing…" : "Download PDF"}
          </button>
          <button
            onClick={async () => {
              if (!tallies || tallies.length === 0) {
                toast.error("No results to export yet");
                return;
              }
              const g = new Map<string, { name: string; rows: Tally[] }>();
              tallies.forEach((t) => {
                if (!g.has(t.position_id)) g.set(t.position_id, { name: t.position_name, rows: [] });
                g.get(t.position_id)!.rows.push(t);
              });
              const groups = [...g.entries()].map(([id, grp]) => ({
                id,
                name: grp.name,
                total: grp.rows.reduce((a, b) => a + Number(b.vote_count), 0),
                rows: grp.rows,
              }));
              try {
                setExporting(true);
                await exportResultsJpeg(
                  { title: election.title, startAt: election.start_at, endAt: election.end_at },
                  groups,
                );
                toast.success("Results image downloaded");
              } catch (err) {
                toast.error((err as Error).message || "Failed to export image");
              } finally {
                setExporting(false);
              }
            }}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-md border bg-card px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-60"
          >
            {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            {exporting ? "Preparing…" : "Download JPEG"}
          </button>
          {/* Projection controls */}
          <div className="inline-flex items-center gap-1 rounded-md border bg-card p-1">
            <button
              onClick={() => setProjection((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium hover:bg-muted"
              title={projection ? "Exit projection mode" : "Enter projection mode"}
            >
              {projection ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              {projection ? "Exit projection" : "Projection mode"}
            </button>
            {projection && (
              <>
                <span className="mx-1 h-4 w-px bg-border" />
                <span className="text-xs text-muted-foreground">Columns:</span>
                {[2, 3, 4, 5, 6].map((n) => (
                  <button
                    key={n}
                    onClick={() => setCols(n)}
                    className={`h-6 w-6 rounded text-xs font-semibold ${
                      cols === n ? "bg-brand text-primary-foreground" : "hover:bg-muted"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </>
            )}
          </div>
          {rtStatus === "live" && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Radio className="h-3 w-3 animate-pulse" /> Live
              {lastEventAt && !projection && (
                <span className="ml-1 text-emerald-700/70 dark:text-emerald-400/70">
                  · last vote {lastEventAt.toLocaleTimeString()}
                </span>
              )}
            </span>
          )}
          {rtStatus === "connecting" && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-400">
              <Loader2 className="h-3 w-3 animate-spin" /> Connecting…
            </span>
          )}
          {rtStatus === "offline" && (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-700 dark:text-red-400">
                <WifiOff className="h-3 w-3" /> Offline — auto-retrying
              </span>
              <button
                onClick={reconnect}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium hover:bg-muted"
              >
                <RefreshCw className="h-3 w-3" /> Retry now
              </button>
            </>
          )}
        </div>
      </div>

      <div className={projection ? `grid gap-3 ${gridClass}` : "space-y-8"}>
        {[...grouped.entries()].map(([pid, group]) => {
          const total = group.rows.reduce((a, b) => a + Number(b.vote_count), 0);
          return (
            <section
              key={pid}
              className={`rounded-2xl border bg-card ${projection ? "p-3" : "p-6"}`}
            >
              <div className={`mb-3 flex items-baseline justify-between gap-2`}>
                <h2
                  className={`font-display font-semibold ${
                    projection ? "text-sm uppercase tracking-wide" : "text-xl"
                  }`}
                >
                  {group.name}
                </h2>
                {projection && (
                  <span className="text-xs text-muted-foreground">{total} votes</span>
                )}
              </div>
              <div className={projection ? "space-y-1.5" : "space-y-3"}>
                {group.rows.map((r, i) => {
                  const pct = total > 0 ? (Number(r.vote_count) / total) * 100 : 0;
                  const photo = candidatePhotoUrl(r.photo_url);
                  const isLeader = i === 0 && total > 0;
                  return (
                    <div key={r.candidate_id} className="flex items-center gap-2">
                      {!projection && (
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
                            <UserRound
                              className="h-6 w-6 text-muted-foreground"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div
                          className={`mb-0.5 flex items-center justify-between gap-2 ${
                            projection ? "text-xs" : "text-sm"
                          }`}
                        >
                          <span
                            className={`flex min-w-0 items-center gap-1.5 truncate font-medium ${
                              isLeader && projection ? "text-brand" : ""
                            }`}
                          >
                            {isLeader && (
                              <Trophy
                                className={`flex-shrink-0 text-gold ${
                                  projection ? "h-3 w-3" : "h-4 w-4"
                                }`}
                              />
                            )}
                            <span className="truncate">{r.candidate_name}</span>
                          </span>
                          <span
                            className={`flex-shrink-0 tabular-nums ${
                              isLeader
                                ? "font-bold text-foreground"
                                : "text-muted-foreground"
                            }`}
                          >
                            {r.vote_count} · {pct.toFixed(1)}%
                          </span>
                        </div>
                        <div
                          className={`overflow-hidden rounded-full bg-muted ${
                            projection ? "h-1.5" : "h-2.5"
                          }`}
                        >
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
    </div>
  );
}
