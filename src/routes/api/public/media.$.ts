import { createFileRoute } from "@tanstack/react-router";

// Public media proxy: the workspace policy blocks public storage buckets, so
// portal media (photos, covers, documents) is streamed from the private
// `portal-media` bucket through short-lived signed URLs, cached at the edge.
export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat;
        if (!path) return new Response("Not found", { status: 404 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage
          .from("portal-media")
          .createSignedUrl(decodeURIComponent(path), 600);

        if (error || !data?.signedUrl) {
          return new Response("Not found", { status: 404 });
        }

        const upstream = await fetch(data.signedUrl);
        if (!upstream.ok || !upstream.body) {
          return new Response("Upstream error", { status: 502 });
        }
        return new Response(upstream.body, {
          status: 200,
          headers: {
            "content-type": upstream.headers.get("content-type") ?? "application/octet-stream",
            "cache-control": "public, max-age=600",
          },
        });
      },
    },
  },
});
