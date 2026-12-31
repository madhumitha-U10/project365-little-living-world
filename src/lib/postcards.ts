import { differenceInCalendarDays } from "date-fns";
import { parseLocalDate } from "./journey";
import { shiftMonth, toMonth } from "./months";

export const SYMBOLS = [
  { key: "seed", mark: "🌱", name: "A seed", meaning: "You started before you felt ready." },
  { key: "key", mark: "🗝️", name: "A key", meaning: "Small, repeated effort opens doors." },
  { key: "shell", mark: "🐚", name: "A shell", meaning: "Quiet days keep their own record of you." },
  { key: "kite", mark: "🪁", name: "A kite", meaning: "Curiosity carried you somewhere new." },
  { key: "teacup", mark: "🫖", name: "A teapot", meaning: "Rest was part of the work." },
  { key: "button", mark: "🧵", name: "A spool of thread", meaning: "Little pieces were being stitched together." },
  { key: "lantern", mark: "🏮", name: "A lantern", meaning: "You found your way through the dim parts." },
  { key: "feather", mark: "🪶", name: "A feather", meaning: "Some things became lighter." },
  { key: "bloom", mark: "🌸", name: "A blossom", meaning: "What you tended began to show." },
  { key: "compass", mark: "🧭", name: "A compass", meaning: "You learned which way feels like yours." },
  { key: "shoot", mark: "🌳", name: "A tree", meaning: "Your roots grew while nobody was looking." },
  { key: "star", mark: "⭐", name: "A star", meaning: "You are someone who keeps going." },
] as const;

export const symbolFor = (key: string) => SYMBOLS.find((item) => item.key === key) ?? SYMBOLS[0];

/** Calendar months from the first day of the journey to now, at most twelve. */
export function journeyMonths(start: string, now: Date): string[] {
  const months: string[] = [];
  const last = toMonth(now);
  for (let month = start.slice(0, 7); month <= last && months.length < 12; month = shiftMonth(month, 1)) months.push(month);
  return months;
}

export const yearIsComplete = (start: string, now: Date) => differenceInCalendarDays(now, parseLocalDate(start)) >= 365;
