import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  UserRound,
  PartyPopper,
  ShieldCheck,
} from "lucide-react";
import { logAudit } from "@/lib/audit";

export const Route = createFileRoute("/_authenticated/vote")({
  head: () => ({ meta: [{ title: "Cast your vote — NAPHSIEC" }] }),
  component: VotePage,
});

type Candidate = {
  id: string;
  full_name: string;
  level: string | null;
  slogan: string | null;
  manifesto: string | null;
  photo_url: string | null;
  running_mate_name: string | null;
  running_mate_level: string | null;
  running_mate_photo_url: string | null;
  running_mate_role_label: string | null;
};

type Position = {
  id: string;
  name: string;
  description: string | null;
  display_order: number;
  candidates: Candidate[] | null;
};

function VotePage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const { data } = await supabase.from("app_settings").select("*").eq("id", 1).single();
      return data;
    },
  });

  const { data: election } = useQuery({
    queryKey: ["active-election"],
    queryFn: async () => {
      const { data } = await supabase
        .from("elections")
        .select("*")
        .eq("status", "active")
        .maybeSingle();
      return data;
    },
  });

  const { data: positions } = useQuery({
    queryKey: ["positions", election?.id],
    enabled: !!election?.id,
    queryFn: async () => {
      const { data } = await supabase
        .from("positions")
        .select("*, candidates(*)")
        .eq("election_id", election!.id)
        .order("display_order");
      return (data ?? []) as Position[];
    },
  });

  const { data: myVotes } = useQuery({
    queryKey: ["my-votes", user.id],
    queryFn: async () => {
      const { data } = await supabase.from("votes").select("position_id").eq("voter_id", user.id);
      return (data ?? []).map((v) => v.position_id) as string[];
    },
  });

  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  useQuery({
    queryKey: ["photo-urls", positions?.length],
    enabled: !!positions?.length,
    queryFn: async () => {
      const paths = (positions ?? [])
        .flatMap((p) => p.candidates ?? [])
        .flatMap((c) => [c.photo_url, c.running_mate_photo_url])
        .filter((v): v is string => !!v);
      if (paths.length === 0) return {};
      const { data } = await supabase.storage
        .from("candidate-photos")
        .createSignedUrls(paths, 3600);
      const map: Record<string, string> = {};
      (data ?? []).forEach((d) => {
        if (d.path && d.signedUrl) map[d.path] = d.signedUrl;
      });
      setPhotoUrls(map);
      return map;
    },
  });

  // Local selections keyed by position id
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  // Skip positions the user already voted for AND positions with no candidates
  const remainingPositions = useMemo(() => {
    if (!positions) return [];
    const votedSet = new Set(myVotes ?? []);
    return positions.filter(
      (p) => !votedSet.has(p.id) && (p.candidates ?? []).length > 0,
    );
  }, [positions, myVotes]);

  // If the voter has already cast any vote (even for one position), treat the
  // ballot as complete — don't let them go back and hit an undefined position.
  const hasAnyVote = (myVotes?.length ?? 0) > 0;
  useEffect(() => {
    if (hasAnyVote) setDone(true);
  }, [hasAnyVote]);

  if (!settings?.voting_open) {
    return (
      <div className="rounded-2xl border bg-card p-12 text-center">
        <h1 className="font-display text-2xl font-semibold">Voting is not open</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The electoral committee has not yet opened voting. Please check back during the
          announced election period.
        </p>
      </div>
    );
  }

  if (!election) {
    return (
      <div className="rounded-2xl border bg-card p-12 text-center">
        <p className="text-muted-foreground">No active election.</p>
      </div>
    );
  }

  if (done || hasAnyVote) {
    return <DoneScreen electionTitle={election.title} alreadyVoted={hasAnyVote} />;
  }

  if (!positions || positions.length === 0) {
    return (
      <div className="rounded-2xl border bg-card p-12 text-center text-muted-foreground">
        Loading ballot…
      </div>
    );
  }

  if (remainingPositions.length === 0) {
    return <DoneScreen electionTitle={election.title} alreadyVoted />;
  }

  const currentPos = remainingPositions[Math.min(step, remainingPositions.length - 1)];
  const isLast = step >= remainingPositions.length - 1;
  const isFirst = step === 0;
  const selectedForCurrent = selections[currentPos.id];
  const totalSteps = remainingPositions.length;

  const goNext = () => {
    // Voters may skip a position without selecting a candidate
    if (isLast) {
      setShowConfirm(true);
    } else {
      setStep((s) => Math.min(s + 1, remainingPositions.length - 1));
    }
  };

  const goBack = () => setStep((s) => Math.max(0, s - 1));

  async function submitAll() {
    setSubmitting(true);
    try {
      // Only submit positions the voter actually selected (skips are allowed)
      const rows = remainingPositions
        .filter((p) => selections[p.id])
        .map((p) => ({
          voter_id: user.id,
          position_id: p.id,
          candidate_id: selections[p.id],
        }));
      if (rows.length === 0) {
        toast.error("You haven't selected any candidate. Go back and pick at least one, or close the ballot.");
        return;
      }
      const { error } = await supabase.from("votes").insert(rows);
      if (error) {
        toast.error(error.message);
        return;
      }
      await logAudit("vote_cast", { positions: rows.map((r) => r.position_id) });
      qc.setQueryData<string[]>(["my-votes", user.id], (prev) => [
        ...(prev ?? []),
        ...rows.map((r) => r.position_id),
      ]);
      qc.invalidateQueries({ queryKey: ["tallies"] });
      setShowConfirm(false);
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  }

  const candidates = currentPos.candidates ?? [];
  // Compact, uniform card grid. Smaller photos, more candidates per row.
  const gridCols =
    candidates.length === 1
      ? "grid-cols-1 max-w-xs mx-auto"
      : candidates.length === 2
        ? "grid-cols-2 max-w-xl mx-auto"
        : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header + progress */}
      <div>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">{election.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Step {step + 1} of {totalSteps} · Tap a candidate to select, or skip this position
        </p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-brand transition-all duration-500"
            style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {remainingPositions.map((p, i) => (
            <span
              key={p.id}
              className={`h-1.5 flex-1 min-w-8 rounded-full transition ${
                i < step
                  ? "bg-brand"
                  : i === step
                    ? "bg-brand/60"
                    : "bg-muted"
              }`}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={currentPos.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border bg-card p-5 sm:p-6"
        >
          <div className="mb-5">
            <h2 className="font-display text-xl font-semibold sm:text-2xl">{currentPos.name}</h2>
            {currentPos.description && (
              <p className="mt-1 text-sm text-muted-foreground">{currentPos.description}</p>
            )}
          </div>

          <div className={`grid gap-4 ${gridCols}`}>
            {candidates.map((c) => {
              const selected = selectedForCurrent === c.id;
              const photo = c.photo_url ? photoUrls[c.photo_url] : null;
              return (
                <button
                  type="button"
                  key={c.id}
                  aria-pressed={selected}
                  onClick={() =>
                    setSelections((s) => {
                      // Tap the selected card again to deselect (skip this position)
                      if (s[currentPos.id] === c.id) {
                        const { [currentPos.id]: _, ...rest } = s;
                        return rest;
                      }
                      return { ...s, [currentPos.id]: c.id };
                    })
                  }
                  className={`group relative flex h-full flex-col overflow-hidden rounded-xl text-left transition ${
                    selected
                      ? "border-4 border-brand bg-brand/5 shadow-lg ring-4 ring-brand/30 scale-[1.02]"
                      : "border-2 border-border bg-background hover:border-brand/60 hover:shadow-md"
                  }`}
                >
                  {selected && (
                    <span className="absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-xs font-bold text-primary-foreground shadow-lg ring-2 ring-background">
                      <CheckCircle2 className="h-4 w-4" /> SELECTED
                    </span>
                  )}
                  {/* Photo(s) — joint ticket shows two side by side */}
                  {c.running_mate_name ? (
                    <div className="grid aspect-[2/1] w-full grid-cols-2 divide-x divide-background overflow-hidden bg-muted">
                      {[
                        { url: photo, name: c.full_name },
                        {
                          url: c.running_mate_photo_url
                            ? photoUrls[c.running_mate_photo_url]
                            : null,
                          name: c.running_mate_name,
                        },
                      ].map((p, idx) => (
                        <div key={idx} className="relative h-full w-full overflow-hidden">
                          {p.url ? (
                            <img
                              src={p.url}
                              alt={p.name ?? ""}
                              className="h-full w-full object-cover transition group-hover:scale-[1.02]"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <UserRound
                                className="h-10 w-10 text-muted-foreground"
                                aria-hidden="true"
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="aspect-square w-full overflow-hidden bg-muted">
                      {photo ? (
                        <img
                          src={photo}
                          alt={c.full_name}
                          className="h-full w-full object-cover transition group-hover:scale-[1.02]"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <UserRound
                            className="h-12 w-12 text-muted-foreground"
                            aria-hidden="true"
                          />
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-4">
                    {c.running_mate_name ? (
                      <>
                        <span className="mb-1 inline-flex w-fit items-center rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand">
                          Joint ticket
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                              {currentPos.name}
                            </p>
                            <h3 className="truncate font-display text-sm font-semibold">
                              {c.full_name}
                            </h3>
                            {c.level && (
                              <p className="text-xs text-muted-foreground">Level {c.level}</p>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                              {c.running_mate_role_label || "Running mate"}
                            </p>
                            <h3 className="truncate font-display text-sm font-semibold">
                              {c.running_mate_name}
                            </h3>
                            {c.running_mate_level && (
                              <p className="text-xs text-muted-foreground">
                                Level {c.running_mate_level}
                              </p>
                            )}
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="font-display font-semibold">{c.full_name}</h3>
                        {c.level && (
                          <p className="text-xs text-muted-foreground">Level {c.level}</p>
                        )}
                      </>
                    )}
                    {c.slogan && (
                      <p className="mt-2 text-sm italic text-brand">&ldquo;{c.slogan}&rdquo;</p>
                    )}
                    {c.manifesto && (
                      <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                        {c.manifesto}
                      </p>
                    )}
                  </div>

                </button>
              );
            })}
          </div>
        </motion.section>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={goBack}
          disabled={isFirst}
          className="inline-flex items-center gap-1.5 rounded-md border px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </button>
        <div className="text-xs text-muted-foreground">
          {Object.keys(selections).length} / {totalSteps} chosen
        </div>
        <button
          onClick={goNext}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {isLast ? "Review & submit" : selectedForCurrent ? "Next" : "Skip"}
          {!isLast && <ChevronRight className="h-4 w-4" />}
        </button>
      </div>

      {/* Confirmation dialog */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
            onClick={() => !submitting && setShowConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="my-8 w-full max-w-lg rounded-2xl bg-card p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-xl font-semibold">Review your ballot</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Confirm your selections. Votes are final and cannot be changed.
                  </p>
                </div>
                <button
                  onClick={() => !submitting && setShowConfirm(false)}
                  aria-label="Close"
                  className="rounded-md p-1 hover:bg-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <ul className="mt-5 divide-y rounded-xl border">
                {remainingPositions.map((p) => {
                  const chosenId = selections[p.id];
                  const chosen = (p.candidates ?? []).find((c) => c.id === chosenId);
                  return (
                    <li key={p.id} className="flex items-center justify-between gap-3 p-3">
                      <div className="min-w-0">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">
                          {p.name}
                        </div>
                        <div className="truncate font-medium">
                          {chosen ? (
                            chosen.running_mate_name
                              ? `${chosen.full_name} / ${chosen.running_mate_name}`
                              : chosen.full_name
                          ) : (
                            <span className="text-muted-foreground italic">Skipped — no vote will be recorded</span>
                          )}
                        </div>
                      </div>
                      {chosen ? (
                        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-brand" />
                      ) : null}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-4 flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
                <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0" />
                <span>
                  Once submitted, your votes cannot be reversed or edited. Please double-check
                  your selections.
                </span>
              </div>

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
                <button
                  onClick={() => setShowConfirm(false)}
                  disabled={submitting}
                  className="flex-1 rounded-md border py-2.5 text-sm font-medium hover:bg-muted"
                >
                  Go back & edit
                </button>
                <button
                  onClick={submitAll}
                  disabled={
                    submitting ||
                    remainingPositions.every((p) => !selections[p.id])
                  }
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit votes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DoneScreen({
  electionTitle,
  alreadyVoted = false,
}: {
  electionTitle: string;
  alreadyVoted?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-xl rounded-2xl border bg-card p-8 text-center sm:p-12"
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-brand">
        <PartyPopper className="h-8 w-8" />
      </div>
      <h1 className="mt-5 font-display text-2xl font-semibold sm:text-3xl">
        {alreadyVoted ? "You've already cast your vote" : "Congratulations — your vote is in!"}
      </h1>
      <p className="mt-3 text-muted-foreground">
        {alreadyVoted
          ? `Our records show you have already voted in the ${electionTitle}. Each voter can only cast their ballot once.`
          : `Thank you for taking part in the ${electionTitle}. Your ballot has been securely recorded.`}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        Kindly come back once the electoral committee has published the results.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center rounded-md border px-5 py-2.5 text-sm font-medium hover:bg-muted"
        >
          Back to dashboard
        </Link>
      </div>
    </motion.div>
  );
}
