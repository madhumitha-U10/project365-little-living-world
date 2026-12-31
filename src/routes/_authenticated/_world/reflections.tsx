import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { addMonths, addWeeks, format } from "date-fns";
import { ChevronLeft, ChevronRight, Download, Star } from "lucide-react";
import { jsPDF } from "jspdf";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { z } from "zod";
import { DEEP, Empty, PageHeader, TINT, WorldError, WorldPending } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { useWorldMood } from "@/components/world/world-context";
import { formatMinutes, summarise, type Period } from "@/lib/insights";
import { getDateForJourneyDay, getJourneyProgress, parseLocalDate } from "@/lib/journey";
import { insightsQueryOptions } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/_world/reflections")({
  head: () => ({ meta: [{ title: "Look back | Project 365" }, { name: "description", content: "Weekly and monthly pictures of what you have been growing." }] }),
  validateSearch: z.object({ period: z.string().optional().catch(undefined), back: z.number().optional().catch(undefined) }),
  loader: ({ context }) => context.queryClient.ensureQueryData(insightsQueryOptions()),
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: LookBack,
});

const PROMPTS = [
  "Which of these days would you happily live again?",
  "What helped on the days that felt easy?",
  "What are you ready to do a little less of?",
  "What surprised you when you look at it all together?",
];
const SERIES = [
  { key: "Journal", color: "var(--blush-deep)" }, { key: "Habits", color: "var(--sage-deep)" }, { key: "Skills", color: "var(--lavender-deep)" },
] as const;
const TIP = { background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--foreground)" };

