import type { JournalEntry } from "./queries";

export interface JournalFilter {
  q?: string | undefined;
  mood?: string | undefined;
  tag?: string | undefined;
  date?: string | undefined;
}

export function filterJournal<T extends Pick<JournalEntry, "title" | "content" | "tags" | "mood" | "entry_date">>(
  entries: T[],
  { q, mood, tag, date }: JournalFilter,
): T[] {
  const words = (q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    const text = `${entry.title} ${entry.content} ${entry.tags.join(" ")}`.toLowerCase();
    return (
      words.every((word) => text.includes(word)) &&
      (!mood || entry.mood === mood) &&
      (!tag || entry.tags.includes(tag)) &&
      (!date || entry.entry_date === date)
    );
  });
}
