/** Turns a Google Drive share link into a direct image URL; other URLs pass through. */
export function driveImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
  return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1000` : url;
}

/** Final price after a percentage discount, rounded to 2dp. */
export function discountedPrice(price: number, discountPercent: number): number {
  const d = Math.min(Math.max(discountPercent || 0, 0), 100);
  return Math.round(price * (1 - d / 100) * 100) / 100;
}

export function formatNaira(n: number) {
  return "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 2 });
}
