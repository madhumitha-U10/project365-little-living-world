import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { getRawJourneyDay, parseLocalDate } from "./journey";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.");
const moodSchema = z.enum(["joyful", "calm", "tender", "tired", "grateful", "curious"]);
const categorySchema = z.enum(["learning", "creativity", "wellbeing", "personal"]);
const colorSchema = z.enum(["sage", "blush", "lavender", "butter", "sky"]);
const photoSchema = z.string().max(500).nullable().optional();

type UserClient = SupabaseClient<Database>;
type ProgressType = "journal" | "habit" | "skill" | "memory" | "reflection";
export type ProgressResult = { totalStars: number; newlyUnlocked: string[] };

function fail(error: unknown, message: string): never {
  console.error(error);
  throw new Error(message);
}

/** The visitor's own calendar date can differ from the server's by at most a day. */
function assertPlausibleToday(today: string): void {
  const drift = Math.abs(parseLocalDate(today).getTime() - Date.now());
  if (drift > 48 * 60 * 60 * 1000) throw new Error("Please check your device's date and try again.");
}

function assertPhotoPath(path: string | null | undefined, userId: string): void {
  if (path && !path.startsWith(`${userId}/`)) {
    throw new Error("This photo does not belong to your world.");
  }
}

async function awardProgress(
  client: UserClient,
  sourceType: ProgressType,
  sourceId: string,
): Promise<ProgressResult> {
  const { data, error } = await client.rpc("award_progress", {
    p_source_type: sourceType,
    p_source_id: sourceId,
  });
  if (error) fail(error, "Your progress was saved, but the stars could not be updated.");
  const row = data?.[0];
  return {
    totalStars: row?.total_stars ?? 0,
    newlyUnlocked: row?.newly_unlocked ?? [],
  };
}

const journalInput = z.object({
  id: z.string().uuid().optional(),
  entryDate: dateSchema,
  title: z.string().trim().max(120).optional(),
  content: z.string().trim().min(1, "Write a little something first.").max(10000),
  mood: moodSchema.optional(),
  tags: z.array(z.string().trim().min(1).max(24)).max(8).optional(),
  photoPath: photoSchema,
  template: z.enum(["free", "gratitude", "highlights", "learning", "memories"]).optional(),
  sections: z.array(z.object({ label: z.string().max(120), text: z.string().max(5000) })).max(12).optional(),
  extraPhotos: z.array(z.string().max(500)).max(5).optional(),
});

export type JournalInput = z.input<typeof journalInput>;

export const saveJournalEntry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => journalInput.parse(data))
  .handler(async ({ data, context }) => {
    assertPhotoPath(data.photoPath, context.userId);
    data.extraPhotos?.forEach((path) => assertPhotoPath(path, context.userId));
    const values = {
      entry_date: data.entryDate,
      title: data.title ?? "",
      content: data.content,
      mood: data.mood ?? "calm",
      tags: data.tags ?? [],
      template: data.template ?? "free",
      sections: data.sections ?? [],
      extra_photos: data.extraPhotos ?? [],
    };

    if (data.id) {
      const { data: entry, error } = await context.supabase
        .from("journal_entries")
        .update({
          ...values,
          ...(data.photoPath !== undefined ? { photo_path: data.photoPath } : {}),
          ...(data.extraPhotos !== undefined ? { extra_photos: data.extraPhotos } : {}),
        })
        .eq("id", data.id)
        .eq("user_id", context.userId)
        .select()
        .single();
      if (error) fail(error, "This journal entry could not be updated.");
      return { entry, progress: null };
    }

    const { data: entry, error } = await context.supabase
      .from("journal_entries")
      .insert({ ...values, user_id: context.userId, photo_path: data.photoPath ?? null })
      .select()
      .single();
    if (error) fail(error, "This journal entry could not be saved.");
    const progress = await awardProgress(context.supabase, "journal", entry.id);
    return { entry, progress };
  });

export const deleteJournalEntry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: removed, error } = await context.supabase
      .from("journal_entries")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .select("photo_path, extra_photos")
      .maybeSingle();
    if (error) fail(error, "This journal entry could not be deleted.");
    const paths = [removed?.photo_path, ...(removed?.extra_photos ?? [])].filter((path): path is string => Boolean(path));
    if (paths.length > 0) {
      const { error: photoError } = await context.supabase.storage.from("world-photos").remove(paths);
      if (photoError) console.error(photoError);
    }
    return { ok: true };
  });

const memoryInput = z.object({
  id: z.string().uuid().optional(),
  memoryDate: dateSchema,
  title: z.string().trim().min(1, "Give this memory a name.").max(140),
  note: z.string().trim().max(5000).optional(),
  isPinned: z.boolean().optional(),
  photoPath: photoSchema,
});

