/** Turns common Google Drive share links into embeddable image URLs. */
export function driveImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "drive.google.com" && !parsed.hostname.endsWith(".drive.google.com")) {
      return url;
    }
    const fileId = parsed.pathname.match(/\/file\/d\/([^/]+)/)?.[1] ?? parsed.searchParams.get("id");
    return fileId
      ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1000`
      : url;
  } catch {
    return url;
  }
}

/** Final price after a percentage discount, rounded to 2dp. */
export function discountedPrice(price: number, discountPercent: number): number {
  const d = Math.min(Math.max(discountPercent || 0, 0), 100);
  return Math.round(price * (1 - d / 100) * 100) / 100;
}

export function formatNaira(n: number) {
  return "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 2 });
}
