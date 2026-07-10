import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Ensures the default admin account exists. Idempotent, safe to call repeatedly.
// Runs on the hidden admin login page load so the account is provisioned on first use.
export const ensureDefaultAdmin = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const DEFAULT_ADMIN_EMAIL = "naphsiecalhikmah@gmail.com";
  const DEFAULT_ADMIN_PASSWORD = "Naphs@2026";
  const DEFAULT_ADMIN_MATRIC = "NAPHSIEC-ADMIN";

  const { data: existingProfile } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("email", DEFAULT_ADMIN_EMAIL)
    .maybeSingle();

  let userId = existingProfile?.id ?? null;

  if (!userId) {
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: DEFAULT_ADMIN_EMAIL,
      password: DEFAULT_ADMIN_PASSWORD,
      email_confirm: true,
      user_metadata: {
        matric_number: DEFAULT_ADMIN_MATRIC,
        level: "ADMIN",
        full_name: "NAPHSIEC Administrator",
      },
    });
    if (error && !`${error.message}`.toLowerCase().includes("already")) {
      return { ok: false, error: error.message };
    }
    userId = created?.user?.id ?? null;
    if (!userId) {
      // fall back — perhaps user existed in auth but not profile; look up
      const { data: list } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
      userId = list?.users?.find((u) => u.email === DEFAULT_ADMIN_EMAIL)?.id ?? null;
    }
  }

  if (!userId) return { ok: false, error: "Failed to resolve admin user id" };

  // Ensure profile exists
  await supabaseAdmin.from("profiles").upsert(
    {
      id: userId,
      email: DEFAULT_ADMIN_EMAIL,
      matric_number: DEFAULT_ADMIN_MATRIC,
      level: "ADMIN",
      full_name: "NAPHSIEC Administrator",
    },
    { onConflict: "id" },
  );

  // Ensure admin role
  await supabaseAdmin.from("user_roles").upsert(
    { user_id: userId, role: "admin" },
    { onConflict: "user_id,role" },
  );

  return { ok: true };
});

// Verifies an email belongs to an admin before login, so students cannot log in through /naphsiec-control.
export const isAdminEmail = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ email: z.string().email() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.email.toLowerCase();
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();
    if (!profile) return { isAdmin: false };
    const { data: role } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", profile.id)
      .eq("role", "admin")
      .maybeSingle();
    return { isAdmin: !!role };
  });
