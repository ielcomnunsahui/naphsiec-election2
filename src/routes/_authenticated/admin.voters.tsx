import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRef, useState } from "react";
import Papa from "papaparse";
import { toast } from "sonner";
import { Upload, Trash2, Loader2, Download, Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/voters")({
  component: VotersPage,
});

interface Row {
  matric_number: string;
  level: string;
  full_name?: string;
}

const CSV_TEMPLATE =
  "matric_number,full_name,level\n22/08PUH001,Jane Doe,400\n22/08PUH002,John Smith,300\n";

function VotersPage() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState("");

  const { data: voters } = useQuery({
    queryKey: ["eligible-voters"],
    queryFn: async () => {
      const { data } = await supabase
        .from("eligible_voters")
        .select("*")
        .order("matric_number")
        .range(0, 49999);
      return data ?? [];
    },
  });

  function downloadTemplate() {
    const blob = new Blob([CSV_TEMPLATE], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "naphsiec-eligible-voters-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    Papa.parse<Row>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, "_"),
      complete: async (res) => {
        const rows = (res.data as Row[])
          .map((r) => ({
            matric_number: String(r.matric_number || "").trim().toUpperCase(),
            level: String(r.level || "").trim(),
            full_name: r.full_name ? String(r.full_name).trim() : null,
          }))
          .filter((r) => r.matric_number && r.level);
        if (rows.length === 0) {
          toast.error("No valid rows. Columns: matric_number, full_name, level");
          setUploading(false);
          return;
        }
        const { error } = await supabase
          .from("eligible_voters")
          .upsert(rows, { onConflict: "matric_number" });
        setUploading(false);
        if (error) toast.error(error.message);
        else {
          toast.success(`Uploaded ${rows.length} voters`);
          qc.invalidateQueries({ queryKey: ["eligible-voters"] });
        }
        if (fileRef.current) fileRef.current.value = "";
      },
      error: (err) => {
        toast.error(err.message);
        setUploading(false);
      },
    });
  }

  async function deleteOne(matric: string) {
    if (!confirm(`Remove ${matric} from eligible list?`)) return;
    const { error } = await supabase.from("eligible_voters").delete().eq("matric_number", matric);
    if (error) toast.error(error.message);
    else {
      toast.success("Removed");
      qc.invalidateQueries({ queryKey: ["eligible-voters"] });
    }
  }

  async function deleteAll() {
    if (!confirm("Delete ALL eligible voters? This cannot be undone.")) return;
    const { error } = await supabase.from("eligible_voters").delete().neq("matric_number", "");
    if (error) toast.error(error.message);
    else {
      toast.success("Cleared");
      qc.invalidateQueries({ queryKey: ["eligible-voters"] });
    }
  }

  const filtered = (voters ?? []).filter(
    (v) =>
      !filter ||
      v.matric_number.toLowerCase().includes(filter.toLowerCase()) ||
      v.level.includes(filter) ||
      (v.full_name ?? "").toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={downloadTemplate}
          className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
        >
          <Download className="h-4 w-4" /> CSV template
        </button>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          Upload CSV
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleFile}
          />
        </label>
        <span className="text-xs text-muted-foreground">
          Columns: <code className="rounded bg-muted px-1">matric_number, full_name, level</code>
        </span>
        <div className="ml-auto flex gap-2">
          <input
            placeholder="Search name / matric / level"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          />
          <button
            onClick={deleteAll}
            className="inline-flex items-center gap-1 rounded-md border border-destructive/40 px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-4 w-4" /> Delete all
          </button>
        </div>
      </div>

      <ManualAddForm />

      <div className="rounded-xl border bg-card">
        <div className="border-b p-4 text-sm text-muted-foreground">
          {filtered.length} of {voters?.length ?? 0} voters
        </div>
        <div className="max-h-[60vh] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Full name</th>
                <th className="p-3">Matric number</th>
                <th className="p-3">Level</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => (
                <tr key={v.matric_number} className="border-t">
                  <td className="p-3">{v.full_name ?? <span className="text-muted-foreground">—</span>}</td>
                  <td className="p-3 font-mono">{v.matric_number}</td>
                  <td className="p-3">{v.level}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => deleteOne(v.matric_number)}
                      className="text-xs text-destructive hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-muted-foreground">
                    No voters. Upload a CSV or add one manually to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ManualAddForm() {
  const qc = useQueryClient();
  const [full_name, setFull] = useState("");
  const [matric, setMatric] = useState("");
  const [level, setLevel] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from("eligible_voters").upsert(
      {
        matric_number: matric.trim().toUpperCase(),
        level: level.trim(),
        full_name: full_name.trim() || null,
      },
      { onConflict: "matric_number" },
    );
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Voter added");
    setFull("");
    setMatric("");
    setLevel("");
    qc.invalidateQueries({ queryKey: ["eligible-voters"] });
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-2 rounded-xl border bg-card p-4 sm:grid-cols-[1.5fr_1fr_100px_auto]"
    >
      <input
        required
        placeholder="Full name"
        value={full_name}
        onChange={(e) => setFull(e.target.value)}
        className="h-10 rounded-md border bg-background px-3 text-sm"
      />
      <input
        required
        placeholder="Matric number (e.g. 22/08PUH001)"
        value={matric}
        onChange={(e) => setMatric(e.target.value.toUpperCase())}
        className="h-10 rounded-md border bg-background px-3 text-sm font-mono"
      />
      <input
        required
        placeholder="Level"
        value={level}
        onChange={(e) => setLevel(e.target.value)}
        className="h-10 rounded-md border bg-background px-3 text-sm"
      />
      <button
        disabled={saving}
        className="inline-flex h-10 items-center justify-center gap-1 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60"
      >
        <Plus className="h-4 w-4" /> Add voter
      </button>
    </form>
  );
}
