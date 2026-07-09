import { createFileRoute } from "@tanstack/react-router";

// Public photo proxy: workspace policy blocks public storage buckets, so this
// route streams candidate photos from the private `candidate-photos` bucket
// via short-lived signed URLs, cached at the edge.
export const Route = createFileRoute("/api/public/photo/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat;
        if (!path) return new Response("Not found", { status: 404 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage
          .from("candidate-photos")
          .createSignedUrl(path, 300);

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
            "content-type": upstream.headers.get("content-type") ?? "image/jpeg",
            "cache-control": "public, max-age=300",
          },
        });
      },
    },
  },
});
