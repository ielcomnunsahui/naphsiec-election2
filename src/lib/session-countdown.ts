/** Next 30 October 00:00 (local) after `now` — the academic-session rollover. */
export function nextSessionRollover(now: Date = new Date()): Date {
  const thisYear = new Date(now.getFullYear(), 11, 31);
  return now < thisYear ? thisYear : new Date(now.getFullYear() + 1, 11, 30);
}

export function countdownParts(target: Date, now: Date = new Date()) {
  const ms = Math.max(0, target.getTime() - now.getTime());
  const s = Math.floor(ms / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}
