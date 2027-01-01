import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Profile = Tables<"profiles">;
export type JourneySettings = Tables<"journey_settings">;
export type JournalEntry = Tables<"journal_entries">;
export type Memory = Tables<"memories">;
export type Habit = Tables<"habits">;
export type HabitLog = Tables<"habit_logs">;
export type Skill = Tables<"skills">;
export type SkillSession = Tables<"skill_sessions">;
export type SkillMilestone = Tables<"skill_milestones">;
export type SkillEvidence = Tables<"skill_evidence">;
export type JourneyReflection = Tables<"journey_reflections">;
export type Milestone = Tables<"milestones">;
export type Reward = Tables<"reward_catalog">;
export type UserUnlock = Tables<"user_unlocks">;
export type RoomDecor = Tables<"room_decor">;
export type MonthlyGoal = Tables<"monthly_goals">;

function normalizeEscapedNewlines<T>(value: T): T {
  if (typeof value === "string") return value.replace(/\\r\\n/g, " ").replace(/\\n/g, " ").replace(/\\r/g, " ") as T;
  if (Array.isArray(value)) return value.map((item) => normalizeEscapedNewlines(item)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, normalizeEscapedNewlines(item)])) as T;
  }
  return value;
}

function throwReadError(error: { message: string } | null): void {
  if (error) throw new Error("Your little world could not be loaded. Please try again.");
}

type PageResult<T> = { data: T[] | null; error: { message: string } | null };

/** Reads every matching row; each response is capped, so continue until a page comes back empty. */
async function fetchAll<T>(readPage: (from: number, to: number) => PromiseLike<PageResult<T>>): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await readPage(rows.length, rows.length + 999);
    throwReadError(error);
    if (!data || data.length === 0) return normalizeEscapedNewlines(rows);
    rows.push(...data);
  }
}

export async function getProfile(): Promise<Profile> {
  const { data, error } = await supabase.from("profiles").select("*").single();
  throwReadError(error);
  if (!data) throw new Error("Your profile could not be loaded. Please try again.");
  return normalizeEscapedNewlines(data);
}

export async function getJourneySettings(): Promise<JourneySettings> {
  const { data, error } = await supabase.from("journey_settings").select("*").single();
  throwReadError(error);
  if (!data) throw new Error("Your journey settings could not be loaded. Please try again.");
  return normalizeEscapedNewlines(data);
}

export async function getJournalEntries(): Promise<JournalEntry[]> {
  return fetchAll((from, to) =>
    supabase
      .from("journal_entries")
      .select("*")
      .order("entry_date", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to),
  );
}

export async function getMemories(): Promise<Memory[]> {
  return fetchAll((from, to) =>
    supabase
      .from("memories")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("memory_date", { ascending: false })
      .order("id")
      .range(from, to),
  );
}

export async function getGrowthData() {
  const [habits, habitLogs, skills, skillSessions] = await Promise.all([
    fetchAll<Habit>((from, to) =>
      supabase.from("habits").select("*").order("created_at").order("id").range(from, to),
    ),
    fetchAll<HabitLog>((from, to) =>
      supabase.from("habit_logs").select("*").order("log_date", { ascending: false }).order("id").range(from, to),
    ),
    fetchAll<Skill>((from, to) =>
      supabase.from("skills").select("*").order("created_at").order("id").range(from, to),
    ),
    fetchAll<SkillSession>((from, to) =>
      supabase
        .from("skill_sessions")
        .select("*")
        .order("session_date", { ascending: false })
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, to),
    ),
  ]);
  return { habits, habitLogs, skills, skillSessions };
}

export async function getRewardsData() {
  const [rewardsResult, unlocksResult, decorResult] = await Promise.all([
    supabase.from("reward_catalog").select("*").order("sort_order", { ascending: true }),
    supabase.from("user_unlocks").select("*"),
    supabase.from("room_decor").select("*"),
  ]);
  throwReadError(rewardsResult.error ?? unlocksResult.error ?? decorResult.error);
  return normalizeEscapedNewlines({
    rewards: rewardsResult.data ?? [],
    unlocks: unlocksResult.data ?? [],
    decor: decorResult.data ?? [],
  });
}

