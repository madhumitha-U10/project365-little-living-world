import { format } from "date-fns";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Habit, HabitLog, SkillSession } from "@/lib/queries";
import { formatMinutes } from "@/lib/insights";
import { getWeekDateKeys, weekdayForDateKey } from "@/lib/growth";

export function GrowthCharts({ habits, habitLogs, skillSessions, today }: { habits: Habit[]; habitLogs: HabitLog[]; skillSessions: SkillSession[]; today: string }) {
  const dates = getWeekDateKeys(new Date(`${today}T12:00:00`));
  const days = dates.map((key) => {
    const plannedHabits = habits.filter((habit) => habit.scheduled_days.includes(weekdayForDateKey(key)));
    const doneHabits = plannedHabits.filter((habit) => habitLogs.some((log) => log.habit_id === habit.id && log.log_date === key));
    const isDue = key < today || doneHabits.length > 0;
    const sessions = skillSessions.filter((session) => session.session_date === key);
    return {
      day: format(new Date(`${key}T12:00:00`), "EEE"),
      completed: doneHabits.length,
      pending: isDue ? Math.max(0, plannedHabits.length - doneHabits.length) : 0,
      minutes: sessions.reduce((sum, row) => sum + row.minutes, 0),
    };
  });
  const checks = days.reduce((sum, row) => sum + row.completed, 0);
  const expected = days.reduce((sum, row) => sum + row.completed + row.pending, 0);
  const minutes = days.reduce((sum, row) => sum + row.minutes, 0);
  const tip = { borderRadius: 14, border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" };

  return (
    <section aria-label="Your growth at a glance" className="storybook-card relative mb-8 overflow-hidden rounded-[2rem] border border-[#eadfe9] p-5 shadow-sm sm:p-7">
      <span className="pointer-events-none absolute -right-3 -top-7 text-7xl opacity-20" aria-hidden="true">✿</span>
      <div className="relative mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow mb-1">Your little world of progress</p><h2 className="display-title text-3xl">Growth at a glance</h2><p className="mt-1 text-sm text-muted-foreground">Only your chosen habit days count. Rest days stay restful.</p></div>
        <span className="rounded-full bg-secondary/70 px-3 py-1 text-xs">This week</span>
      </div>
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e8e1d9] bg-[#fffaf2]/90 p-4"><p className="text-sm text-muted-foreground">Scheduled habit check-ins</p><p className="display-title mt-1 text-3xl tabular-nums">{checks}<span className="ml-1 text-base text-muted-foreground">/ {expected}</span></p><p className="mt-1 text-xs text-muted-foreground">Due days only</p></div>
        <div className="rounded-2xl border border-[#e8dfeb] bg-[#fbf7ff]/90 p-4"><p className="text-sm text-muted-foreground">Habit completion</p><p className="display-title mt-1 text-3xl tabular-nums">{expected ? Math.round(checks / expected * 100) : 0}%</p><p className="mt-1 text-xs text-muted-foreground">Unselected days excluded</p></div>
        <div className="rounded-2xl border border-[#e1e9dc] bg-[#f8fbf4]/90 p-4"><p className="text-sm text-muted-foreground">Learning time</p><p className="display-title mt-1 text-3xl tabular-nums">{formatMinutes(minutes)}</p><p className="mt-1 text-xs text-muted-foreground">Logged this week</p></div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/70 bg-background/65 p-3 sm:p-4"><h3 className="mb-1 font-semibold">Planned vs completed habits</h3><p className="mb-3 text-xs text-muted-foreground">Unselected weekdays do not appear as missed.</p><div className="h-52"><ResponsiveContainer width="100%" height="100%"><BarChart data={days} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" /><XAxis dataKey="day" tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} /><Tooltip contentStyle={tip} /><Bar dataKey="completed" name="Completed" stackId="habits" fill="var(--chart-2)" radius={[0, 0, 2, 2]} maxBarSize={30} /><Bar dataKey="pending" name="Scheduled, not completed" stackId="habits" fill="var(--chart-3)" radius={[7, 7, 0, 0]} maxBarSize={30} /></BarChart></ResponsiveContainer></div></div>
        <div className="rounded-2xl border border-border/70 bg-background/65 p-3 sm:p-4"><h3 className="mb-1 font-semibold">Learning minutes</h3><p className="mb-3 text-xs text-muted-foreground">Your logged learning time, day by day.</p><div className="h-52"><ResponsiveContainer width="100%" height="100%"><AreaChart data={days} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" /><XAxis dataKey="day" tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} /><Tooltip contentStyle={tip} formatter={(value) => [`${value} min`, "Learning"]} /><Area type="monotone" dataKey="minutes" stroke="var(--chart-2)" strokeWidth={3} fill="var(--chart-2)" fillOpacity={0.16} /></AreaChart></ResponsiveContainer></div></div>
      </div>
      {checks === 0 && minutes === 0 && <p className="mt-4 text-center text-xs text-muted-foreground">Your charts will grow as you log real habits and learning. No sample data is shown.</p>}
    </section>
  );
}
