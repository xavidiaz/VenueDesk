/** Format minutes-after-midnight (0–1440) as HH:MM. */
export function minutesToTime(m: number): string {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

/** Format an ISO datetime string to a locale-friendly short form. */
export function formatDatetime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Format YYYY-MM-DD to a short locale date. */
export function formatDate(ymd: string): string {
  const d = new Date(ymd + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/** Today as YYYY-MM-DD. */
export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Convert "HH:MM" to minutes-after-midnight. */
export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

/** True if the given day + end minute is in the past. */
export function isPast(day: string, endMinute: number): boolean {
  const endDate = new Date(`${day}T00:00:00`);
  endDate.setMinutes(endMinute);
  return endDate.getTime() < Date.now();
}
