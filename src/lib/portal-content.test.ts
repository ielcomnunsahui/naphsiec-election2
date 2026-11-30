import { describe, expect, it } from "vitest";
import { normalizeLeadershipCategory } from "./portal-content";

describe("normalizeLeadershipCategory", () => {
  it("maps the three admin council choices to their public groups", () => {
    expect(normalizeLeadershipCategory("Executive Council")).toBe("executive");
    expect(normalizeLeadershipCategory("Legislative Council")).toBe("legislative");
    expect(normalizeLeadershipCategory("Electoral Committee (NAPHSIEC)")).toBe("electoral");
  });

  it("recognizes the existing legislative alias and ignores unknown categories", () => {
    expect(normalizeLeadershipCategory("legislator")).toBe("legislative");
    expect(normalizeLeadershipCategory("unassigned")).toBeNull();
  });
});