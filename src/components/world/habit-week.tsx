import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { Check } from "lucide-react";
import { DEEP } from "@/components/shared/bits";
import { useWorldMood } from "@/components/world/world-context";
import { useAction } from "@/hooks/use-action";
import { getWeekDateKeys, weekdayForDateKey } from "@/lib/growth";
import { parseLocalDate } from "@/lib/journey";
import type { Habit, HabitLog } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { checkHabit, uncheckHabit } from "@/lib/world.functions";

export function useHabitToggle() {
  const check = useAction(useServerFn(checkHabit), { success: "Something bloomed in the garden" });
  const uncheck = useAction(useServerFn(uncheckHabit), { success: "Check-in undone. Your stars stay yours." });
  return {
    pending: check.isPending || uncheck.isPending,
    toggle: (habitId: string, logDate: string, done: boolean) =>
      done ? uncheck.mutate({ habitId, logDate }) : check.mutate({ habitId, logDate }),
  };
}

/** Seven days, Monday first; today and earlier days can be checked. */
export function HabitWeek({ habit, logs }: { habit: Habit; logs: HabitLog[] }) {
  const { now, today } = useWorldMood();
  const { toggle, pending } = useHabitToggle();
  const done = new Set(logs.filter((log) => log.habit_id === habit.id && habit.scheduled_days.includes(weekdayForDateKey(log.log_date))).map((log) => log.log_date));
  return (
    <div className="grid grid-cols-7 gap-1.5" role="group" aria-label={`${habit.name}, this week`}>
      {getWeekDateKeys(now).map((day) => {
        const checked = done.has(day);
        const date = parseLocalDate(day);
        const weekday = weekdayForDateKey(day);
        const planned = habit.scheduled_days.includes(weekday);
        return (
          <button key={day} type="button" disabled={pending || day > today || !planned} aria-pressed={checked} aria-label={`${habit.name}, ${format(date, "EEEE")}${planned ? ", planned day" : ", not scheduled"}`} onClick={() => toggle(habit.id, day, checked)}
            className="group flex flex-col items-center gap-1 rounded-lg text-xs text-ink-soft focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden disabled:cursor-default">
            <span className={cn((day === today || planned) && "font-bold text-[#806b85]")}>{format(date, "EEEEE")}</span>
            <span className={cn("grid size-9 place-items-center rounded-full border-2 transition-colors", checked ? cn(DEEP[habit.color] ?? "bg-sage-deep", "border-transparent text-primary-foreground") : !planned ? "border-transparent bg-muted/40 opacity-45" : day > today ? "border-dashed border-border" : "border-input bg-card group-hover:bg-sage")}>
              {checked ? <Check className="size-4" aria-hidden="true" /> : !planned ? <span className="text-[10px]">·</span> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
