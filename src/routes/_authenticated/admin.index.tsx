import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Users, UserCheck, Vote as VoteIcon, Percent } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const qc = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const { data } = await supabase.from("app_settings").select("*").eq("id", 1).single();
      return data;
    },
  });

  const { data: stats } = useQuery({
    queryKey: ["turnout"],
    refetchInterval: 15_000,
    queryFn: async () => {
      const { data } = await supabase.rpc("turnout_stats");
      const row = Array.isArray(data) ? data[0] : data;
      return row as {
        total_eligible: number;
        total_registered: number;
        total_voted: number;
      } | null;
    },
  });

  async function toggle(field: "registration_open" | "voting_open", val: boolean) {
    const patch = { [field]: val } as { registration_open?: boolean; voting_open?: boolean };
    const { error } = await supabase.from("app_settings").update(patch).eq("id", 1);
    if (error) toast.error(error.message);
    else {
      toast.success(`${field.replace("_", " ")} ${val ? "opened" : "closed"}`);
      qc.invalidateQueries({ queryKey: ["settings"] });
    }
  }

  const turnoutPct =
    stats && Number(stats.total_registered) > 0
      ? (Number(stats.total_voted) / Number(stats.total_registered)) * 100
      : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Stat icon={Users} label="Eligible voters" value={stats?.total_eligible ?? 0} />
        <Stat icon={UserCheck} label="Registered" value={stats?.total_registered ?? 0} />
        <Stat icon={VoteIcon} label="Votes cast (unique voters)" value={stats?.total_voted ?? 0} />
        <Stat icon={Percent} label="Turnout" value={`${turnoutPct.toFixed(1)}%`} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Toggle
          title="Registration"
          desc="Allow students to create accounts."
          open={!!settings?.registration_open}
          onToggle={(v) => toggle("registration_open", v)}
        />
        <Toggle
          title="Voting"
          desc="Allow eligible voters to cast their ballots."
          open={!!settings?.voting_open}
          onToggle={(v) => toggle("voting_open", v)}
        />
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
        <Icon className="h-4 w-4" /> {label}
      </div>
      <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
    </div>
  );
}

function Toggle({
  title,
  desc,
  open,
  onToggle,
}: {
  title: string;
  desc: string;
  open: boolean;
  onToggle: (v: boolean) => void;
}) {
  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold">{title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
          <p className="mt-2 text-sm">
            Status:{" "}
            <span className={open ? "font-medium text-brand" : "text-muted-foreground"}>
              {open ? "Open" : "Closed"}
            </span>
          </p>
        </div>
        <button
          onClick={() => onToggle(!open)}
          className={`rounded-md px-4 py-2 text-sm font-medium ${
            open
              ? "border hover:bg-muted"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          }`}
        >
          {open ? "Close" : "Open"}
        </button>
      </div>
    </div>
  );
}
