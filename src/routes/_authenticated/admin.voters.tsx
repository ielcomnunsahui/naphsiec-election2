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
    if (!/\.csv$/i.test(file.name)) {
      toast.error("Please upload a .csv file", {
        description: "Export your spreadsheet as CSV (Comma Separated Values) and try again.",
      });
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setUploading(true);
    Papa.parse<Row>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, "_"),
      complete: async (res) => {
        try {
          const headers = (res.meta.fields ?? []).map((h) => h.toLowerCase());
          const missing = ["matric_number", "level"].filter((c) => !headers.includes(c));
          if (missing.length) {
            toast.error(`Missing required column${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}`, {
              description: "Your CSV header row must include: matric_number, full_name, level. Download the template above for the correct format.",
            });
            return;
          }

          const invalidRows: { line: number; reason: string }[] = [];
          const dupInFile = new Map<string, number[]>();
          const cleaned: { matric_number: string; level: string; full_name: string | null }[] = [];

          (res.data as Row[]).forEach((r, idx) => {
            const line = idx + 2; // header = line 1
            const matric = String(r.matric_number || "").trim().toUpperCase();
            const level = String(r.level || "").trim();
            const full_name = r.full_name ? String(r.full_name).trim() : "";
            if (!matric && !level && !full_name) return; // skip blank
            if (!matric) return invalidRows.push({ line, reason: "missing matric_number" });
            if (!level) return invalidRows.push({ line, reason: `missing level (matric ${matric})` });
            const lines = dupInFile.get(matric) ?? [];
            lines.push(line);
            dupInFile.set(matric, lines);
            cleaned.push({ matric_number: matric, level, full_name: full_name || null });
          });

          const fileDuplicates = [...dupInFile.entries()].filter(([, v]) => v.length > 1);
          if (fileDuplicates.length) {
            const preview = fileDuplicates
              .slice(0, 5)
              .map(([m, lines]) => `• ${m} (rows ${lines.join(", ")})`)
              .join("\n");
            const more = fileDuplicates.length > 5 ? `\n…and ${fileDuplicates.length - 5} more` : "";
            toast.error(`${fileDuplicates.length} duplicate matric number${fileDuplicates.length > 1 ? "s" : ""} in your CSV`, {
              description: `Remove the extra rows and re-upload:\n${preview}${more}`,
              duration: 12000,
            });
            return;
          }

          if (invalidRows.length) {
            const preview = invalidRows.slice(0, 5).map((r) => `• Row ${r.line}: ${r.reason}`).join("\n");
            const more = invalidRows.length > 5 ? `\n…and ${invalidRows.length - 5} more` : "";
            toast.error(`${invalidRows.length} invalid row${invalidRows.length > 1 ? "s" : ""} in CSV`, {
              description: `Fix these rows and re-upload:\n${preview}${more}`,
              duration: 12000,
            });
            return;
          }

          if (cleaned.length === 0) {
            toast.error("No valid rows found", {
              description: "Your CSV appears to be empty. Add at least one voter under the header row.",
            });
            return;
          }

          // Detect which will be new vs updates (already in DB)
          const matrics = cleaned.map((r) => r.matric_number);
          const existingSet = new Set<string>();
          // chunked lookup to avoid URL length limits
          for (let i = 0; i < matrics.length; i += 500) {
            const chunk = matrics.slice(i, i + 500);
            const { data: existing } = await supabase
              .from("eligible_voters")
              .select("matric_number")
              .in("matric_number", chunk);
            existing?.forEach((e) => existingSet.add(e.matric_number));
          }
          const updates = cleaned.filter((r) => existingSet.has(r.matric_number)).length;
          const inserts = cleaned.length - updates;

          const { error } = await supabase
            .from("eligible_voters")
            .upsert(cleaned, { onConflict: "matric_number" });

          if (error) {
            const msg = error.message.toLowerCase();
            if (msg.includes("permission") || msg.includes("rls") || msg.includes("policy")) {
              toast.error("You don't have permission to upload voters", {
                description: "Only admins can modify the eligible voters list. Sign in with an admin account.",
              });
            } else if (msg.includes("duplicate") || msg.includes("unique")) {
              toast.error("Database rejected duplicate entries", {
                description: "Some matric numbers already exist. This should have been handled automatically — please try again or contact support.",
              });
            } else {
              toast.error("Upload failed", { description: error.message });
            }
            return;
          }

          toast.success(
            `Uploaded ${cleaned.length} voter${cleaned.length > 1 ? "s" : ""}`,
            {
              description:
                updates > 0
                  ? `${inserts} added • ${updates} updated (existing matric numbers were refreshed)`
                  : `All ${inserts} were new entries.`,
            },
          );
          qc.invalidateQueries({ queryKey: ["eligible-voters"] });
        } finally {
          setUploading(false);
          if (fileRef.current) fileRef.current.value = "";
        }
      },
      error: (err) => {
        toast.error("Could not read CSV file", {
          description: `${err.message}. Make sure the file is a valid CSV and not corrupted.`,
        });
        setUploading(false);
        if (fileRef.current) fileRef.current.value = "";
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