function LookBack() {
  const { data } = useSuspenseQuery(insightsQueryOptions());
  const { now } = useWorldMood();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const period: Period = search.period === "month" ? "month" : "week";
  const back = Math.min(600, Math.max(0, Math.floor(search.back ?? 0)));
  const reference = period === "week" ? addWeeks(now, -back) : addMonths(now, -back);
  const summary = summarise(data, period, reference);
  const { totals } = summary;
  const first = parseLocalDate(summary.days[0] ?? "");
  const last = parseLocalDate(summary.days.at(-1) ?? "");
  const quiet = totals.journal + totals.habits + totals.minutes + totals.memories + totals.reflections === 0;
  const move = (step: number) => void navigate({ search: { period, ...(back + step > 0 ? { back: back + step } : {}) }, resetScroll: false });
  const moodTotal = summary.moods.reduce((sum, mood) => sum + mood.count, 0);
  const exportReport = () => {
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const heading = period === "week" ? `${format(first, "MMM d")} – ${format(last, "MMM d, yyyy")}` : format(first, "MMMM yyyy");
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(22); pdf.text("Project 365", 18, 22);
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(11); pdf.text(`${period === "week" ? "Weekly" : "Monthly"} growth scrapbook · ${heading}`, 18, 30);
    pdf.setFontSize(12); pdf.text("A gentle record of what you made time for.", 18, 42);
    pdf.setFont("helvetica", "bold"); pdf.text("Your numbers", 18, 56);
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(10);
    const lines = [
      `Active days: ${totals.activeDays}`, `Journal pages: ${totals.journal}`, `Habit check-ins: ${totals.habits}`,
      `Skill practice: ${formatMinutes(totals.minutes)}`, `Memories kept: ${totals.memories}`, `Reflections: ${totals.reflections}`,
    ];
    lines.forEach((line, index) => pdf.text(line, 20, 66 + index * 7));
    let y = 115;
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(12); pdf.text("Day-by-day activity", 18, y); y += 9;
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(9);
    summary.daily.forEach((day) => {
      if (y > 270) { pdf.addPage(); y = 20; }
      pdf.text(`${format(parseLocalDate(day.day), "EEE, MMM d")}`, 20, y);
      pdf.text(`Journal ${day.Journal}   Habits ${day.Habits}   Skill sessions ${day.Skills}   ${day.minutes} min`, 65, y);
      y += 6;
    });
    if (summary.habits.length || summary.skills.length) {
      if (y > 255) { pdf.addPage(); y = 20; }
      y += 7; pdf.setFont("helvetica", "bold"); pdf.setFontSize(12); pdf.text("Goals and practice", 18, y); y += 8;
      pdf.setFont("helvetica", "normal"); pdf.setFontSize(9);
      summary.habits.forEach((habit) => { if (y > 275) { pdf.addPage(); y = 20; } pdf.text(`Habit · ${habit.name}: ${habit.count} check-ins (goal ${habit.goal})`, 20, y); y += 6; });
      summary.skills.forEach((skill) => { if (y > 275) { pdf.addPage(); y = 20; } pdf.text(`Skill · ${skill.name}: ${formatMinutes(skill.minutes)} (goal ${formatMinutes(skill.goal)})`, 20, y); y += 6; });
    }
    pdf.setFontSize(8); pdf.setTextColor(120); pdf.text("Generated from your saved Project 365 entries. No missing days or activities have been filled in.", 18, 287);
    pdf.save(`project-365-${period}-${summary.days[0]}.pdf`);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Look back" line="No scores and no comparing. Just the shape of your days." />
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Length of time" className="inline-flex rounded-full bg-muted p-1">{(["week", "month"] as const).map((key) => <button key={key} type="button" aria-pressed={period === key} onClick={() => void navigate({ search: { period: key }, resetScroll: false })} className={cn("min-h-9 rounded-full px-5 text-sm font-medium capitalize focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden", period === key ? "bg-card shadow-sm" : "text-ink-soft")}>{key}</button>)}</div>
        <div className="flex flex-wrap items-center gap-2"><Button variant="outline" size="sm" onClick={exportReport}><Download className="size-4" />Export PDF</Button><Button variant="ghost" size="icon" aria-label={`Previous ${period}`} onClick={() => move(1)}><ChevronLeft /></Button><p className="min-w-40 text-center font-medium" aria-live="polite">{period === "week" ? `${format(first, "MMM d")} to ${format(last, "MMM d, yyyy")}` : format(first, "MMMM yyyy")}</p><Button variant="ghost" size="icon" aria-label={`Next ${period}`} disabled={back === 0} onClick={() => move(-1)}><ChevronRight /></Button></div>
      </div>

      {quiet ? <Empty activity="resting" title={`A quiet ${period}`} line="Rest counts too. There is nothing to catch up on." /> : (
        <div className="space-y-14">
          <p className="display-title max-w-3xl text-3xl leading-snug font-medium text-balance sm:text-4xl">
            You were here on {totals.activeDays} {totals.activeDays === 1 ? "day" : "days"}, with {totals.journal} journal {totals.journal === 1 ? "page" : "pages"}, {totals.habits} habit {totals.habits === 1 ? "check-in" : "check-ins"} and {formatMinutes(totals.minutes)} of practice.
          </p>
          <section aria-labelledby="days"><h2 id="days" className="mb-1 text-lg font-semibold">Day by day</h2>
            <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">{SERIES.map((series) => <span key={series.key} className="flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: series.color }} aria-hidden="true" />{series.key}</span>)}</div>
            <div className="h-64" role="img" aria-label={summary.daily.filter((day) => day.Journal + day.Habits + day.Skills > 0).map((day) => `${format(parseLocalDate(day.day), "MMMM d")}: ${day.Journal} journal, ${day.Habits} habits, ${day.Skills} skill sessions`).join("; ")}>
              <ResponsiveContainer width="100%" height="100%"><BarChart data={summary.daily} margin={{ left: -28, right: 4, top: 6 }} accessibilityLayer={false}><CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" /><XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--ink-soft)", fontSize: 13 }} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--ink-soft)", fontSize: 13 }} /><Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={TIP} />{SERIES.map((series) => <Bar key={series.key} dataKey={series.key} stackId="day" fill={series.color} stroke="var(--background)" strokeWidth={2} radius={5} maxBarSize={40} isAnimationActive={false} />)}</BarChart></ResponsiveContainer>
            </div>
          </section>
          <div className="grid gap-12 md:grid-cols-2">
            {summary.habits.length > 0 && <Meters title="Habits" rows={summary.habits.map((habit) => ({ id: habit.id, name: habit.name, value: habit.count, goal: habit.goal, text: `${habit.count} of ${habit.goal}`, bar: DEEP[habit.color] ?? "bg-sage-deep" }))} />}
            {summary.skills.length > 0 && <Meters title="Skills" rows={summary.skills.map((skill) => ({ id: skill.id, name: skill.name, value: skill.minutes, goal: skill.goal, text: `${formatMinutes(skill.minutes)} of ${formatMinutes(skill.goal)}`, bar: "bg-lavender-deep" }))} />}
            {moodTotal > 0 && <section><h2 className="mb-4 text-lg font-semibold">How it felt</h2><div className="flex h-12 gap-1 overflow-hidden rounded-2xl" aria-hidden="true">{summary.moods.map((mood) => <div key={mood.key} className={TINT[mood.color]} style={{ flexGrow: mood.count }} />)}</div><ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">{summary.moods.map((mood) => <li key={mood.key} className="flex items-center gap-2"><span className={cn("size-3 rounded-full", DEEP[mood.color])} aria-hidden="true" />{mood.label}, {mood.count}</li>)}</ul></section>}
          </div>
        </div>
      )}

      <div className="mt-16 grid gap-10 border-t border-border pt-10 md:grid-cols-2">
        <section aria-labelledby="year"><h2 id="year" className="display-title text-2xl">Your whole journey</h2>
          <p className="mt-2">{data.reflections.length} of 365 days hold a reflection</p>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Days with a reflection" aria-valuemin={0} aria-valuemax={100} aria-valuenow={getJourneyProgress(data.reflections.length)}><div className="h-full rounded-full bg-sage-deep" style={{ width: `${(data.reflections.length / 365) * 100}%` }} /></div>
          <ul className="mt-5 space-y-2.5">{data.milestones.map((milestone) => <li key={milestone.id} className="flex items-center gap-2.5"><Star className={cn("size-5 shrink-0 text-butter-deep", milestone.achieved_at && "fill-butter-deep")} aria-hidden="true" /><span className="min-w-0"><span className="font-medium">{milestone.title}</span><span className="block text-sm text-ink-soft">{milestone.achieved_at ? "Reached" : `Day ${milestone.day_index}, ${format(getDateForJourneyDay(data.settings.journey_start_date, milestone.day_index), "MMM d, yyyy")}`}</span></span></li>)}</ul>
        </section>
        <section className="self-start rounded-3xl bg-lavender p-7"><h2 className="text-sm font-medium">Something to sit with</h2><p className="display-title mt-2 text-2xl leading-snug font-medium text-balance">{PROMPTS[(first.getDate() + first.getMonth()) % PROMPTS.length]}</p><Button asChild className="mt-5"><Link to="/journal" search={{ write: true }}>Write about it</Link></Button></section>
      </div>
    </div>
  );
}

function Meters({ title, rows }: { title: string; rows: { id: string; name: string; value: number; goal: number; text: string; bar: string }[] }) {
  return <section><h2 className="mb-4 text-lg font-semibold">{title}</h2><ul className="space-y-4">{rows.map((row) => <li key={row.id}><div className="flex justify-between gap-3 text-sm"><span className="min-w-0 truncate font-medium">{row.name}</span><span className="shrink-0 text-ink-soft">{row.text}</span></div><div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted"><div className={cn("h-full rounded-full", row.bar)} style={{ width: `${row.goal > 0 ? Math.min(100, (row.value / row.goal) * 100) : 0}%` }} /></div></li>)}</ul></section>;
}
