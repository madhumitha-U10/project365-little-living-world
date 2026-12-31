import type { Reward } from "./queries";
import type { Activity } from "./world";

export const STAR_VALUES = { journal: 5, skill: 4, reflection: 4, habit: 3, memory: 3 } as const;
export type StarSource = keyof typeof STAR_VALUES;

export const SOURCE_WORDS: Record<StarSource, { one: string; many: string; step: string; activity: Activity }> = {
  journal: { one: "journal page", many: "journal pages", step: "Write a journal page", activity: "reading" },
  skill: { one: "practice session", many: "practice sessions", step: "Practise a skill for a little while", activity: "reading" },
  reflection: { one: "reflection", many: "reflections", step: "Reflect on today", activity: "resting" },
  habit: { one: "habit check-in", many: "habit check-ins", step: "Check in on a habit", activity: "gardening" },
  memory: { one: "memory", many: "memories", step: "Keep a memory", activity: "remembering" },
};
export const asSource = (value: string): StarSource => (value in STAR_VALUES ? (value as StarSource) : "journal");

const ROOM_ORDER: Record<string, StarSource[]> = {
  bedroom: ["reflection", "habit", "journal", "skill", "memory"],
  study: ["skill", "journal", "reflection", "habit", "memory"],
  kitchen: ["habit", "journal", "skill", "memory", "reflection"],
  garden: ["habit", "memory", "journal", "skill", "reflection"],
  memory: ["memory", "journal", "reflection", "habit", "skill"],
};

/**
 * Up to three small things for the next gift, starting with what suits the room.
 * Things already finished today are left out; the plan stops as soon as it reaches the gift.
 */
export function planNextSteps(input: {
  reward: Pick<Reward, "key" | "room">;
  rewards: Reward[];
  unlocked: ReadonlySet<string>;
  stars: number;
  finishedToday: ReadonlySet<StarSource>;
}) {
  const locked = input.rewards.filter((item) => !input.unlocked.has(item.key)).sort((a, b) => a.required_stars - b.required_stars);
  const target = locked.find((item) => item.key === input.reward.key) ?? locked.find((item) => item.room === input.reward.room) ?? locked[0];
  if (!target) return null;
  const needed = Math.max(0, target.required_stars - input.stars);
  const order = (ROOM_ORDER[target.room] ?? ROOM_ORDER["study"] ?? []).filter((source) => !input.finishedToday.has(source));
  const steps: StarSource[] = [];
  let gain = 0;
  for (const source of order) {
    if (steps.length === 3 || (gain >= needed && steps.length > 0)) break;
    steps.push(source);
    gain += STAR_VALUES[source];
  }
  return { target, needed, steps, gain, left: Math.max(0, needed - gain) };
}