export type MemoryInput = z.input<typeof memoryInput>;

export const saveMemory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => memoryInput.parse(data))
  .handler(async ({ data, context }) => {
    assertPhotoPath(data.photoPath, context.userId);
    const values = {
      memory_date: data.memoryDate,
      title: data.title,
      note: data.note ?? "",
      is_pinned: data.isPinned ?? false,
    };

    if (data.id) {
      const { data: memory, error } = await context.supabase
        .from("memories")
        .update({
          ...values,
          ...(data.photoPath !== undefined ? { photo_path: data.photoPath } : {}),
        })
        .eq("id", data.id)
        .eq("user_id", context.userId)
        .select()
        .single();
      if (error) fail(error, "This memory could not be updated.");
      return { memory, progress: null };
    }

    const { data: memory, error } = await context.supabase
      .from("memories")
      .insert({ ...values, user_id: context.userId, photo_path: data.photoPath ?? null })
      .select()
      .single();
    if (error) fail(error, "This memory could not be saved.");
    const progress = await awardProgress(context.supabase, "memory", memory.id);
    return { memory, progress };
  });

export const setMemoryPinned = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid(), isPinned: z.boolean() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("memories")
      .update({ is_pinned: data.isPinned })
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) fail(error, "This memory could not be updated.");
    return { ok: true };
  });

export const deleteMemory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: removed, error } = await context.supabase
      .from("memories")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .select("photo_path")
      .maybeSingle();
    if (error) fail(error, "This memory could not be deleted.");
    if (removed?.photo_path) {
      const { error: photoError } = await context.supabase.storage
        .from("world-photos")
        .remove([removed.photo_path]);
      if (photoError) console.error(photoError);
    }
    return { ok: true };
  });

const habitInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Give your habit a name.").max(80),
  category: categorySchema,
  scheduledDays: z.array(z.number().int().min(1).max(7)).min(1).max(7).refine((days) => new Set(days).size === days.length, "Choose each weekday only once."),
  color: colorSchema,
  archived: z.boolean().optional(),
});

export const saveHabit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => habitInput.parse(data))
  .handler(async ({ data, context }) => {
    const values = {
      name: data.name,
      category: data.category,
      weekly_goal: data.scheduledDays.length,
      scheduled_days: data.scheduledDays,
      color: data.color,
    };
    if (data.id) {
      const { data: habit, error } = await context.supabase
        .from("habits")
        .update({ ...values, ...(data.archived !== undefined ? { archived: data.archived } : {}) })
        .eq("id", data.id)
        .eq("user_id", context.userId)
        .select()
        .single();
      if (error) fail(error, "This habit could not be updated.");
      return { habit };
    }
    const { data: habit, error } = await context.supabase
      .from("habits")
      .insert({ ...values, user_id: context.userId, archived: data.archived ?? false })
      .select()
      .single();
    if (error) fail(error, "This habit could not be created.");
    return { habit };
  });

export const deleteHabit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("habits").delete().eq("id", data.id).eq("user_id", context.userId);
    if (error) fail(error, "This habit could not be deleted.");
    return { ok: true };
  });

export const checkHabit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ habitId: z.string().uuid(), logDate: dateSchema, note: z.string().trim().max(300).optional() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { data: habit, error: habitError } = await context.supabase
      .from("habits")
      .select("id, scheduled_days")
      .eq("id", data.habitId)
      .eq("user_id", context.userId)
      .single();
    if (habitError) fail(habitError, "This habit could not be found.");
    const logWeekday = ((new Date(`${data.logDate}T12:00:00`).getDay() + 6) % 7) + 1;
    if (!habitError && !habit.scheduled_days.includes(logWeekday)) {
      throw new Error("This is a rest day for this habit. Only selected weekdays can be checked in.");
    }

    const { data: log, error } = await context.supabase
      .from("habit_logs")
      .insert({
        user_id: context.userId,
        habit_id: data.habitId,
        log_date: data.logDate,
        note: data.note ?? "",
      })
      .select()
      .single();
    if (error) fail(error, "This habit has already been checked in for that day.");
    const progress = await awardProgress(context.supabase, "habit", log.id);
    return { log, progress };
  });

export const uncheckHabit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ habitId: z.string().uuid(), logDate: dateSchema }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("habit_logs")
      .delete()
      .eq("habit_id", data.habitId)
      .eq("log_date", data.logDate)
      .eq("user_id", context.userId);
    if (error) fail(error, "This check-in could not be undone.");
    return { ok: true };
  });

const skillInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Give your skill a name.").max(80),
  category: categorySchema,
  weeklyGoalMinutes: z.number().int().min(15).max(10080),
  scheduledDays: z.array(z.number().int().min(1).max(7)).min(1).max(7),
  track: z.string().trim().max(40).nullable().optional(),
  parentId: z.string().uuid().nullable().optional(),
  archived: z.boolean().optional(),
});

export const saveSkill = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => skillInput.parse(data))
  .handler(async ({ data, context }) => {
    const values = {
      name: data.name,
      category: data.category,
      weekly_goal_minutes: data.weeklyGoalMinutes,
      scheduled_days: data.scheduledDays,
      track: data.track ?? null,
      parent_id: data.parentId ?? null,
    };
    if (data.id) {
      const { data: skill, error } = await context.supabase
        .from("skills")
        .update({ ...values, ...(data.archived !== undefined ? { archived: data.archived } : {}) })
        .eq("id", data.id)
        .eq("user_id", context.userId)
        .select()
        .single();
      if (error) fail(error, "This skill could not be updated.");
      return { skill };
    }
    const { data: skill, error } = await context.supabase
      .from("skills")
      .insert({ ...values, user_id: context.userId, archived: data.archived ?? false })
      .select()
      .single();
    if (error) fail(error, "This skill could not be created.");
    return { skill };
  });

export const deleteSkill = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("skills").delete().eq("id", data.id).eq("user_id", context.userId);
    if (error) fail(error, "This skill could not be deleted.");
    return { ok: true };
  });

export const logSkillSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      skillId: z.string().uuid(),
      sessionDate: dateSchema,
      minutes: z.number().int().min(1).max(600),
      note: z.string().trim().max(1000).optional(),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error: skillError } = await context.supabase
      .from("skills")
      .select("id")
      .eq("id", data.skillId)
      .eq("user_id", context.userId)
      .single();
    if (skillError) fail(skillError, "This skill could not be found.");

    const { data: session, error } = await context.supabase
      .from("skill_sessions")
      .insert({
        user_id: context.userId,
        skill_id: data.skillId,
        session_date: data.sessionDate,
        minutes: data.minutes,
        note: data.note ?? "",
      })
      .select()
      .single();
    if (error) fail(error, "This skill session could not be saved.");
    const progress = await awardProgress(context.supabase, "skill", session.id);
    return { session, progress };
  });

export const saveReflection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      dayIndex: z.number().int().min(1).max(365),
      prompt: z.string().trim().max(300).optional(),
      reflection: z.string().trim().min(1, "Write a little reflection first.").max(5000),
      mood: moodSchema.optional(),
      today: dateSchema,
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    assertPlausibleToday(data.today);
    const { data: settings, error: settingsError } = await context.supabase
      .from("journey_settings")
      .select("journey_start_date")
      .eq("user_id", context.userId)
      .single();
    if (settingsError) fail(settingsError, "Your journey settings could not be loaded.");
    const currentDay = getRawJourneyDay(settings.journey_start_date, parseLocalDate(data.today));
    if (data.dayIndex > currentDay) {
      throw new Error("That day hasn't arrived yet. It will be here when you are.");
    }

    const { data: reflection, error } = await context.supabase
      .from("journey_reflections")
      .upsert(
        {
          user_id: context.userId,
          day_index: data.dayIndex,
          prompt: data.prompt ?? "",
          reflection: data.reflection,
          mood: data.mood ?? "calm",
        },
        { onConflict: "user_id,day_index" },
      )
      .select()
      .single();
    if (error) fail(error, "This reflection could not be saved.");

    const progress = await awardProgress(context.supabase, "reflection", reflection.id);
    const { error: milestoneError } = await context.supabase
      .from("milestones")
      .update({ achieved_at: new Date().toISOString() })
      .eq("user_id", context.userId)
      .lte("day_index", currentDay)
      .is("achieved_at", null);
    if (milestoneError) console.error(milestoneError);
    return { reflection, progress };
  });

export const updateOnboarding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      displayName: z.string().trim().min(1, "Tell us what to call you.").max(60),
      startDate: dateSchema,
      intention: z.string().trim().max(180),
      characterColor: colorSchema,
      today: dateSchema,
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error: profileError } = await context.supabase
      .from("profiles")
      .update({
        display_name: data.displayName,
        onboarding_complete: true,
        character_color: data.characterColor,
      })
      .eq("id", context.userId);
    if (profileError) fail(profileError, "Your profile could not be saved.");

    const { error: settingsError } = await context.supabase
      .from("journey_settings")
      .update({
        journey_start_date: data.startDate,
        daily_intention: data.intention,
        intention_date: data.intention ? data.today : null,
      })
      .eq("user_id", context.userId);
    if (settingsError) fail(settingsError, "Your journey settings could not be saved.");
    return { ok: true };
  });

