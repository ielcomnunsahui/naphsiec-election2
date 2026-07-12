import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, ShieldAlert, Eye, EyeOff, MessageCircle, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { resolveMatricEmail } from "@/lib/auth.functions";
import {
  requestSignupOtp,
  verifySignupOtp,
  requestResetOtp,
  verifyResetOtp,
} from "@/lib/otp.functions";
import { useServerFn } from "@tanstack/react-start";
import { logAudit } from "@/lib/audit";
import { BrandMark } from "@/components/brand-mark";

type Stage = {
  stage: "none" | "registration" | "voting" | "upcoming" | "concluded" | "results";
  election_title: string | null;
};

function useStage() {
  return useQuery({
    queryKey: ["public-stage"],
    refetchInterval: 30_000,
    queryFn: async () => {
      const { data } = await supabase.rpc("public_stage");
      const row = Array.isArray(data) ? data[0] : data;
      return (row ?? { stage: "none", election_title: null }) as Stage;
    },
  });
}

type Mode = "login" | "register" | "forgot";

const searchSchema = z.object({
  mode: z.enum(["login", "register", "forgot"]).optional().default("login"),
});

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({ meta: [{ title: "Sign in — NAPHSIEC E-Voting" }] }),
  validateSearch: searchSchema,
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  return (
    <div className="grid min-h-dvh md:grid-cols-2">
      <div className="hidden bg-primary text-primary-foreground md:flex md:flex-col md:justify-between md:p-12">
        <BrandMark className="[&_span]:text-primary-foreground" />
        <div>
          <h2 className="font-display text-4xl font-semibold leading-tight">
            Your voice.
            <br />
            <span className="text-brand">Your vote.</span>
            <br />
            Verified.
          </h2>
          <p className="mt-4 max-w-sm text-sm text-primary-foreground/70">
            NAPHSIEC ensures every ballot cast at Al-Hikmah University Chapter is secure,
            anonymous, and counted.
          </p>
        </div>
        <p className="text-xs text-primary-foreground/50">
          Independent Electoral Committee · NAPHS Al-Hikmah
        </p>
      </div>
      <div className="flex items-center justify-center p-6 md:p-12">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="mb-6 md:hidden">
            <BrandMark />
          </div>
          {mode === "register" ? (
            <RegisterFlow />
          ) : mode === "forgot" ? (
            <ForgotFlow />
          ) : (
            <LoginForm />
          )}
        </motion.div>
      </div>
    </div>
  );
}

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <h1 className="font-display text-2xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input
        {...props}
        className="h-11 w-full rounded-md border bg-background px-3 text-sm outline-none ring-brand/30 transition focus:border-brand focus:ring-2"
      />
    </label>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  required,
  minLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
}) {
  const [show, setShow] = useState(false);
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          className="h-11 w-full rounded-md border bg-background px-3 pr-11 text-sm outline-none ring-brand/30 transition focus:border-brand focus:ring-2"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </label>
  );
}

const WHATSAPP_NUMBER = "2349016029114";
function IneligibleDialog({
  matric,
  onClose,
}: {
  matric: string;
  onClose: () => void;
}) {
  const message = encodeURIComponent(
    `Hello NAPHSIEC Electoral Committee,\n\nMy matric number ${matric.toUpperCase()} is not on the approved voter list, but I believe I should be eligible to vote in the upcoming NAPHS Al-Hikmah election.\n\nPlease review my details and add me to the eligible voter list.\n\nFull name: \nLevel: \nDepartment: Public Health\n\nThank you.`,
  );
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-semibold">Not on the voter list</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-muted-foreground hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 space-y-3 text-sm">
          <p>
            The matric number{" "}
            <span className="font-mono font-semibold">{matric.toUpperCase()}</span> is not on the
            approved voter list for this election.
          </p>
          <p className="text-muted-foreground">
            If you believe this is a mistake, contact the NAPHSIEC Electoral Committee on WhatsApp
            with your details and they'll review your eligibility.
          </p>
        </div>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-[#25D366] text-sm font-medium text-white hover:bg-[#20b858]"
          >
            <MessageCircle className="h-4 w-4" />
            Message on WhatsApp
          </a>
          <button
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
          >
            Close
          </button>
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          NAPHSIEC · +234 901 602 9114
        </p>
      </div>
    </div>
  );
}

