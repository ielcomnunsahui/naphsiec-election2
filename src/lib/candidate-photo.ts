// Since the storage workspace policy blocks public buckets, we expose candidate
// photos via a public API route that proxies signed URLs. Callers can use this
// helper to build the URL from a storage path.
export function candidatePhotoUrl(path: string | null | undefined) {
  if (!path) return null;
  return `/api/public/photo/${encodeURIComponent(path)}`;
}
