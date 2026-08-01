import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export type FieldType = "text" | "textarea" | "number" | "date" | "datetime" | "boolean";

export interface CrudField {
  name: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  placeholder?: string;
  colSpan?: 1 | 2;
}

type Row = Record<string, unknown>;

// The generated Supabase types are table-literal based; this portal drives many
// tables through one generic surface, so we go through a loosened client here.
const db = supabase as unknown as {
  from: (table: string) => {
    select: (cols: string) => {
      order: (col: string, opts?: { ascending?: boolean }) => Promise<{ data: Row[] | null; error: { message: string } | null }>;
    };
    insert: (values: Row) => Promise<{ error: { message: string } | null }>;
    update: (values: Row) => {
      eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
    };
    delete: () => {
      eq: (col: string, val: unknown) => Promise<{ error: { message: string } | null }>;
    };
  };
};

function emptyDraft(fields: CrudField[]): Row {
  const d: Row = {};
  for (const f of fields) d[f.name] = f.type === "boolean" ? false : "";
  return d;
}

function normalize(fields: CrudField[], draft: Row): Row {
  const out: Row = {};
  for (const f of fields) {
    const v = draft[f.name];
    if (f.type === "boolean") out[f.name] = !!v;
    else if (f.type === "number") out[f.name] = v === "" || v == null ? null : Number(v);
    else out[f.name] = v === "" ? null : v;
  }
  return out;
}

export function ContentCrud({
  table,
  title,
  description,
  fields,
  orderBy = "created_at",
  ascending = false,
  columns,
}: {
  table: string;
  title: string;
  description?: string;
  fields: CrudField[];
  orderBy?: string;
  ascending?: boolean;
  columns: { name: string; label: string }[];
}) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Row | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: rows, isLoading } = useQuery({
    queryKey: ["content", table],
    queryFn: async () => {
      const { data, error } = await db.from(table).select("*").order(orderBy, { ascending });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  const save = useMutation({
    mutationFn: async (payload: Row) => {
      const values = normalize(fields, payload);
      const { error } = editingId
        ? await db.from(table).update(values).eq("id", editingId)
        : await db.from(table).insert(values);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success(editingId ? "Record updated" : "Record added");
      setDraft(null);
      setEditingId(null);
      qc.invalidateQueries({ queryKey: ["content", table] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.from(table).delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Record deleted");
      qc.invalidateQueries({ queryKey: ["content", table] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setDraft(emptyDraft(fields));
          }}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Add new
        </button>
      </div>

      {draft && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate(draft);
          }}
          className="rounded-2xl border bg-card p-5"
        >
          <div className="flex items-center justify-between">
            <p className="font-medium">{editingId ? "Edit record" : "New record"}</p>
            <button
              type="button"
              aria-label="Close form"
              onClick={() => {
                setDraft(null);
                setEditingId(null);
              }}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <label
                key={f.name}
                className={`flex flex-col gap-1.5 text-sm ${
                  f.type === "textarea" || f.colSpan === 2 ? "sm:col-span-2" : ""
                }`}
              >
                <span className="font-medium">
                  {f.label}
                  {f.required && <span className="text-destructive"> *</span>}
                </span>
                {f.type === "textarea" ? (
                  <textarea
                    rows={3}
                    required={f.required}
                    value={String(draft[f.name] ?? "")}
                    placeholder={f.placeholder}
                    onChange={(e) => setDraft({ ...draft, [f.name]: e.target.value })}
                    className="rounded-md border bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-ring"
                  />
                ) : f.type === "boolean" ? (
                  <input
                    type="checkbox"
                    checked={!!draft[f.name]}
                    onChange={(e) => setDraft({ ...draft, [f.name]: e.target.checked })}
                    className="h-5 w-5 self-start accent-brand"
                  />
                ) : (
                  <input
                    type={
                      f.type === "number"
                        ? "number"
                        : f.type === "date"
                          ? "date"
                          : f.type === "datetime"
                            ? "datetime-local"
                            : "text"
                    }
                    required={f.required}
                    value={String(draft[f.name] ?? "")}
                    placeholder={f.placeholder}
                    onChange={(e) => setDraft({ ...draft, [f.name]: e.target.value })}
                    className="rounded-md border bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-ring"
                  />
                )}
              </label>
            ))}
          </div>
          <div className="mt-5 flex gap-2">
            <button
              type="submit"
              disabled={save.isPending}
              className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground hover:opacity-90 disabled:opacity-60"
            >
              {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? "Save changes" : "Create"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              {columns.map((c) => (
                <th key={c.name} className="px-4 py-3 font-medium">
                  {c.label}
                </th>
              ))}
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-muted-foreground">
                  Loading…
                </td>
              </tr>
            )}
            {!isLoading && (rows ?? []).length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-10 text-center text-muted-foreground">
                  No records yet — use “Add new” to create the first one.
                </td>
              </tr>
            )}
            {(rows ?? []).map((r) => (
              <tr key={String(r.id)} className="border-t align-top">
                {columns.map((c) => (
                  <td key={c.name} className="max-w-[22rem] px-4 py-3">
                    {typeof r[c.name] === "boolean"
                      ? r[c.name]
                        ? "Yes"
                        : "No"
                      : (r[c.name] as string) || "—"}
                  </td>
                ))}
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button
                    type="button"
                    aria-label="Edit"
                    onClick={() => {
                      const next = emptyDraft(fields);
                      for (const f of fields) next[f.name] = r[f.name] ?? next[f.name];
                      setEditingId(String(r.id));
                      setDraft(next);
                    }}
                    className="mr-1 rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete"
                    onClick={() => {
                      if (confirm("Delete this record permanently?")) remove.mutate(String(r.id));
                    }}
                    className="rounded-md p-2 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