function TabSwitch({ current }: { current: Mode }) {
  return (
    <div className="mt-6 flex justify-center gap-4 text-sm">
      {current !== "login" && (
        <Link to="/auth" search={{ mode: "login" as const }} className="text-brand hover:underline">
          Sign in
        </Link>
      )}
      {current !== "register" && (
        <Link
          to="/auth"
          search={{ mode: "register" as const }}
          className="text-brand hover:underline"
        >
          Register
        </Link>
      )}
      {current !== "forgot" && (
        <Link
          to="/auth"
          search={{ mode: "forgot" as const }}
          className="text-muted-foreground hover:underline"
        >
          Forgot password?
        </Link>
      )}
    </div>
  );
}

function LoginForm() {
  const navigate = useNavigate();
  const resolve = useServerFn(resolveMatricEmail);
  const { data: stage } = useStage();
  const [loading, setLoading] = useState(false);
  const [matric, setMatric] = useState("");
  const [password, setPassword] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { email } = await resolve({ data: { matric } });
      if (!email) {
        toast.error("No account found for that matric number.");
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        toast.error(error.message);
        return;
      }
      await logAudit("login", { matric });
      toast.success("Welcome back!");
      navigate({ to: "/dashboard" });
    } finally {
      setLoading(false);
    }
  }

  const votingClosed = stage?.stage === "concluded" || stage?.stage === "results";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Header title="Sign in" subtitle="Enter your matric number and password." />
      {votingClosed && (
        <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
          <ShieldAlert className="mt-0.5 h-4 w-4 text-amber-600" />
          <div>
            <p className="font-medium">Voting has concluded</p>
            <p className="text-xs text-muted-foreground">
              You can still sign in to view your ballot receipt or results when published.
            </p>
          </div>
        </div>
      )}
      <Field
        label="Matric number"
        required
        placeholder="22/08PUH001"
        value={matric}
        onChange={(e) => setMatric(e.target.value.trim().toUpperCase())}
        autoComplete="username"
      />
      <PasswordField
        label="Password"
        value={password}
        onChange={setPassword}
        autoComplete="current-password"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
      </button>
      <TabSwitch current="login" />
    </form>
  );
}

const passwordSchema = z
  .object({
    password: z.string().min(8, "At least 8 characters"),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });

type EligibilityRow = {
  is_eligible: boolean;
  level: string | null;
  full_name: string | null;
  already_registered: boolean;
};

const REG_STORAGE_KEY = "naphsiec.register.otp";
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes, matches server

type RegPersist = {
  step: "matric" | "email" | "otp" | "password" | "done";
  matric: string;
  email: string;
  password: string;
  code: string;
  elig: EligibilityRow | null;
  expiresAt: number;
};

function loadReg(): RegPersist | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(REG_STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as RegPersist;
    if (!p.expiresAt || Date.now() > p.expiresAt) {
      sessionStorage.removeItem(REG_STORAGE_KEY);
      return null;
    }
    return p;
  } catch {
    return null;
  }
}

