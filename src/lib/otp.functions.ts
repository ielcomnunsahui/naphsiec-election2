import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Custom OTP flow (bypasses Supabase default emails):
// - request-signup-otp: validates eligibility, stores hashed OTP + payload
// - verify-signup-otp: validates OTP, creates auth user via admin API, seeds profile+role
// - request-reset-otp: sends OTP if email exists
// - verify-reset-otp: validates OTP, updates password via admin API

function generateCode() {
  const n = Math.floor(Math.random() * 1_000_000);
  return n.toString().padStart(6, "0");
}

async function sha256Hex(input: string) {
  const buf = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export const requestSignupOtp = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        matric: z.string().trim().min(3).max(50),
        level: z.string().trim().min(1).max(10),
        email: z.string().trim().email(),
        password: z.string().min(8).max(200),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendOtpEmail } = await import("@/lib/resend.server");

    const matric = data.matric.toUpperCase();
    const email = data.email.toLowerCase();

    // Registration window / open flag check
    const { data: stage } = await supabaseAdmin.rpc("public_stage");
    const row = Array.isArray(stage) ? stage[0] : stage;
    if (!row || (row as { stage?: string }).stage !== "registration") {
      throw new Error("Registration is not currently open.");
    }

    // Eligibility
    const { data: elig } = await supabaseAdmin.rpc("check_eligibility", {
      _matric: matric,
    });
    const eRow = Array.isArray(elig) ? elig[0] : elig;
    if (!eRow?.is_eligible) throw new Error("Matric number not on the approved voter list.");
    if (eRow.already_registered) throw new Error("An account already exists for this matric.");
    if (eRow.level && data.level && eRow.level !== data.level) {
      throw new Error(`Level mismatch — records show ${eRow.level}.`);
    }

    // Also check auth for existing email
    const { data: existing } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();
    if (existing) throw new Error("An account with that email already exists.");

    const code = generateCode();
    const code_hash = await sha256Hex(code);
    const expires_at = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    // Invalidate previous unconsumed OTPs
    await supabaseAdmin
      .from("email_otps")
      .update({ consumed_at: new Date().toISOString() })
      .eq("email", email)
      .eq("purpose", "signup")
      .is("consumed_at", null);

    const { error } = await supabaseAdmin.from("email_otps").insert({
      email,
      purpose: "signup",
      code_hash,
      expires_at,
      payload: { matric, level: data.level, password: data.password },
    });
    if (error) throw new Error(error.message);

    await sendOtpEmail({ to: email, code, purpose: "signup" });
    return { ok: true };
  });

export const verifySignupOtp = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        email: z.string().trim().email(),
        code: z.string().trim().length(6),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendWelcomeEmail } = await import("@/lib/resend.server");
    const email = data.email.toLowerCase();
    const code_hash = await sha256Hex(data.code);

    const { data: otp } = await supabaseAdmin
      .from("email_otps")
      .select("*")
      .eq("email", email)
      .eq("purpose", "signup")
      .is("consumed_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!otp) throw new Error("No pending verification. Please request a new code.");
    if (new Date(otp.expires_at).getTime() < Date.now()) {
      throw new Error("Code expired. Please request a new one.");
    }
    if ((otp.attempts ?? 0) >= 5) {
      throw new Error("Too many attempts. Request a new code.");
    }
    if (otp.code_hash !== code_hash) {
      await supabaseAdmin
        .from("email_otps")
        .update({ attempts: (otp.attempts ?? 0) + 1 })
        .eq("id", otp.id);
      throw new Error("Incorrect code.");
    }

    const payload = otp.payload as { matric: string; level: string; password: string } | null;
    if (!payload) throw new Error("Invalid registration payload.");

    // Create user with email confirmed (we already verified via OTP)
    const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: payload.password,
      email_confirm: true,
      user_metadata: { matric_number: payload.matric, level: payload.level },
    });
    if (createErr || !created.user) {
      throw new Error(createErr?.message ?? "Failed to create account.");
    }

    // handle_new_user trigger already creates profile+role. Consume OTP.
    await supabaseAdmin
      .from("email_otps")
      .update({ consumed_at: new Date().toISOString() })
      .eq("id", otp.id);

    await sendWelcomeEmail({ to: email, matric: payload.matric });
    return { ok: true };
  });

export const requestResetOtp = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ email: z.string().trim().email() }).parse(data),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendOtpEmail } = await import("@/lib/resend.server");
    const email = data.email.toLowerCase();

    // Don't reveal whether the email exists — always claim success.
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (profile) {
      const code = generateCode();
      const code_hash = await sha256Hex(code);
      const expires_at = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      await supabaseAdmin
        .from("email_otps")
        .update({ consumed_at: new Date().toISOString() })
        .eq("email", email)
        .eq("purpose", "password_reset")
        .is("consumed_at", null);

      await supabaseAdmin.from("email_otps").insert({
        email,
        purpose: "password_reset",
        code_hash,
        expires_at,
        payload: { user_id: profile.id },
      });

      await sendOtpEmail({ to: email, code, purpose: "password_reset" });
    }
    return { ok: true };
  });

export const verifyResetOtp = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        email: z.string().trim().email(),
        code: z.string().trim().length(6),
        new_password: z.string().min(8).max(200),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.email.toLowerCase();
    const code_hash = await sha256Hex(data.code);

    const { data: otp } = await supabaseAdmin
      .from("email_otps")
      .select("*")
      .eq("email", email)
      .eq("purpose", "password_reset")
      .is("consumed_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!otp) throw new Error("No pending reset. Please request a new code.");
    if (new Date(otp.expires_at).getTime() < Date.now()) {
      throw new Error("Code expired. Please request a new one.");
    }
    if ((otp.attempts ?? 0) >= 5) {
      throw new Error("Too many attempts. Request a new code.");
    }
    if (otp.code_hash !== code_hash) {
      await supabaseAdmin
        .from("email_otps")
        .update({ attempts: (otp.attempts ?? 0) + 1 })
        .eq("id", otp.id);
      throw new Error("Incorrect code.");
    }

    const payload = otp.payload as { user_id: string } | null;
    if (!payload?.user_id) throw new Error("Invalid reset payload.");

    const { error: updErr } = await supabaseAdmin.auth.admin.updateUserById(payload.user_id, {
      password: data.new_password,
    });
    if (updErr) throw new Error(updErr.message);

    await supabaseAdmin
      .from("email_otps")
      .update({ consumed_at: new Date().toISOString() })
      .eq("id", otp.id);

    return { ok: true };
  });
