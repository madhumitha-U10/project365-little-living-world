import { addMonths, format } from "date-fns";
import { parseLocalDate } from "./journey";
import type { JournalEntry, Memory, SkillEvidence } from "./queries";

export const toMonth = (date: Date) => format(date, "yyyy-MM");
export const monthDate = (month: string) => parseLocalDate(`${month}-01`);
export const monthName = (month: string) => format(monthDate(month), "MMMM yyyy");
export const shiftMonth = (month: string, step: number) => toMonth(addMonths(monthDate(month), step));
/** A month from the address bar, or the fallback when it is missing or malformed. */
export const asMonth = (value: string | undefined, fallback: string) => (value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) ? value : fallback);

export function excerpt(text: string, max = 170): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return stop > max * 0.4 ? cut.slice(0, stop + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

const BRIGHT = new Set(["joyful", "grateful", "curious", "tender"]);

/** A few real pages that stand out: pages with photos and brighter moods first, one for each day. */
export function pickHighlights<T extends Pick<JournalEntry, "id" | "entry_date" | "content" | "mood" | "photo_path">>(entries: T[], limit = 4): T[] {
  const score = (entry: T) => (entry.photo_path ? 3 : 0) + (BRIGHT.has(entry.mood) ? 2 : 0) + Math.min(2, entry.content.length / 300);
  const days = new Set<string>();
  return [...entries]
    .sort((a, b) => score(b) - score(a) || a.entry_date.localeCompare(b.entry_date) || a.id.localeCompare(b.id))
    .filter((entry) => !days.has(entry.entry_date) && days.add(entry.entry_date))
    .slice(0, limit)
    .sort((a, b) => a.entry_date.localeCompare(b.entry_date));
}

export function monthPhotos(journal: JournalEntry[], memories: Memory[], evidence: Pick<SkillEvidence, "file_path" | "title">[] = []): { path: string; alt: string }[] {
  const photos = [
    ...memories.map((memory) => ({ path: memory.photo_path, alt: memory.title })),
    ...evidence.map((item) => ({ path: item.file_path, alt: item.title })),
    ...journal.flatMap((entry) => [entry.photo_path, ...entry.extra_photos].map((path) => ({ path, alt: entry.title || `Journal page, ${entry.entry_date}` }))),
  ];
  const seen = new Set<string>();
  return photos.flatMap(({ path, alt }) => (path && !path.endsWith(".pdf") && !seen.has(path) && seen.add(path) ? [{ path, alt }] : []));
}