function RegisterFlow() {
  const requestOtp = useServerFn(requestSignupOtp);
  const verifyOtp = useServerFn(verifySignupOtp);
  const { data: stage } = useStage();
  const persisted = useRef<RegPersist | null>(loadReg()).current;
  const [step, setStep] = useState<RegPersist["step"]>(persisted?.step ?? "matric");
  const [loading, setLoading] = useState(false);
  const [matric, setMatric] = useState(persisted?.matric ?? "");
  const [elig, setElig] = useState<EligibilityRow | null>(persisted?.elig ?? null);
  const [email, setEmail] = useState(persisted?.email ?? "");
  const [code, setCode] = useState(persisted?.code ?? "");
  const [password, setPassword] = useState(persisted?.password ?? "");
  const [confirm, setConfirm] = useState(persisted?.password ?? "");
  const [expiresAt, setExpiresAt] = useState<number>(persisted?.expiresAt ?? 0);
  const [now, setNow] = useState(() => Date.now());
  const [ineligibleOpen, setIneligibleOpen] = useState(false);

  // Persist state (except when done)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (step === "matric" || step === "done") {
      sessionStorage.removeItem(REG_STORAGE_KEY);
      return;
    }
    const payload: RegPersist = {
      step,
      matric,
      email,
      password,
      code,
      elig,
      expiresAt: expiresAt || Date.now() + OTP_TTL_MS,
    };
    sessionStorage.setItem(REG_STORAGE_KEY, JSON.stringify(payload));
  }, [step, matric, email, password, code, elig, expiresAt]);

  // Countdown tick while on OTP step
  useEffect(() => {
    if (step !== "otp") return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [step]);

  const remainingMs = Math.max(0, expiresAt - now);
  const remainingLabel = (() => {
    const s = Math.ceil(remainingMs / 1000);
    return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  })();


  const registrationClosed = stage && stage.stage !== "registration";

  if (registrationClosed && step === "matric") {
    return (
      <div className="space-y-4">
        <Header title="Registration closed" subtitle="Voter registration is not open at the moment." />
        <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <p className="font-medium">Registration has ended</p>
          <p className="mt-1 text-xs text-muted-foreground">
            The electoral committee is not currently accepting new registrations. Please check
            back later or contact NAPHSIEC.
          </p>
        </div>
        <TabSwitch current="register" />
      </div>
    );
  }

  async function checkMatric(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const upper = matric.trim().toUpperCase();
      const { data, error } = await supabase.rpc("check_eligibility", { _matric: upper });
      if (error) throw error;
      const row = (Array.isArray(data) ? data[0] : data) as EligibilityRow | null;
      if (!row?.is_eligible) {
        setIneligibleOpen(true);
        return;
      }
      if (row.already_registered) {
        toast.error("An account already exists for this matric number.");
        return;
      }
      setElig(row);
      setStep("email");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Check failed");
    } finally {
      setLoading(false);
    }
  }

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!elig) return;
    setLoading(true);
    try {
      // Password will be finalised in a later step; use a random placeholder that the
      // server accepts (min 8 chars) — we replace it after OTP verification via reset.
      // Instead, capture the real password at the password step. To keep the existing
      // server flow (which needs the password in the OTP payload), we defer sending
      // until after the user chooses a password. So here we just move to OTP display
      // form once we've collected email + password. We collect password on this step.
      // (Handled below in a combined email + password step.)
      await requestOtp({
        data: {
          matric: matric.toUpperCase(),
          level: elig.level ?? "",
          email: email.toLowerCase(),
          password,
        },
      });
      toast.success("Verification code sent.");
      setExpiresAt(Date.now() + OTP_TTL_MS);
      setCode("");
      setStep("otp");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send code");
    } finally {
      setLoading(false);
    }
  }

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    const parsed = passwordSchema.safeParse({ password, confirm });
    if (!parsed.success) return toast.error(parsed.error.issues[0]?.message ?? "Invalid");
    // Now trigger OTP send since we have all the info
    await sendOtp(e);
  }

  async function onVerify(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 6) return toast.error("Enter the 6-digit code");
    setLoading(true);
    try {
      await verifyOtp({ data: { email: email.toLowerCase(), code } });
      toast.success("Account created successfully");
      setStep("done");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  async function resendCode() {
    setLoading(true);
    try {
      await requestOtp({
        data: {
          matric: matric.toUpperCase(),
          level: elig?.level ?? "",
          email: email.toLowerCase(),
          password,
        },
      });
      toast.success("New code sent.");
      setExpiresAt(Date.now() + OTP_TTL_MS);
      setCode("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to resend");
    } finally {
      setLoading(false);
    }
  }

  if (step === "done") {
    return (
      <div className="space-y-4">
        <Header
          title="Account created 🎉"
          subtitle="Your voter account is ready. Sign in with your matric number and password."
        />
        <Link
          to="/auth"
          search={{ mode: "login" as const }}
          className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (step === "otp") {
    return (
      <form onSubmit={onVerify} className="space-y-4">
        <Header
          title="Enter verification code"
          subtitle={`We sent a 6-digit code to ${email}. Check your inbox (and spam folder).`}
        />
        <div className="text-center text-sm text-muted-foreground">
          {remainingMs > 0 ? (
            <>Code expires in <span className="font-mono">{remainingLabel}</span></>
          ) : (
            <>Code expired — request a new one below.</>
          )}
        </div>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="000000"
          maxLength={6}
          className="h-14 w-full rounded-md border bg-background text-center font-mono text-2xl tracking-[0.5em] outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Verify & create account
        </button>
        <div className="flex justify-between text-sm">
          <button type="button" onClick={() => setStep("password")} className="text-muted-foreground hover:underline">
            ← Back
          </button>
          <button type="button" onClick={resendCode} disabled={loading} className="text-brand hover:underline">
            Resend code
          </button>
        </div>
      </form>
    );
  }

  if (step === "password") {
    return (
      <form onSubmit={submitPassword} className="space-y-4">
        <Header
          title="Create your password"
          subtitle="Choose a password to secure your voter account."
        />
        <EligibilityCard matric={matric} elig={elig} />
        <PasswordField
          label="Password"
          value={password}
          onChange={setPassword}
          required
          minLength={8}
          autoComplete="new-password"
        />
        <PasswordField
          label="Confirm password"
          value={confirm}
          onChange={setConfirm}
          required
          minLength={8}
          autoComplete="new-password"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Send verification code
        </button>
        <div className="text-sm">
          <button type="button" onClick={() => setStep("email")} className="text-muted-foreground hover:underline">
            ← Back to email
          </button>
        </div>
      </form>
    );
  }

  if (step === "email") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return toast.error("Enter a valid email address");
          }
          setStep("password");
        }}
        className="space-y-4"
      >
        <Header title="Your email address" subtitle="We'll send you a 6-digit verification code." />
        <EligibilityCard matric={matric} elig={elig} />
        <Field
          label="Email address"
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value.trim())}
        />
        <button
          type="submit"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground"
        >
          Continue
        </button>
        <div className="text-sm">
          <button type="button" onClick={() => setStep("matric")} className="text-muted-foreground hover:underline">
            ← Back
          </button>
        </div>
      </form>
    );
  }

  return (
    <>
      <form onSubmit={checkMatric} className="space-y-4">
        <Header
          title="Register to vote"
          subtitle="Step 1 of 4 — enter your matric number to verify eligibility."
        />
        <Field
          label="Matric number"
          required
          placeholder="22/08PUH001"
          value={matric}
          onChange={(e) => setMatric(e.target.value.trim().toUpperCase())}
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Verify eligibility
        </button>
        <TabSwitch current="register" />
      </form>
      {ineligibleOpen && (
        <IneligibleDialog matric={matric} onClose={() => setIneligibleOpen(false)} />
      )}
    </>
  );
}

