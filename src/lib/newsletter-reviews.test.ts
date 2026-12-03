import { describe, expect, it } from "vitest";
import { isValidNewsletterRating } from "./newsletter-reviews";

describe("newsletter review ratings", () => {
  it("accepts whole-star ratings from 1 through 5 and rejects out-of-range values", () => {
    expect(isValidNewsletterRating(1)).toBe(true);
    expect(isValidNewsletterRating(5)).toBe(true);
    expect(isValidNewsletterRating(0)).toBe(false);
    expect(isValidNewsletterRating(6)).toBe(false);
    expect(isValidNewsletterRating(2.5)).toBe(false);
  });
});