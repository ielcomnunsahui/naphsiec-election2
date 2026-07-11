import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ShieldCheck, Vote, BarChart3, Lock, ArrowRight, Clock, Trophy } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import sealUrl from "@/assets/naphsiec-seal.png";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NAPHSIEC E-Voting — Secure. Transparent. Credible Elections." },
      {
        name: "description",
        content:
          "Official online election platform of NAPHS, Al-Hikmah University Chapter. Register, verify, and cast your vote with confidence.",
      },
      { property: "og:title", content: "NAPHSIEC E-Voting Platform" },
      { property: "og:description", content: "Secure. Transparent. Credible Elections." },
      { property: "og:type", content: "website" },
      { property: "og:image", content: sealUrl },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: sealUrl },
    ],
  }),
  component: Landing,
});

type Stage = {
  stage: "none" | "registration" | "voting" | "upcoming" | "concluded" | "results";
  election_id: string | null;
  election_title: string | null;
  registration_open: boolean;
  voting_open: boolean;
  results_published: boolean;
  registration_start_at: string | null;
  registration_end_at: string | null;
  voting_start_at: string | null;
  voting_end_at: string | null;
};

const EMPTY_STAGE: Stage = {
  stage: "none",
  election_id: null,
  election_title: null,
  registration_open: false,
  voting_open: false,
  results_published: false,
  registration_start_at: null,
  registration_end_at: null,
  voting_start_at: null,
  voting_end_at: null,
};

function Landing() {
  const { data: stage } = useQuery({
    queryKey: ["public-stage"],
    refetchInterval: 30_000,
    queryFn: async () => {
      const { data } = await supabase.rpc("public_stage");
      const row = Array.isArray(data) ? data[0] : data;
      return (row ?? EMPTY_STAGE) as Stage;
    },
  });

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b bg-background/80 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <BrandMark />
          <div className="flex items-center gap-2">
            {stage?.stage === "voting" && (
              <Link
                to="/auth"
                search={{ mode: "login" as const }}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Login to vote
              </Link>
            )}
            {stage?.stage === "registration" && (
              <Link
                to="/auth"
                search={{ mode: "register" as const }}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Register
              </Link>
            )}
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 20%, var(--color-brand) 0, transparent 40%), radial-gradient(circle at 80% 80%, var(--color-gold) 0, transparent 40%)",
          }}
          aria-hidden
        />
        <div className="container-page relative grid gap-12 py-20 md:grid-cols-2 md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col justify-center"
          >
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
              <ShieldCheck className="h-3.5 w-3.5" />
              Independent Electoral Committee
            </span>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-tight md:text-6xl">
              Secure. Transparent.
              <br />
              <span className="text-brand">Credible Elections.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">
              The official e-voting platform of the Nigerian Association of Public Health
              Students, Al-Hikmah University Chapter. One student, one vote — verifiable,
              anonymous, and auditable.
            </p>

            <StageCta stage={stage ?? EMPTY_STAGE} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center justify-center"
          >
            <div className="relative">
              <div className="absolute inset-0 -m-8 rounded-full bg-gradient-to-br from-brand/20 via-transparent to-gold/20 blur-3xl" />
              <img
                src={sealUrl}
                alt="NAPHSIEC seal"
                className="relative w-80 rounded-full shadow-2xl md:w-96"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-t bg-muted/30 py-20">
        <div className="container-page">
          <h2 className="font-display text-3xl font-semibold">Built for election integrity</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Lock,
                title: "Ballot secrecy",
                text: "Admins can see who voted and when — never for whom. Enforced at the database level.",
              },
              {
                icon: Vote,
                title: "One-vote-per-position",
                text: "Database constraints prevent duplicate votes. Every ballot is immutable once cast.",
              },
              {
                icon: BarChart3,
                title: "Live results",
                text: "Aggregate tallies stream in real time. Publish results with one click.",
              },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border bg-card p-6">
                <f.icon className="h-6 w-6 text-brand" />
                <h3 className="mt-4 font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t py-10">
        <div className="container-page flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
          <BrandMark size={32} showText={false} />
          <p>
            &copy; {new Date().getFullYear()} NAPHSIEC · Al-Hikmah University Chapter, Ilorin
          </p>
        </div>
      </footer>
    </div>
  );
}

function useCountdown(target: string | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!target) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [target]);
  if (!target) return null;
  const ms = new Date(target).getTime() - now;
  if (isNaN(ms) || ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return { days, hours, mins, secs };
}

