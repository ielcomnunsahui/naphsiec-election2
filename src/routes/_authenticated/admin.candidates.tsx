import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { candidatePhotoUrl } from "@/lib/candidate-photo";

export const Route = createFileRoute("/_authenticated/admin/candidates")({
  component: CandidatesPage,
});

type PositionRow = {
  id: string;
  name: string;
  election_id: string;
  display_order: number | null;
};

type CandidateRow = {
  id: string;
  full_name: string;
  level: string;
  photo_url: string | null;
  position_id: string;
};

function CandidatesPage() {
  const qc = useQueryClient();
  const [electionId, setElectionId] = useState<string>("");
  const [dialog, setDialog] = useState<{ positionId: string; positionName: string } | null>(null);

  const { data: elections } = useQuery({
    queryKey: ["admin-elections-list"],
    queryFn: async () => {
      const { data } = await supabase
        .from("elections")
        .select("id, title")
        .order("start_at", { ascending: false });
      return data ?? [];
    },
  });

  // Auto-select if exactly one election
  useEffect(() => {
    if (!electionId && elections && elections.length === 1) {
      setElectionId(elections[0].id);
    }
  }, [elections, electionId]);

  const { data: positions } = useQuery({
    queryKey: ["positions-by-election", electionId],
    enabled: !!electionId,
    queryFn: async () => {
      const { data } = await supabase
        .from("positions")
        .select("id, name, election_id, display_order")
        .eq("election_id", electionId)
        .order("display_order");
      return (data ?? []) as PositionRow[];
    },
  });

  const { data: candidates } = useQuery({
    queryKey: ["candidates-by-election", electionId],
    enabled: !!electionId && !!positions?.length,
    queryFn: async () => {
      const ids = (positions ?? []).map((p) => p.id);
      if (!ids.length) return [] as CandidateRow[];
      const { data } = await supabase
        .from("candidates")
        .select("id, full_name, level, photo_url, position_id")
        .in("position_id", ids)
        .order("full_name");
      return (data ?? []) as CandidateRow[];
    },
  });

  const byPosition = useMemo(() => {
    const map = new Map<string, CandidateRow[]>();
    (candidates ?? []).forEach((c) => {
      if (!map.has(c.position_id)) map.set(c.position_id, []);
      map.get(c.position_id)!.push(c);
    });
    return map;
  }, [candidates]);

  async function del(id: string) {
    if (!confirm("Delete candidate?")) return;
    await supabase.from("candidates").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["candidates-by-election"] });
  }

  return (
    <div className="space-y-6">
      {(elections?.length ?? 0) !== 1 && (
        <div className="rounded-xl border bg-card p-4">
          <label className="text-sm font-medium">Election</label>
          <select
            value={electionId}
            onChange={(e) => setElectionId(e.target.value)}
            className="mt-1 h-10 w-full max-w-md rounded-md border bg-background px-3 text-sm"
          >
            <option value="">Select an election…</option>
            {(elections ?? []).map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {electionId && positions?.length === 0 && (
        <div className="rounded-2xl border bg-card p-12 text-center text-muted-foreground">
          No positions yet. Add positions in Elections first.
        </div>
      )}

      {electionId &&
        (positions ?? []).map((pos) => {
          const rows = byPosition.get(pos.id) ?? [];
          return (
            <section key={pos.id} className="rounded-2xl border bg-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">{pos.name}</h2>
                <button
                  onClick={() => setDialog({ positionId: pos.id, positionName: pos.name })}
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <Plus className="h-4 w-4" /> Add candidate
                </button>
              </div>
              {rows.length === 0 ? (
                <p className="text-sm text-muted-foreground">No candidates yet.</p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {rows.map((c) => {
                    const photo = candidatePhotoUrl(c.photo_url);
                    return (
                      <div key={c.id} className="rounded-xl border bg-background p-4">
                        <div className="flex items-start gap-3">
                          <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-full bg-muted">
                            {photo ? (
                              <img src={photo} alt={c.full_name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center font-display text-muted-foreground">
                                {c.full_name[0]}
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-display font-semibold">{c.full_name}</h3>
                            <p className="text-xs text-muted-foreground">Level {c.level}</p>
                          </div>
                          <button
                            onClick={() => del(c.id)}
                            className="text-destructive hover:opacity-70"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}

      {dialog && (
        <AddCandidateDialog
          positionId={dialog.positionId}
          positionName={dialog.positionName}
          onClose={() => setDialog(null)}
          onSaved={() => {
            setDialog(null);
            qc.invalidateQueries({ queryKey: ["candidates-by-election"] });
          }}
        />
      )}
    </div>
  );
}

function AddCandidateDialog({
  positionId,
  positionName,
  onClose,
  onSaved,
}: {
  positionId: string;
  positionName: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [fullName, setFullName] = useState("");
  const [level, setLevel] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  // Joint ticket (e.g. President + Vice President)
  const [jointTicket, setJointTicket] = useState(false);
  const [mateName, setMateName] = useState("");
  const [mateLevel, setMateLevel] = useState("");
  const [mateRole, setMateRole] = useState("Vice President");
  const [mateFile, setMateFile] = useState<File | null>(null);

  async function uploadPhoto(f: File) {
    const path = `${positionId}/${Date.now()}-${f.name.replace(/[^\w.\-]/g, "_")}`;
    const { error: upErr } = await supabase.storage.from("candidate-photos").upload(path, f);
    if (upErr) throw upErr;
    return path;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const photo_url = file ? await uploadPhoto(file) : null;
      const running_mate_photo_url = jointTicket && mateFile ? await uploadPhoto(mateFile) : null;
      const matric = `AUTO-${Date.now().toString(36).toUpperCase()}`;
      const { error } = await supabase.from("candidates").insert({
        position_id: positionId,
        full_name: fullName,
        level,
        matric_number: matric,
        photo_url,
        ...(jointTicket
          ? {
              running_mate_name: mateName,
              running_mate_level: mateLevel,
              running_mate_role_label: mateRole || "Vice President",
              running_mate_photo_url,
            }
          : {}),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);
      if (error) throw error;
      toast.success("Candidate added");
      onSaved();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onClick={() => !saving && onClose()}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="my-8 w-full max-w-md space-y-4 rounded-2xl bg-card p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold">Add candidate</h2>
            <p className="text-sm text-muted-foreground">{positionName}</p>
          </div>
          <button type="button" onClick={onClose} disabled={saving}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Full name</label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Level</label>
          <input
            required
            placeholder="e.g. 300"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          />
        </div>

        <label className="inline-flex w-full cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted">
          <Upload className="h-4 w-4" />
          {file ? file.name : "Upload profile photo"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>

        {/* Joint ticket toggle — use for President + Vice President */}
        <div className="rounded-md border bg-muted/30 p-3">
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={jointTicket}
              onChange={(e) => setJointTicket(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              <span className="font-medium">Joint ticket</span>
              <span className="ml-1 text-muted-foreground">
                (adds a running mate, e.g. Vice President)
              </span>
            </span>
          </label>

          {jointTicket && (
            <div className="mt-3 space-y-3 border-t pt-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">Running mate role</label>
                <input
                  value={mateRole}
                  onChange={(e) => setMateRole(e.target.value)}
                  placeholder="Vice President"
                  className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Running mate full name</label>
                <input
                  required={jointTicket}
                  value={mateName}
                  onChange={(e) => setMateName(e.target.value)}
                  className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Running mate level</label>
                <input
                  required={jointTicket}
                  placeholder="e.g. 300"
                  value={mateLevel}
                  onChange={(e) => setMateLevel(e.target.value)}
                  className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                />
              </div>
              <label className="inline-flex w-full cursor-pointer items-center gap-2 rounded-md border bg-background px-3 py-2 text-sm hover:bg-muted">
                <Upload className="h-4 w-4" />
                {mateFile ? mateFile.name : "Upload running mate photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setMateFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex-1 rounded-md border py-2.5 text-sm font-medium hover:bg-muted"
          >
            Cancel
          </button>
          <button
            disabled={saving}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Add
          </button>
        </div>
      </form>
    </div>
  );
}
