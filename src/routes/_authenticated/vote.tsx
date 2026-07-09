import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, CheckCircle2, X } from "lucide-react";
import { logAudit } from "@/lib/audit";

export const Route = createFileRoute("/_authenticated/vote")({
  head: () => ({ meta: [{ title: "Cast your vote — NAPHSIEC" }] }),
  component: VotePage,
});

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
      return data ?? [];
    },
  });

  const { data: myVotes } = useQuery({
    queryKey: ["my-votes", user.id],
    queryFn: async () => {
      const { data } = await supabase.from("votes").select("position_id").eq("voter_id", user.id);
      return (data ?? []).map((v) => v.position_id) as string[];
    },
  });

  const [confirm, setConfirm] = useState<{
    positionId: string;
    candidateId: string;
    candidateName: string;
    positionName: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});

  // Sign photo URLs
  useQuery({
    queryKey: ["photo-urls", positions?.length],
    enabled: !!positions?.length,
    queryFn: async () => {
      const paths = (positions ?? [])
        .flatMap((p) => p.candidates ?? [])
        .map((c) => c.photo_url)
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

  async function submitVote() {
    if (!confirm) return;
    setSubmitting(true);
    try {
      const { error } = await supabase.from("votes").insert({
        voter_id: user.id,
        position_id: confirm.positionId,
        candidate_id: confirm.candidateId,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      await logAudit("vote_cast", { position_id: confirm.positionId });
      toast.success(`Vote recorded for ${confirm.positionName}`);
      setConfirm(null);
      qc.invalidateQueries({ queryKey: ["my-votes"] });
    } finally {
      setSubmitting(false);
    }
  }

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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">{election.title}</h1>
        <p className="mt-1 text-muted-foreground">
          Choose one candidate per position. Votes are final and cannot be changed.
        </p>
      </div>

      {(positions ?? []).map((pos) => {
        const voted = myVotes?.includes(pos.id) ?? false;
        return (
          <section key={pos.id} className="rounded-2xl border bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold">{pos.name}</h2>
                {pos.description && (
                  <p className="text-sm text-muted-foreground">{pos.description}</p>
                )}
              </div>
              {voted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Voted
                </span>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(pos.candidates ?? []).map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col overflow-hidden rounded-xl border bg-background"
                >
                  <div className="aspect-square bg-muted">
                    {c.photo_url && photoUrls[c.photo_url] ? (
                      <img
                        src={photoUrls[c.photo_url]}
                        alt={c.full_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl font-display text-muted-foreground">
                        {c.full_name[0]}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-display font-semibold">{c.full_name}</h3>
                    <p className="text-xs text-muted-foreground">Level {c.level}</p>
                    {c.slogan && (
                      <p className="mt-2 text-sm italic text-brand">&ldquo;{c.slogan}&rdquo;</p>
                    )}
                    {c.manifesto && (
                      <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                        {c.manifesto}
                      </p>
                    )}
                    <button
                      disabled={voted}
                      onClick={() =>
                        setConfirm({
                          positionId: pos.id,
                          candidateId: c.id,
                          candidateName: c.full_name,
                          positionName: pos.name,
                        })
                      }
                      className="mt-4 rounded-md bg-primary py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {voted ? "Vote submitted" : "Vote"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      <AnimatePresence>
        {confirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => !submitting && setConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between">
                <h2 className="font-display text-xl font-semibold">Confirm your vote</h2>
                <button onClick={() => !submitting && setConfirm(null)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                You are voting for{" "}
                <span className="font-semibold text-foreground">{confirm.candidateName}</span> as{" "}
                <span className="font-semibold text-foreground">{confirm.positionName}</span>.
                <br />
                <span className="mt-2 block font-medium text-destructive">
                  This action cannot be reversed.
                </span>
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setConfirm(null)}
                  disabled={submitting}
                  className="flex-1 rounded-md border py-2.5 text-sm font-medium hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={submitVote}
                  disabled={submitting}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit vote
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
