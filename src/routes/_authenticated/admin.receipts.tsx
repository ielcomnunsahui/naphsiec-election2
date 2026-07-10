import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/receipts")({
  component: ReceiptsPage,
});

function ReceiptsPage() {
  const { data } = useQuery({
    queryKey: ["receipts"],
    refetchInterval: 15_000,
    queryFn: async () => {
      const { data } = await supabase.rpc("admin_vote_receipts").range(0, 49999);
      return (data ?? []) as {
        matric_number: string;
        level: string;
        position_name: string;
        voted_at: string;
      }[];
    },
  });

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-brand/5 p-4 text-sm">
        <p className="font-medium text-brand">Ballot secrecy is preserved</p>
        <p className="mt-1 text-muted-foreground">
          You can see who voted and when — never who they voted for. This is enforced at the
          database level.
        </p>
      </div>
      <div className="rounded-xl border bg-card">
        <div className="max-h-[70vh] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Matric</th>
                <th className="p-3">Level</th>
                <th className="p-3">Position</th>
                <th className="p-3">Time</th>
              </tr>
            </thead>
            <tbody>
              {(data ?? []).map((r, i) => (
                <tr key={i} className="border-t">
                  <td className="p-3 font-mono">{r.matric_number}</td>
                  <td className="p-3">{r.level}</td>
                  <td className="p-3">{r.position_name}</td>
                  <td className="p-3 text-muted-foreground">
                    {new Date(r.voted_at).toLocaleString()}
                  </td>
                </tr>
              ))}
              {(!data || data.length === 0) && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-muted-foreground">
                    No votes cast yet.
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