export async function getJourneyData() {
  const [profile, settings, reflectionsResult, milestonesResult] = await Promise.all([
    getProfile(),
    getJourneySettings(),
    supabase.from("journey_reflections").select("*").order("day_index", { ascending: true }),
    supabase.from("milestones").select("*").order("day_index", { ascending: true }),
  ]);
  throwReadError(reflectionsResult.error ?? milestonesResult.error);
  return normalizeEscapedNewlines({
    profile,
    settings,
    reflections: reflectionsResult.data ?? [],
    milestones: milestonesResult.data ?? [],
  });
}

export async function getWorldData() {
  const [journey, rewards, growth, journal, memories] = await Promise.all([
    getJourneyData(),
    getRewardsData(),
    getGrowthData(),
    getJournalEntries(),
    getMemories(),
  ]);
  return { ...journey, ...rewards, ...growth, journal, memories };
}

export async function getInsightsData() {
  const [journey, growth, journal, memories, goalsResult] = await Promise.all([
    getJourneyData(),
    getGrowthData(),
    getJournalEntries(),
    getMemories(),
    supabase.from("monthly_goals").select("*").order("month", { ascending: false }).order("created_at", { ascending: false }),
  ]);
  throwReadError(goalsResult.error);
  return normalizeEscapedNewlines({ ...journey, ...growth, journal, memories, monthlyGoals: goalsResult.data ?? [] });
}



export async function getReminderSettings() {
  const { data, error } = await supabase.from("reminder_settings").select("*").maybeSingle();
  throwReadError(error);
  return normalizeEscapedNewlines(data ?? { user_id: "", weekly_enabled: true, monthly_enabled: true, weekday: 0, hour: 19, timezone: "Asia/Kolkata", created_at: "", updated_at: "" });
}

export async function getRewardStory(key: string) {
  const { data, error } = await supabase.rpc("reward_story", { p_key: key });
  throwReadError(error);
  return normalizeEscapedNewlines(data ?? []);
}

export const profileQueryOptions = () => queryOptions({ queryKey: ["profile"], queryFn: getProfile });
export const journeySettingsQueryOptions = () =>
  queryOptions({ queryKey: ["journey-settings"], queryFn: getJourneySettings });
export const reminderSettingsQueryOptions = () => queryOptions({ queryKey: ["reminder-settings"], queryFn: getReminderSettings });
export const worldQueryOptions = () => queryOptions({ queryKey: ["world"], queryFn: getWorldData });
export const journalQueryOptions = () => queryOptions({ queryKey: ["journal"], queryFn: getJournalEntries });
export const memoriesQueryOptions = () => queryOptions({ queryKey: ["memories"], queryFn: getMemories });
export const growthQueryOptions = () => queryOptions({ queryKey: ["growth"], queryFn: getGrowthData });
export const journeyQueryOptions = () => queryOptions({ queryKey: ["journey"], queryFn: getJourneyData });
export const rewardsQueryOptions = () => queryOptions({ queryKey: ["rewards"], queryFn: getRewardsData });
export const insightsQueryOptions = () => queryOptions({ queryKey: ["insights"], queryFn: getInsightsData });

export type Scrapbook = Tables<"scrapbooks">;

export async function getSkillExtras() {
  const [milestones, evidence] = await Promise.all([
    supabase.from("skill_milestones").select("*").order("created_at"),
    supabase.from("skill_evidence").select("*").order("earned_on", { ascending: false }),
  ]);
  throwReadError(milestones.error ?? evidence.error);
  return normalizeEscapedNewlines({ milestones: milestones.data ?? [], evidence: evidence.data ?? [] });
}

export async function getScrapbookData() {
  const [settings, journal, memories, growth, goalsResult, evidenceResult] = await Promise.all([
    getJourneySettings(),
    getJournalEntries(),
    getMemories(),
    getGrowthData(),
    supabase.from("monthly_goals").select("*").order("month").order("created_at"),
    supabase.from("skill_evidence").select("*").order("earned_on", { ascending: false }),
  ]);
  throwReadError(goalsResult.error ?? evidenceResult.error);
  return normalizeEscapedNewlines({ settings, journal, memories, ...growth, monthlyGoals: goalsResult.data ?? [], evidence: evidenceResult.data ?? [] });
}

export const skillExtrasQueryOptions = () => queryOptions({ queryKey: ["skill-extras"], queryFn: getSkillExtras });
export const scrapbookQueryOptions = () => queryOptions({ queryKey: ["scrapbook"], queryFn: getScrapbookData });
