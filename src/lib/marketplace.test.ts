import { describe, it, expect } from "vitest";
import { driveImageUrl, discountedPrice } from "./marketplace";

describe("marketplace", () => {
  it("applies percentage discount", () => {
    expect(discountedPrice(5000, 20)).toBe(4000);
    expect(discountedPrice(5000, 0)).toBe(5000);
  });
  it("converts Google Drive share links", () => {
    expect(driveImageUrl("https://drive.google.com/file/d/abc_123/view?usp=sharing")).toBe(
      "https://drive.google.com/thumbnail?id=abc_123&sz=w1000",
    );
    expect(driveImageUrl("https://drive.google.com/open?id=drive-file_456&usp=sharing")).toBe(
      "https://drive.google.com/thumbnail?id=drive-file_456&sz=w1000",
    );
    expect(driveImageUrl("https://drive.google.com/uc?export=download&id=download_789")).toBe(
      "https://drive.google.com/thumbnail?id=download_789&sz=w1000",
    );
    expect(driveImageUrl("https://x.com/a.jpg")).toBe("https://x.com/a.jpg");
  });
});