function EligibilityCard({
  matric,
  elig,
}: {
  matric: string;
  elig: EligibilityRow | null;
}) {
  if (!elig) return null;
  return (
    <div className="rounded-md border border-brand/40 bg-brand/5 p-3 text-sm">
      <div className="flex items-start gap-2">
        <CheckCircle2 className="mt-0.5 h-4 w-4 text-brand" />
        <div>
          <p className="font-medium">Eligible voter confirmed</p>
          <p className="mt-1 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">
              {elig.full_name ?? "Name not on file"}
            </span>{" "}
            · Matric{" "}
            <span className="font-mono">{matric.toUpperCase()}</span>
            {elig.level && <> · Level {elig.level}</>}
          </p>
        </div>
      </div>
    </div>
  );
}


const FORGOT_STORAGE_KEY = "naphsiec.forgot.otp";
type ForgotPersist = {
  step: "email" | "otp" | "done";
  email: string;
  code: string;
  expiresAt: number;
};
function loadForgot(): ForgotPersist | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(FORGOT_STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as ForgotPersist;
    if (!p.expiresAt || Date.now() > p.expiresAt) {
      sessionStorage.removeItem(FORGOT_STORAGE_KEY);
      return null;
    }
    return p;
  } catch {
    return null;
  }
}

