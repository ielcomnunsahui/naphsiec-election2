import { supabase } from "@/integrations/supabase/client";

export const PORTAL_MEDIA_BUCKET = "portal-media";

/** Public URL for a file stored in the private portal-media bucket. */
export function portalMediaUrl(path: string) {
  return `/api/public/media/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** Anything already absolute or proxied is used as-is. */
export function resolveMediaUrl(value: string | null | undefined) {
  if (!value) return null;
  return value;
}

function slugify(name: string) {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  const ext = dot > 0 ? name.slice(dot).toLowerCase() : "";
  return `${base || "file"}${ext}`;
}

/** Uploads a file to the portal-media bucket and returns a servable URL. */
export async function uploadPortalMedia(file: File, folder = "general") {
  const path = `${folder}/${Date.now()}-${slugify(file.name)}`;
  const { error } = await supabase.storage
    .from(PORTAL_MEDIA_BUCKET)
    .upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw new Error(error.message);
  return portalMediaUrl(path);
}