function Countdown({ target, label }: { target: string | null; label: string }) {
  const c = useCountdown(target);
  if (!c) return null;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return (
    <div className="mt-5 rounded-2xl border-2 border-brand/20 bg-gradient-to-br from-brand/5 via-card to-gold/5 p-6 shadow-lg">
      <div className="mb-4 flex items-center gap-2">
        <Clock className="h-4 w-4 text-brand" />
        <span className="text-xs font-semibold uppercase tracking-widest text-brand">
          {label}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        <TimeBox v={c.days} unit="Days" />
        <TimeBox v={c.hours} unit="Hours" pad={pad} />
        <TimeBox v={c.mins} unit="Minutes" pad={pad} />
        <TimeBox v={c.secs} unit="Seconds" pad={pad} />
      </div>
    </div>
  );
}

function TimeBox({
  v,
  unit,
  pad,
}: {
  v: number;
  unit: string;
  pad?: (n: number) => string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-primary px-2 py-4 text-primary-foreground shadow-md sm:py-5">
      <span className="font-display text-3xl font-bold tabular-nums leading-none sm:text-5xl md:text-6xl">
        {pad ? pad(v) : v}
      </span>
      <span className="mt-2 text-[10px] font-medium uppercase tracking-wider text-primary-foreground/70 sm:text-xs">
        {unit}
      </span>
    </div>
  );
}

function StageCta({ stage }: { stage: Stage }) {
  switch (stage.stage) {
    case "registration":
      return (
        <div className="mt-8 space-y-3">
          <div className="flex flex-wrap gap-3">
            <Link
              to="/auth"
              search={{ mode: "register" as const }}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Register now <ArrowRight className="h-4 w-4" />
            </Link>
            {stage.registration_end_at && (
              <span className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" /> Registration closes{" "}
                {new Date(stage.registration_end_at).toLocaleString()}
              </span>
            )}
          </div>
          <Countdown target={stage.registration_end_at} label="Registration closes in" />
        </div>
      );
    case "voting":
      return (
        <div className="mt-8 space-y-3">
          <div className="flex flex-wrap gap-3">
            <Link
              to="/auth"
              search={{ mode: "login" as const }}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Login to vote <ArrowRight className="h-4 w-4" />
            </Link>
            {stage.voting_end_at && (
              <span className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" /> Voting closes{" "}
                {new Date(stage.voting_end_at).toLocaleString()}
              </span>
            )}
          </div>
          <Countdown target={stage.voting_end_at} label="Voting closes in" />
        </div>
      );
    case "results":
      return (
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/public-results/$electionId"
            params={{ electionId: stage.election_id! }}
            className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-3 text-sm font-semibold text-primary hover:opacity-90"
          >
            <Trophy className="h-4 w-4" /> View election results
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs text-muted-foreground">
            {stage.election_title} · Results published
          </span>
        </div>
      );
    case "concluded":
      return (
        <div className="mt-8 space-y-3">
          <div className="inline-flex flex-col items-start gap-1 rounded-md border bg-muted/50 px-4 py-3 text-sm">
            <span className="font-medium">Voting has concluded</span>
            <span className="text-xs text-muted-foreground">
              {stage.election_title ? `${stage.election_title} · ` : ""}Results will be
              announced by the electoral committee shortly.
            </span>
          </div>
        </div>
      );
    case "upcoming":
      return (
        <div className="mt-8 space-y-3">
          <div className="inline-flex flex-col items-start gap-1 rounded-md border bg-brand/5 px-4 py-3 text-sm">
            <span className="font-medium text-brand">Upcoming: {stage.election_title ?? "Election"}</span>
            {stage.registration_start_at && (
              <span className="text-xs text-muted-foreground">
                Registration opens {new Date(stage.registration_start_at).toLocaleString()}
              </span>
            )}
            {!stage.registration_start_at && stage.voting_start_at && (
              <span className="text-xs text-muted-foreground">
                Voting opens {new Date(stage.voting_start_at).toLocaleString()}
              </span>
            )}
          </div>
          <Countdown
            target={stage.registration_start_at ?? stage.voting_start_at}
            label={stage.registration_start_at ? "Registration opens in" : "Voting opens in"}
          />
        </div>
      );
    case "none":
    default:
      return (
        <div className="mt-8">
          <div className="inline-flex flex-col items-start gap-1 rounded-md border bg-muted/50 px-4 py-3 text-sm">
            <span className="font-medium">No active election</span>
            <span className="text-xs text-muted-foreground">
              Check back when the electoral committee announces the next election.
            </span>
          </div>
        </div>
      );
  }
}
