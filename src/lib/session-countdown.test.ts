import { describe, it, expect } from "vitest";
import { nextSessionRollover, countdownParts } from "./session-countdown";

describe("session countdown", () => {
  it("targets 30 October of the same year before the rollover", () => {
    const t = nextSessionRollover(new Date(2026, 5, 1));
    expect([t.getFullYear(), t.getMonth(), t.getDate()]).toEqual([2026, 9, 30]);
  });
  it("targets next year's 30 October once the rollover has passed", () => {
    const t = nextSessionRollover(new Date(2026, 10, 30));
    expect([t.getFullYear(), t.getMonth(), t.getDate()]).toEqual([2027, 9, 30]);
  });
  it("splits the remaining time into days/hours/minutes/seconds", () => {
    const now = new Date(2026, 9, 28, 0, 0, 0);
    expect(countdownParts(new Date(2026, 9, 30), now)).toEqual({ days: 2, hours: 0, minutes: 0, seconds: 0 });
  });
});
