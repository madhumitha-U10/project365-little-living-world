import { differenceInCalendarDays, endOfWeek, isWithinInterval, startOfWeek } from "date-fns";
import { parseLocalDate, toDateKey } from "./journey";

export function getBestStreak(dates: string[]): number {
  const unique = [...new Set(dates)].sort();
  let best = 0;
  let current = 0;
  let previous: string | undefined;
  for (const date of unique) {
    current = previous && differenceInCalendarDays(parseLocalDate(date), parseLocalDate(previous)) === 1 ? current + 1 : 1;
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

export function weekdayForDateKey(key: string): number {
  return ((parseLocalDate(key).getDay() + 6) % 7) + 1;
}

export function getHabitWeekStats(scheduledDays: number[], dates: string[], today: string, reference = parseLocalDate(today)) {
  const completed = new Set(dates);
  const week = getWeekDateKeys(reference);
  const due = week.filter((day) => day <= today && scheduledDays.includes(weekdayForDateKey(day)));
  const done = due.filter((day) => completed.has(day)).length;
  // Today is not treated as overdue until it is completed or the day has ended.
  const expected = due.filter((day) => day < today || completed.has(day)).length;
  return { done, expected, percent: expected ? Math.round((done / expected) * 100) : 0, scheduledThisWeek: week.filter((day) => scheduledDays.includes(weekdayForDateKey(day))).length };
}

/** Count consecutive completed scheduled opportunities; unscheduled days are skipped. */
export function getScheduledStreak(scheduledDays: number[], dates: string[], today: string): number {
  const completed = new Set(dates);
  const cursor = parseLocalDate(today);
  if (!completed.has(today) || !scheduledDays.includes(weekdayForDateKey(today))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  for (let guard = 0; guard < 370; guard += 1) {
    const key = toDateKey(cursor);
    if (scheduledDays.includes(weekdayForDateKey(key))) {
      if (!completed.has(key)) break;
      streak += 1;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** Calendar-day run retained for the home dashboard's legacy summary. */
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
