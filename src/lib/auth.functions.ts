import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Resolve matric number to email so students can log in with matric.
// Uses admin client server-side to look up the profile.
export const resolveMatricEmail = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ matric: z.string().trim().min(3).max(50) }).parse(data),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("email")
      .eq("matric_number", data.matric.toUpperCase())
      .maybeSingle();
    if (error) return { email: null as string | null };
    return { email: profile?.email ?? null };
  });
