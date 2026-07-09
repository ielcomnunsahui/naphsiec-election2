import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

type Status = "draft" | "upcoming" | "active" | "closed" | "archived";

export const Route = createFileRoute("/_authenticated/admin/elections")({
  component: ElectionsPage,
});

function ElectionsPage() {
  const qc = useQueryClient();
  const [showNew, setShowNew] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: elections } = useQuery({
    queryKey: ["elections"],
    queryFn: async () => {
      const { data } = await supabase
        .from("elections")
        .select("*")
        .order("start_at", { ascending: false });
      return data ?? [];
    },
  });

  const selected = elections?.find((e) => e.id === selectedId) ?? elections?.[0];

  const { data: positions } = useQuery({
    queryKey: ["admin-positions", selected?.id],
    enabled: !!selected?.id,
    queryFn: async () => {
      const { data } = await supabase
        .from("positions")
        .select("*")
        .eq("election_id", selected!.id)
        .order("display_order");
      return data ?? [];
    },
  });

  async function updateStatus(id: string, status: Status) {
    const { error } = await supabase.from("elections").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Status updated");
      qc.invalidateQueries({ queryKey: ["elections"] });
    }
  }

  async function deleteElection(id: string) {
    if (!confirm("Delete this election and all positions/candidates?")) return;
    const { error } = await supabase.from("elections").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      qc.invalidateQueries({ queryKey: ["elections"] });
      setSelectedId(null);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-3">
        <button
          onClick={() => setShowNew(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> New election
        </button>
        <div className="space-y-1">
          {(elections ?? []).map((e) => (
            <button
              key={e.id}
              onClick={() => setSelectedId(e.id)}
              className={`w-full rounded-md border p-3 text-left text-sm ${
                selected?.id === e.id ? "border-brand bg-brand/5" : "hover:bg-muted"
              }`}
            >
              <div className="font-medium">{e.title}</div>
              <div className="mt-1 text-xs text-muted-foreground">{e.status}</div>
            </button>
          ))}
        </div>
      </aside>

      <div className="space-y-6">
        {showNew && <NewElectionForm onClose={() => setShowNew(false)} />}

        {selected ? (
          <>
            <div className="rounded-xl border bg-card p-6">
              <h2 className="font-display text-xl font-semibold">{selected.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{selected.description}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {new Date(selected.start_at).toLocaleString()} —{" "}
                {new Date(selected.end_at).toLocaleString()}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(["draft", "upcoming", "active", "closed", "archived"] as Status[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => updateStatus(selected.id, s)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                      selected.status === s
                        ? "border-brand bg-brand text-brand-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    {s}
                  </button>
                ))}
                <button
                  onClick={() => deleteElection(selected.id)}
                  className="ml-auto inline-flex items-center gap-1 rounded-md border border-destructive/40 px-3 py-1.5 text-xs text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
              <ResultsPublishControls
                electionId={selected.id}
                published={!!(selected as { results_published?: boolean }).results_published}
              />
              <VotingWindowEditor
                electionId={selected.id}
                start={selected.start_at}
                end={selected.end_at}
              />
              <RegistrationWindowEditor
                electionId={selected.id}
                start={(selected as { registration_start_at?: string | null }).registration_start_at ?? null}
                end={(selected as { registration_end_at?: string | null }).registration_end_at ?? null}
              />
            </div>

            <PositionsPanel electionId={selected.id} positions={positions ?? []} />
          </>
        ) : (
          <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
            No election selected. Create one to begin.
          </div>
        )}
      </div>
    </div>
  );
}

function NewElectionForm({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    title: "",
    description: "",
    start_at: "",
    end_at: "",
  });
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from("elections").insert({
      title: form.title,
      description: form.description,
      start_at: new Date(form.start_at).toISOString(),
      end_at: new Date(form.end_at).toISOString(),
      status: "draft",
    });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Election created");
    qc.invalidateQueries({ queryKey: ["elections"] });
    onClose();
  }

  return (
    <form onSubmit={save} className="space-y-3 rounded-xl border bg-card p-6">
      <h3 className="font-display font-semibold">New election</h3>
      <input
        required
        placeholder="Election title"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        className="h-10 w-full rounded-md border bg-background px-3 text-sm"
      />
      <textarea
        placeholder="Description"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
        className="min-h-[80px] w-full rounded-md border bg-background px-3 py-2 text-sm"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          Start
          <input
            required
            type="datetime-local"
            value={form.start_at}
            onChange={(e) => setForm({ ...form, start_at: e.target.value })}
            className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm"
          />
        </label>
        <label className="text-sm">
          End
          <input
            required
            type="datetime-local"
            value={form.end_at}
            onChange={(e) => setForm({ ...form, end_at: e.target.value })}
            className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm"
          />
        </label>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          Create
        </button>
        <button type="button" onClick={onClose} className="rounded-md border px-4 py-2 text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}

function PositionsPanel({
  electionId,
  positions,
}: {
  electionId: string;
  positions: { id: string; name: string; description: string | null; num_winners: number }[];
}) {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [winners, setWinners] = useState(1);

  async function addPosition(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("positions").insert({
      election_id: electionId,
      name,
      description: desc,
      num_winners: winners,
      display_order: positions.length,
    });
    if (error) return toast.error(error.message);
    setName("");
    setDesc("");
    setWinners(1);
    qc.invalidateQueries({ queryKey: ["admin-positions"] });
  }

  async function deletePos(id: string) {
    if (!confirm("Delete position and its candidates?")) return;
    await supabase.from("positions").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-positions"] });
  }

  return (
    <div className="rounded-xl border bg-card p-6">
      <h3 className="font-display font-semibold">Positions</h3>
      <form onSubmit={addPosition} className="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_80px_auto]">
        <input
          required
          placeholder="e.g. President"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-10 rounded-md border bg-background px-3 text-sm"
        />
        <input
          placeholder="Description"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="h-10 rounded-md border bg-background px-3 text-sm"
        />
        <input
          type="number"
          min={1}
          value={winners}
          onChange={(e) => setWinners(Number(e.target.value))}
          className="h-10 rounded-md border bg-background px-3 text-sm"
        />
        <button className="rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">
          Add
        </button>
      </form>
      <div className="mt-4 space-y-2">
        {positions.map((p) => (
          <div key={p.id} className="flex items-center justify-between rounded-md border p-3">
            <div>
              <div className="text-sm font-medium">{p.name}</div>
              {p.description && (
                <div className="text-xs text-muted-foreground">{p.description}</div>
              )}
            </div>
            <button
              onClick={() => deletePos(p.id)}
              className="text-xs text-destructive hover:underline"
            >
              Delete
            </button>
          </div>
        ))}
        {positions.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">No positions yet.</p>
        )}
      </div>
    </div>
  );
}