function ForgotFlow() {
  const requestReset = useServerFn(requestResetOtp);
  const verifyReset = useServerFn(verifyResetOtp);
  const persisted = useRef<ForgotPersist | null>(loadForgot()).current;
  const [step, setStep] = useState<ForgotPersist["step"]>(persisted?.step ?? "email");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState(persisted?.email ?? "");
  const [code, setCode] = useState(persisted?.code ?? "");
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [expiresAt, setExpiresAt] = useState<number>(persisted?.expiresAt ?? 0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (step === "email" || step === "done") {
      sessionStorage.removeItem(FORGOT_STORAGE_KEY);
      return;
    }
    sessionStorage.setItem(
      FORGOT_STORAGE_KEY,
      JSON.stringify({ step, email, code, expiresAt } satisfies ForgotPersist),
    );
  }, [step, email, code, expiresAt]);

  useEffect(() => {
    if (step !== "otp") return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [step]);

  const remainingMs = Math.max(0, expiresAt - now);
  const remainingLabel = (() => {
    const s = Math.ceil(remainingMs / 1000);
    return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  })();

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await requestReset({ data: { email: email.toLowerCase() } });
      toast.success("If an account exists, a code has been sent.");
      setExpiresAt(Date.now() + OTP_TTL_MS);
      setCode("");
      setStep("otp");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }


  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 6) return toast.error("Enter the 6-digit code");
    if (pwd.length < 8) return toast.error("Password must be at least 8 characters");
    if (pwd !== pwd2) return toast.error("Passwords do not match");
    setLoading(true);
    try {
      await verifyReset({
        data: { email: email.toLowerCase(), code, new_password: pwd },
      });
      setStep("done");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  if (step === "done") {
    return (
      <div className="space-y-4">
        <Header title="Password reset" subtitle="Your password has been updated. You can now sign in." />
        <Link
          to="/auth"
          search={{ mode: "login" as const }}
          className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (step === "otp") {
    return (
      <form onSubmit={verify} className="space-y-4">
        <Header title="Reset your password" subtitle={`Enter the 6-digit code sent to ${email} and choose a new password.`} />
        <div className="text-center text-sm text-muted-foreground">
          {remainingMs > 0 ? (
            <>Code expires in <span className="font-mono">{remainingLabel}</span></>
          ) : (
            <>Code expired — request a new one.</>
          )}
        </div>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          placeholder="000000"
          maxLength={6}
          className="h-14 w-full rounded-md border bg-background text-center font-mono text-2xl tracking-[0.5em] outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
        />
        <PasswordField label="New password" value={pwd} onChange={setPwd} required minLength={8} autoComplete="new-password" />
        <PasswordField label="Confirm new password" value={pwd2} onChange={setPwd2} required minLength={8} autoComplete="new-password" />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Update password
        </button>
        <div className="text-center text-sm">
          <button type="button" onClick={() => setStep("email")} className="text-muted-foreground hover:underline">
            ← Use a different email
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={sendCode} className="space-y-4">
      <Header title="Reset password" subtitle="Enter your registered email address." />
      <Field
        label="Email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value.trim())}
      />
      <button
        type="submit"
        disabled={loading}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />} Send reset code
      </button>
      <TabSwitch current="forgot" />
    </form>
  );
}
