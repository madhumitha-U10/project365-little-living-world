import { format } from "date-fns";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { HabitLog, SkillSession } from "@/lib/queries";
import { formatMinutes } from "@/lib/insights";

export function GrowthCharts({ habitLogs, skillSessions }: { habitLogs: HabitLog[]; skillSessions: SkillSession[] }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - 6 + i);
    const key = format(date, "yyyy-MM-dd");
    return {
      day: format(date, "EEE"),
      checkIns: habitLogs.filter((x) => x.log_date === key).length,
      minutes: skillSessions.filter((x) => x.session_date === key).reduce((n, x) => n + x.minutes, 0),
    };
  });
  const checks = days.reduce((n, x) => n + x.checkIns, 0);
  const minutes = days.reduce((n, x) => n + x.minutes, 0);
  const tip = { borderRadius: 14, border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" };

  return (
    <section aria-label="Your growth at a glance" className="storybook-card relative mb-10 overflow-hidden rounded-[1.8rem] p-5 sm:p-7">
      <span className="pointer-events-none absolute -right-3 -top-7 text-7xl opacity-20" aria-hidden="true">✿</span>
      <div className="relative mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">A little progress, gathered</p>
          <h2 className="display-title text-3xl">Your growth garden</h2>
          <p className="mt-1 text-sm text-muted-foreground">Your real check-ins and learning from the last seven days.</p>
        </div>
        <span className="rounded-full bg-secondary/70 px-3 py-1 text-xs">Last 7 days</span>
      </div>
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-border/70 bg-background/70 p-4">
          <p className="text-sm text-muted-foreground">Habit check-ins</p>
          <p className="display-title mt-1 text-3xl tabular-nums">{checks}</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-background/70 p-4">
          <p className="text-sm text-muted-foreground">Learning time</p>
          <p className="display-title mt-1 text-3xl tabular-nums">{formatMinutes(minutes)}</p>
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/70 bg-background/65 p-3 sm:p-4">
          <h3 className="mb-3 font-semibold">Habit check-ins</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={days} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tip} />
                <Bar dataKey="checkIns" name="Check-ins" fill="var(--primary)" radius={[7, 7, 2, 2]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-background/65 p-3 sm:p-4">
          <h3 className="mb-3 font-semibold">Learning minutes</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={days} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tip} formatter={(v) => [`${v} min`, "Learning"]} />
                <Area type="monotone" dataKey="minutes" stroke="var(--chart-2)" strokeWidth={3} fill="var(--chart-2)" fillOpacity={0.16} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      {checks === 0 && minutes === 0 && (
        <p className="mt-4 text-center text-xs text-muted-foreground">Charts will bloom as you log habits and learning. No sample data is shown.</p>
      )}
    </section>
  );
}