function ResultsPublishControls({ electionId, published }: { electionId: string; published: boolean }) {
  const qc = useQueryClient();
  async function toggle() {
    const patch = {
      results_published: !published,
      results_published_at: !published ? new Date().toISOString() : null,
    };
    const { error } = await supabase.from("elections").update(patch).eq("id", electionId);
    if (error) return toast.error(error.message);
    toast.success(!published ? "Results published publicly" : "Results unpublished");
    qc.invalidateQueries({ queryKey: ["elections"] });
  }
  const publicUrl = typeof window !== "undefined" ? `${window.location.origin}/public-results/${electionId}` : "";
  return (
    <div className="mt-4 rounded-lg border bg-muted/30 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">Publish results</p>
          <p className="text-xs text-muted-foreground">
            {published
              ? "Results are visible to the public on the results page."
              : "Results are hidden from the public. Publish when you're ready to release them."}
          </p>
        </div>
        <button
          onClick={toggle}
          className={`rounded-md px-4 py-2 text-sm font-medium ${
            published
              ? "border hover:bg-muted"
              : "bg-gold text-primary hover:opacity-90"
          }`}
        >
          {published ? "Unpublish" : "Publish results"}
        </button>
      </div>
      {published && publicUrl && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">Public URL:</span>
          <a href={publicUrl} target="_blank" rel="noreferrer" className="text-brand hover:underline break-all">
            {publicUrl}
          </a>
        </div>
      )}
    </div>
  );
}

function RegistrationWindowEditor({
  electionId,
  start,
  end,
}: {
  electionId: string;
  start: string | null;
  end: string | null;
}) {
  const qc = useQueryClient();
  const [s, setS] = useState(start ? toLocalDT(start) : "");
  const [e, setE] = useState(end ? toLocalDT(end) : "");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const { error } = await supabase
      .from("elections")
      .update({
        registration_start_at: s ? new Date(s).toISOString() : null,
        registration_end_at: e ? new Date(e).toISOString() : null,
      })
      .eq("id", electionId);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Registration window updated");
    qc.invalidateQueries({ queryKey: ["elections"] });
  }

  return (
    <div className="mt-3 rounded-lg border bg-muted/30 p-4">
      <p className="text-sm font-semibold">Registration window</p>
      <p className="text-xs text-muted-foreground">
        Landing-page "Register" CTA only appears when registration is toggled open AND the current time is within this window.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-xs">
          Start
          <input
            type="datetime-local"
            value={s}
            onChange={(ev) => setS(ev.target.value)}
            className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm"
          />
        </label>
        <label className="text-xs">
          End
          <input
            type="datetime-local"
            value={e}
            onChange={(ev) => setE(ev.target.value)}
            className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm"
          />
        </label>
      </div>
      <button
        onClick={save}
        disabled={saving}
        className="mt-3 rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save window"}
      </button>
    </div>
  );
}

function toLocalDT(iso: string) {
  const d = new Date(iso);
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 16);
}

function VotingWindowEditor({
  electionId,
  start,
  end,
}: {
  electionId: string;
  start: string;
  end: string;
}) {
  const qc = useQueryClient();
  const [s, setS] = useState(toLocalDT(start));
  const [e, setE] = useState(toLocalDT(end));
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!s || !e) return toast.error("Both start and end are required");
    setSaving(true);
    const { error } = await supabase
      .from("elections")
      .update({
        start_at: new Date(s).toISOString(),
        end_at: new Date(e).toISOString(),
      })
      .eq("id", electionId);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Voting window updated");
    qc.invalidateQueries({ queryKey: ["elections"] });
  }

  return (
    <div className="mt-3 rounded-lg border bg-muted/30 p-4">
      <p className="text-sm font-semibold">Voting window</p>
      <p className="text-xs text-muted-foreground">
        Landing-page "Login to vote" CTA appears when voting is toggled open AND the current time is within this window.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-xs">
          Start
          <input
            type="datetime-local"
            value={s}
            onChange={(ev) => setS(ev.target.value)}
            className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm"
          />
        </label>
        <label className="text-xs">
          End
          <input
            type="datetime-local"
            value={e}
            onChange={(ev) => setE(ev.target.value)}
            className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm"
          />
        </label>
      </div>
      <button
        onClick={save}
        disabled={saving}
        className="mt-3 rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save window"}
      </button>
    </div>
  );
}
