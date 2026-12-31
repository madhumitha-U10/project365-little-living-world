import type { Database } from "@/integrations/supabase/types";

type Tables = Database["public"]["Tables"];

export const ROOMS = ["bedroom", "study", "kitchen", "garden", "memory"] as const;
export type RoomKey = (typeof ROOMS)[number];

export const ROOM_INFO: Record<RoomKey, { name: string; line: string }> = {
  bedroom: { name: "Bedroom", line: "Set a gentle intention, or rest a while." },
  study: { name: "Study", line: "Every session adds a book to the shelves." },
  kitchen: { name: "Kitchen", line: "Small daily rituals, one warm cup at a time." },
  garden: { name: "Garden", line: "Each habit check-in helps something bloom." },
  memory: { name: "Memory Wall", line: "Moments you keep hang here." },
};

export const MOODS = [
  { key: "joyful", label: "Joyful", color: "butter" },
  { key: "calm", label: "Calm", color: "sky" },
  { key: "tender", label: "Tender", color: "blush" },
  { key: "tired", label: "Tired", color: "lavender" },
  { key: "grateful", label: "Grateful", color: "sage" },
  { key: "curious", label: "Curious", color: "peach" },
] as const;
export type Mood = (typeof MOODS)[number]["key"];

export const CATEGORIES = [
  { key: "learning", label: "Learning" },
  { key: "creativity", label: "Creativity" },
  { key: "wellbeing", label: "Wellbeing" },
  { key: "personal", label: "Personal project" },
] as const;
export type Category = (typeof CATEGORIES)[number]["key"];

export const COLORS = ["blush", "sage", "lavender", "butter", "sky"] as const;
export type WorldColor = (typeof COLORS)[number];

export function asMood(value: string): Mood {
  return MOODS.find((mood) => mood.key === value)?.key ?? "calm";
}
export function asCategory(value: string): Category {
  return CATEGORIES.find((category) => category.key === value)?.key ?? "personal";
}
export function asColor(value: string): WorldColor {
  return COLORS.find((color) => color === value) ?? "blush";
}
export function asRoom(value: unknown): RoomKey | undefined {
  return ROOMS.find((room) => room === value);
}
export const moodLabel = (value: string) =>
  MOODS.find((mood) => mood.key === value)?.label ?? "Calm";
export const categoryLabel = (value: string) =>
  CATEGORIES.find((category) => category.key === value)?.label ?? "Personal project";

export type Activity = "resting" | "reading" | "cooking" | "gardening" | "remembering";

/** Everything the drawing needs; how the house looks is derived only from real progress. */
export interface WorldState {
  decor: ReadonlySet<string>;
  books: number;
  blooms: number;
  frames: number;
  pinned: number;
  patches: number;
  cups: number;
  stars: number;
  color: WorldColor;
  characterRoom: RoomKey;
}

export interface WorldInput {
  profile: Pick<Tables["profiles"]["Row"], "stars" | "character_color">;
  decor: Pick<Tables["room_decor"]["Row"], "reward_key" | "is_active">[];
  journal: Pick<Tables["journal_entries"]["Row"], "entry_date" | "created_at">[];
  memories: Pick<Tables["memories"]["Row"], "is_pinned" | "created_at">[];
  habitLogs: Pick<Tables["habit_logs"]["Row"], "log_date" | "created_at">[];
  skillSessions: Pick<Tables["skill_sessions"]["Row"], "session_date" | "created_at">[];
  reflections: Pick<Tables["journey_reflections"]["Row"], "completed_at">[];
}

export function isNightHour(hour: number): boolean {
  return hour >= 19 || hour < 6;
}

const newest = (values: string[]) => values.reduce((a, b) => (a > b ? a : b), "");

/** The doll is wherever the most recent progress today happened; otherwise she follows the clock. */
export function getCharacterRoom(input: WorldInput, now: Date): RoomKey {
  const since = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const latest: [RoomKey, string][] = [
    ["study", newest([...input.journal, ...input.skillSessions].map((row) => row.created_at))],
    ["garden", newest(input.habitLogs.map((row) => row.created_at))],
    ["memory", newest(input.memories.map((row) => row.created_at))],
    ["bedroom", newest(input.reflections.map((row) => row.completed_at))],
  ];
  latest.sort((a, b) => Date.parse(b[1] || "1970-01-01") - Date.parse(a[1] || "1970-01-01"));
  const top = latest[0];
  if (top && top[1] && Date.parse(top[1]) >= Date.parse(since)) return top[0];
  const hour = now.getHours();
  if (isNightHour(hour)) return "bedroom";
  return hour < 11 ? "kitchen" : "study";
}

export function buildWorldState(input: WorldInput, today: string, now = new Date()): WorldState {
  return {
    decor: new Set(input.decor.filter((row) => row.is_active).map((row) => row.reward_key)),
    books: input.journal.length + input.skillSessions.length,
    blooms: input.habitLogs.length,
    frames: input.memories.length,
    pinned: input.memories.filter((memory) => memory.is_pinned).length,
    patches: input.reflections.length,
    cups: countToday(input, today),
    stars: input.profile.stars,
    color: asColor(input.profile.character_color),
    characterRoom: getCharacterRoom(input, now),
  };
}

export function countToday(
  input: Pick<WorldInput, "journal" | "habitLogs" | "skillSessions">,
  today: string,
): number {
  return (
    input.journal.filter((row) => row.entry_date === today).length +
    input.habitLogs.filter((row) => row.log_date === today).length +
    input.skillSessions.filter((row) => row.session_date === today).length
  );
}

export const SAMPLE_WORLD: WorldState = {
  decor: new Set([
    "little-bed", "little-desk", "little-table", "garden-patch", "memory-frame", "bookshelf",
    "reading-lamp", "window-plant", "star-mobile", "tea-shelf", "hanging-herbs", "rose-trellis",
    "garden-lantern", "memory-garland",
    "heart-cushion", "floor-cushion", "knitted-throw", "plush-bunny", "picnic-blanket", "velvet-pouf",
  ]),
  books: 19,
  blooms: 14,
  frames: 6,
  pinned: 1,
  patches: 10,
  cups: 3,
  stars: 160,
  color: "blush",
  characterRoom: "study",
};
