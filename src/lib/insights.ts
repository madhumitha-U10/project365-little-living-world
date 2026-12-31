import { addDays, format, startOfMonth, startOfWeek, endOfMonth, differenceInCalendarDays } from "date-fns";
import { parseLocalDate, toDateKey } from "./journey";
import type { Habit, HabitLog, JournalEntry, JourneyReflection, Memory, Skill, SkillSession } from "./queries";
import { MOODS } from "./world";

export type Period = "week" | "month";

export interface InsightsInput {
  habits: Habit[];
  habitLogs: HabitLog[];
  skills: Skill[];
  skillSessions: SkillSession[];
  journal: JournalEntry[];
  memories: Memory[];
  reflections: JourneyReflection[];
}

export function getPeriodDays(period: Period, reference: Date): string[] {
  const start = period === "week" ? startOfWeek(reference, { weekStartsOn: 1 }) : startOfMonth(reference);
  const length = period === "week" ? 7 : differenceInCalendarDays(endOfMonth(reference), start) + 1;
  return Array.from({ length }, (_, index) => toDateKey(addDays(start, index)));
}

export function summarise(input: InsightsInput, period: Period, reference = new Date()) {
  const days = getPeriodDays(period, reference);
  const inPeriod = new Set(days);
  const journal = input.journal.filter((row) => inPeriod.has(row.entry_date));
  const logs = input.habitLogs.filter((row) => inPeriod.has(row.log_date));
  const sessions = input.skillSessions.filter((row) => inPeriod.has(row.session_date));
  const memories = input.memories.filter((row) => inPeriod.has(row.memory_date));
  const reflections = input.reflections.filter((row) =>
    inPeriod.has(toDateKey(new Date(row.completed_at))),
  );

  const daily = days.map((day) => ({
    day,
    label: format(parseLocalDate(day), period === "week" ? "EEE" : "d"),
    Journal: journal.filter((row) => row.entry_date === day).length,
    Habits: logs.filter((row) => row.log_date === day).length,
    Skills: sessions.filter((row) => row.session_date === day).length,
    minutes: sessions
      .filter((row) => row.session_date === day)
      .reduce((total, row) => total + row.minutes, 0),
  }));

  const weeks = days.length / 7;
  return {
    days,
    daily,
    totals: {
      journal: journal.length,
      habits: logs.length,
      minutes: sessions.reduce((total, row) => total + row.minutes, 0),
      memories: memories.length,
      reflections: reflections.length,
      activeDays: new Set([
        ...journal.map((row) => row.entry_date),
        ...logs.map((row) => row.log_date),
        ...sessions.map((row) => row.session_date),
      ]).size,
    },
    habits: input.habits
      .filter((habit) => !habit.archived)
      .map((habit) => ({
        id: habit.id,
        name: habit.name,
        color: habit.color,
        count: logs.filter((row) => row.habit_id === habit.id).length,
        goal: Math.round(habit.weekly_goal * weeks),
      })),
    skills: input.skills
      .filter((skill) => !skill.archived)
      .map((skill) => ({
        id: skill.id,
        name: skill.name,
        minutes: sessions
          .filter((row) => row.skill_id === skill.id)
          .reduce((total, row) => total + row.minutes, 0),
        goal: Math.round(skill.weekly_goal_minutes * weeks),
      })),
    moods: MOODS.map((mood) => ({
      ...mood,
      count: [...journal, ...reflections].filter((row) => row.mood === mood.key).length,
    })).filter((mood) => mood.count > 0),
  };
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} h ${rest} min` : `${minutes / 60} h`;
}