export const updateIntention = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ intention: z.string().trim().max(180), today: dateSchema }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("journey_settings")
      .update({ daily_intention: data.intention, intention_date: data.intention ? data.today : null })
      .eq("user_id", context.userId);
    if (error) fail(error, "Your intention could not be saved.");
    return { ok: true };
  });

export const updateJourneyStart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ startDate: dateSchema }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("journey_settings")
      .update({ journey_start_date: data.startDate })
      .eq("user_id", context.userId);
    if (error) fail(error, "Your journey start date could not be saved.");
    return { ok: true };
  });

export const placeDecor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      rewardKey: z.string().min(1).max(80),
      room: z.enum(["bedroom", "study", "kitchen", "garden", "memory", "character"]),
      active: z.boolean(),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { data: reward, error: rewardError } = await context.supabase
      .from("reward_catalog")
      .select("room")
      .eq("key", data.rewardKey)
      .single();
    if (rewardError || reward.room !== data.room) fail(rewardError, "This decoration cannot go in that room.");

    const { data: decor, error } = await context.supabase
      .from("room_decor")
      .upsert(
        { user_id: context.userId, room: data.room, reward_key: data.rewardKey, is_active: data.active },
        { onConflict: "user_id,room,reward_key" },
      )
      .select()
      .single();
    if (error) fail(error, "This decoration could not be placed. Unlock it first.");
    return { decor };
  });

export const deleteSkillSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("skill_sessions")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) fail(error, "This session could not be removed.");
    return { ok: true };
  });

export const saveMilestoneNote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ id: z.string().uuid(), reflection: z.string().trim().max(1000) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("milestones")
      .update({ reflection: data.reflection })
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) fail(error, "This milestone note could not be saved.");
    return { ok: true };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      displayName: z.string().trim().min(1, "Tell us what to call you.").max(60),
      characterColor: colorSchema,
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({ display_name: data.displayName, character_color: data.characterColor })
      .eq("id", context.userId);
    if (error) fail(error, "Your profile could not be saved.");
    return { ok: true };
  });

const monthlyGoalInput = z.object({
  id: z.string().uuid().optional(),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  kind: z.enum(["goal", "mission"]),
  title: z.string().trim().min(1).max(140),
  note: z.string().trim().max(1000).optional(),
  target: z.number().int().min(1).max(10000),
  progress: z.number().int().min(0).max(10000),
  unit: z.string().trim().max(32).optional(),
});

export const saveMonthlyGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => monthlyGoalInput.parse(data))
  .handler(async ({ data, context }) => {
    const values = {
      month: `${data.month}-01`, kind: data.kind, title: data.title, note: data.note ?? "",
      target: data.target, progress: Math.min(data.progress, data.target), unit: data.unit ?? "steps",
      done_at: data.progress >= data.target ? new Date().toISOString() : null,
    };
    if (data.id) {
      const { data: goal, error } = await context.supabase.from("monthly_goals").update(values)
        .eq("id", data.id).eq("user_id", context.userId).select().single();
      if (error) fail(error, "This monthly goal could not be updated.");
      return { goal };
    }
    const { data: goal, error } = await context.supabase.from("monthly_goals")
      .insert({ ...values, user_id: context.userId }).select().single();
    if (error) fail(error, "This monthly goal could not be saved.");
    return { goal };
  });

export const deleteMonthlyGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("monthly_goals").delete()
      .eq("id", data.id).eq("user_id", context.userId);
    if (error) fail(error, "This monthly goal could not be deleted.");
    return { ok: true };
  });

const reminderInput = z.object({
  weeklyEnabled: z.boolean(), monthlyEnabled: z.boolean(), weekday: z.number().int().min(0).max(6),
  hour: z.number().int().min(0).max(23), timezone: z.string().trim().min(1).max(80),
});

export const saveReminderSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => reminderInput.parse(data))
  .handler(async ({ data, context }) => {
    const values = { weekly_enabled: data.weeklyEnabled, monthly_enabled: data.monthlyEnabled, weekday: data.weekday, hour: data.hour, timezone: data.timezone };
    const { data: settings, error } = await context.supabase.from("reminder_settings")
      .upsert({ ...values, user_id: context.userId }, { onConflict: "user_id" }).select().single();
    if (error) fail(error, "Your reminder preferences could not be saved.");
    return { settings };
  });
