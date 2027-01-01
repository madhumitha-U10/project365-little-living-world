import { eachDayOfInterval, format, startOfMonth } from "date-fns";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Habit, HabitLog, Skill, SkillSession } from "@/lib/queries";
import { formatMinutes } from "@/lib/insights";
import { getWeekDateKeys, weekdayForDateKey } from "@/lib/growth";
import { parseLocalDate, toDateKey } from "@/lib/journey";

export function GrowthCharts({ habits, habitLogs, skills, skillSessions, today }: { habits: Habit[]; habitLogs: HabitLog[]; skills: Skill[]; skillSessions: SkillSession[]; today: string }) {
  const reference = parseLocalDate(today);
  const dates = getWeekDateKeys(reference);
  const days = dates.map((key) => {
    const plannedHabits = habits.filter((habit) => habit.scheduled_days.includes(weekdayForDateKey(key)));
    const doneHabits = plannedHabits.filter((habit) => habitLogs.some((log) => log.habit_id === habit.id && log.log_date === key));
    const isDue = key <= today;
    const sessions = skillSessions.filter((session) => session.session_date === key);
    return {
      day: format(parseLocalDate(key), "EEE"),
      completed: doneHabits.length,
      pending: isDue ? Math.max(0, plannedHabits.length - doneHabits.length) : 0,
      minutes: sessions.reduce((sum, row) => sum + row.minutes, 0),
    };
  });
  const monthDays = eachDayOfInterval({ start: startOfMonth(reference), end: reference }).map(toDateKey);
  const plannedMonth = habits.reduce((sum, habit) => sum + monthDays.filter((day) => habit.scheduled_days.includes(weekdayForDateKey(day))).length, 0);
  const completedMonth = habits.reduce((sum, habit) => {
    const scheduled = new Set(monthDays.filter((day) => habit.scheduled_days.includes(weekdayForDateKey(day))));
    return sum + new Set(habitLogs.filter((log) => log.habit_id === habit.id && scheduled.has(log.log_date)).map((log) => log.log_date)).size;
  }, 0);
  const monthMinutes = skillSessions.filter((session) => session.session_date.slice(0, 7) === today.slice(0, 7)).reduce((sum, row) => sum + row.minutes, 0);
  const checks = days.reduce((sum, row) => sum + row.completed, 0);
  const expected = days.reduce((sum, row) => sum + row.completed + row.pending, 0);
  const minutes = days.reduce((sum, row) => sum + row.minutes, 0);
  const skillTotals = skills.map((skill) => ({
    name: skill.name,
    minutes: skillSessions.filter((session) => session.skill_id === skill.id && session.session_date.slice(0, 7) === today.slice(0, 7)).reduce((sum, session) => sum + session.minutes, 0),
  })).filter((row) => row.minutes > 0).sort((a, b) => b.minutes - a.minutes).slice(0, 5);
  const tip = { borderRadius: 14, border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" };

  return (
    <section aria-label="Your growth at a glance" className="storybook-card relative mb-8 overflow-hidden rounded-[2rem] border border-[#eadfe9] p-5 shadow-sm sm:p-7">
      <span className="pointer-events-none absolute -right-3 -top-7 text-7xl opacity-20" aria-hidden="true">✿</span>
      <div className="relative mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow mb-1">Your little world of progress</p><h2 className="display-title text-3xl">Growth at a glance</h2><p className="mt-1 text-sm text-muted-foreground">Your habits and skills stay in your garden all month. Only selected habit weekdays count.</p></div>
        <span className="rounded-full bg-secondary/70 px-3 py-1 text-xs">{format(reference, "MMMM yyyy")}</span>
      </div>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e8e1d9] bg-[#fffaf2]/90 p-4"><p className="text-sm text-muted-foreground">This week's habit check-ins</p><p className="display-title mt-1 text-3xl tabular-nums">{checks}<span className="ml-1 text-base text-muted-foreground">/ {expected}</span></p><p className="mt-1 text-xs text-muted-foreground">Scheduled days due</p></div>
        <div className="rounded-2xl border border-[#e8dfeb] bg-[#fbf7ff]/90 p-4"><p className="text-sm text-muted-foreground">This month's habit consistency</p><p className="display-title mt-1 text-3xl tabular-nums">{plannedMonth ? Math.round(completedMonth / plannedMonth * 100) : 0}%</p><p className="mt-1 text-xs text-muted-foreground">{completedMonth} of {plannedMonth} scheduled check-ins</p></div>
        <div className="rounded-2xl border border-[#e1e9dc] bg-[#f8fbf4]/90 p-4"><p className="text-sm text-muted-foreground">Learning time this week</p><p className="display-title mt-1 text-3xl tabular-nums">{formatMinutes(minutes)}</p><p className="mt-1 text-xs text-muted-foreground">Across all skills</p></div>
        <div className="rounded-2xl border border-[#e9e0d5] bg-[#fff9f1]/90 p-4"><p className="text-sm text-muted-foreground">Learning time this month</p><p className="display-title mt-1 text-3xl tabular-nums">{formatMinutes(monthMinutes)}</p><p className="mt-1 text-xs text-muted-foreground">Your real logged sessions</p></div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/70 bg-background/65 p-3 sm:p-4"><h3 className="mb-1 font-semibold">Planned vs completed habits</h3><p className="mb-3 text-xs text-muted-foreground">Unselected weekdays never appear as missed.</p><div className="h-52"><ResponsiveContainer width="100%" height="100%"><BarChart data={days} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" /><XAxis dataKey="day" tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} /><Tooltip contentStyle={tip} /><Bar dataKey="completed" name="Completed" stackId="habits" fill="var(--chart-2)" radius={[0, 0, 2, 2]} maxBarSize={30} /><Bar dataKey="pending" name="Scheduled, not completed" stackId="habits" fill="var(--chart-3)" radius={[7, 7, 0, 0]} maxBarSize={30} /></BarChart></ResponsiveContainer></div></div>
        <div className="rounded-2xl border border-border/70 bg-background/65 p-3 sm:p-4"><h3 className="mb-1 font-semibold">Learning minutes</h3><p className="mb-3 text-xs text-muted-foreground">Your logged learning time, day by day.</p><div className="h-52"><ResponsiveContainer width="100%" height="100%"><AreaChart data={days} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" /><XAxis dataKey="day" tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} /><Tooltip contentStyle={tip} formatter={(value) => [`${value} min`, "Learning"]} /><Area type="monotone" dataKey="minutes" stroke="var(--chart-2)" strokeWidth={3} fill="var(--chart-2)" fillOpacity={0.16} /></AreaChart></ResponsiveContainer></div></div>
      </div>
      {skillTotals.length > 0 && <div className="mt-5 rounded-2xl border border-[#e8dfeb] bg-white/75 p-4"><h3 className="font-semibold text-[#695d7c]">Where your learning went this month</h3><div className="mt-3 space-y-3">{skillTotals.map((skill) => <div key={skill.name}><div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate">{skill.name}</span><span className="shrink-0 text-muted-foreground">{formatMinutes(skill.minutes)}</span></div><div className="h-2 overflow-hidden rounded-full bg-[#eee8f2]"><div className="h-full rounded-full bg-[#a895b8]" style={{ width: `${Math.max(4, skill.minutes / Math.max(...skillTotals.map((row) => row.minutes)) * 100)}%` }} /></div></div>)}</div></div>}
      {checks === 0 && minutes === 0 && completedMonth === 0 && monthMinutes === 0 && <p className="mt-4 text-center text-xs text-muted-foreground">Your charts will grow as you log real habits and learning. No sample data is shown.</p>}
    </section>
  );
}
