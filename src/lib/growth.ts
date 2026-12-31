import { differenceInCalendarDays, endOfWeek, isWithinInterval, startOfWeek } from "date-fns";
import { parseLocalDate, toDateKey } from "./journey";

export function getBestStreak(dates: string[]): number {
  const unique = [...new Set(dates)].sort();
  let best = 0;
  let current = 0;
  let previous: string | undefined;

  for (const date of unique) {
    current = previous && differenceInCalendarDays(parseLocalDate(date), parseLocalDate(previous)) === 1
      ? current + 1
      : 1;
    best = Math.max(best, current);
    previous = date;
  }

  return best;
}

export function getWeekCount(dates: string[], reference = new Date()): number {
  const start = startOfWeek(reference, { weekStartsOn: 1 });
  const end = endOfWeek(reference, { weekStartsOn: 1 });
  return dates.filter((date) => isWithinInterval(parseLocalDate(date), { start, end })).length;
}

export function getWeekDateKeys(reference = new Date()): string[] {
  const start = startOfWeek(reference, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return toDateKey(date);
  });
}

export function getMonthCount(dates: string[], reference = new Date()): number {
  return dates.filter((date) => {
    const parsed = parseLocalDate(date);
    return parsed.getFullYear() === reference.getFullYear() && parsed.getMonth() === reference.getMonth();
  }).length;
}

/** Days in a row up to today; yesterday still counts, so an unfinished day never breaks it. */
export function getCurrentRun(dates: string[], today: string): number {
  const active = new Set(dates);
  const cursor = parseLocalDate(today);
  if (!active.has(today)) cursor.setDate(cursor.getDate() - 1);
  let run = 0;
  while (active.has(toDateKey(cursor))) {
    run += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return run;
}
