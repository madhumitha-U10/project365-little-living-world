import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";

export const JOURNEY_DAYS = 365;

export const journeyPrompts = [
  "What felt a little lighter today?",
  "What did you notice that you might usually hurry past?",
  "What is one small thing you made, learned, or tended?",
  "Where did you give yourself a little more room?",
  "What would you like to remember about today?",
  "What is something you can thank your past self for?",
  "What felt like a quiet win?",
  "What are you curious about right now?",
  "What helped you feel at home in your day?",
  "What is one thing you can carry gently into tomorrow?",
  "What did you do that was enough for today?",
  "What is growing in your little world?",
] as const;

export function parseLocalDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return new Date(value);
  return new Date(year, month - 1, day);
}

export function toDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function getJourneyDay(startDate: string, today = new Date()): number {
  const raw = differenceInCalendarDays(today, parseLocalDate(startDate)) + 1;
  return Math.min(JOURNEY_DAYS, Math.max(1, raw));
}

export function getRawJourneyDay(startDate: string, today = new Date()): number {
  return differenceInCalendarDays(today, parseLocalDate(startDate)) + 1;
}

export function getDateForJourneyDay(startDate: string, dayIndex: number): Date {
  return addDays(parseLocalDate(startDate), dayIndex - 1);
}

export function getJourneyPrompt(dayIndex: number): string {
  return journeyPrompts[(dayIndex - 1) % journeyPrompts.length] ?? journeyPrompts[0];
}

export function getJourneyProgress(completedDays: number): number {
  return Math.min(100, Math.round((completedDays / JOURNEY_DAYS) * 100));
}

export function isFutureJourneyDay(startDate: string, dayIndex: number, today = new Date()): boolean {
  return getDateForJourneyDay(startDate, dayIndex) > today;
}

export function formatJourneyDate(date: Date): string {
  return format(date, "MMM d, yyyy");
}

export function parseDateForDisplay(value: string): Date {
  return parseISO(value);
}
