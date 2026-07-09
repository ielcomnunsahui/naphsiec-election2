import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/admin/registered")({
  component: RegisteredVotersPage,
});

function RegisteredVotersPage() {
  const [filter, setFilter] = useState("");

  const { data: voters, isLoading } = useQuery({
    queryKey: ["admin-registered-voters"],
    refetchInterval: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_registered_voters");
      if (error) throw error;
      return data ?? [];
    },
  });

  const filtered = (voters ?? []).filter(
    (v) =>
      !filter ||
      (v.full_name ?? "").toLowerCase().includes(filter.toLowerCase()) ||
      v.matric_number.toLowerCase().includes(filter.toLowerCase()) ||
      v.email.toLowerCase().includes(filter.toLowerCase()) ||
      (v.level ?? "").includes(filter),
  );

  function exportCsv() {
    const rows = [
      ["Full name", "Matric number", "Level", "Email", "Registered at"],
      ...filtered.map((v) => [
        v.full_name ?? "",
        v.matric_number,
        v.level ?? "",
        v.email,
        new Date(v.created_at).toISOString(),
      ]),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "naphsiec-registered-voters.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">Registered voters</h2>
          <p className="text-sm text-muted-foreground">
            Students who have completed registration. Administrators are excluded.
          </p>
        </div>
        <div className="ml-auto flex gap-2">
          <input
            placeholder="Search name / matric / email / level"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          />
          <button
            onClick={exportCsv}
            className="rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="rounded-xl border bg-card">
        <div className="border-b p-4 text-sm text-muted-foreground">
          {filtered.length} of {voters?.length ?? 0} registered
        </div>
        <div className="max-h-[60vh] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Full name</th>
                <th className="p-3">Matric number</th>
                <th className="p-3">Level</th>
                <th className="p-3">Email</th>
                <th className="p-3">Registered</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => (
                <tr key={v.id} className="border-t">
                  <td className="p-3">
                    {v.full_name ?? <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="p-3 font-mono">{v.matric_number}</td>
                  <td className="p-3">{v.level ?? "—"}</td>
                  <td className="p-3">{v.email}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {new Date(v.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    No registered voters yet.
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
