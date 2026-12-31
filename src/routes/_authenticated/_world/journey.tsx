import { addSpoken, Dictate } from "@/components/shared/dictate";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { MoodPicker, moodColor, PageHeader, TINT, WorldError, WorldPending } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useWorldMood } from "@/components/world/world-context";
import { useAction } from "@/hooks/use-action";
import { getDateForJourneyDay, getJourneyPrompt, getRawJourneyDay, JOURNEY_DAYS, toDateKey } from "@/lib/journey";
import { insightsQueryOptions, type JourneyReflection, type Milestone } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { asMood } from "@/lib/world";
import { deleteMonthlyGoal, saveMilestoneNote, saveMonthlyGoal, saveReflection } from "@/lib/world.functions";
import type { MonthlyGoal } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/_world/journey")({
  head: () => ({ meta: [{ title: "365 Journey | Project 365" }, { name: "description", content: "Your year, one stepping stone at a time." }] }),
  validateSearch: z.object({ day: z.number().optional().catch(undefined) }),
  loader: ({ context }) => context.queryClient.ensureQueryData(insightsQueryOptions()),
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: JourneyPage,
});

function JourneyPage() {
  const { data } = useSuspenseQuery(insightsQueryOptions());
  const { now } = useWorldMood();
  const [planMonth, setPlanMonth] = useState(format(now, "yyyy-MM"));
  const search = Route.useSearch();
  const start = data.settings.journey_start_date;
  const raw = getRawJourneyDay(start, now);
  const current = Math.min(JOURNEY_DAYS, Math.max(1, raw));
  const wanted = Math.floor(search.day ?? current);
  const selected = wanted >= 1 && wanted <= JOURNEY_DAYS ? wanted : current;
  const reflections = new Map(data.reflections.map((row) => [row.day_index, row]));
  const milestones = new Map(data.milestones.map((row) => [row.day_index, row]));

  const months: { label: string; days: number[] }[] = [];
  for (let day = 1; day <= JOURNEY_DAYS; day += 1) {
    const label = format(getDateForJourneyDay(start, day), "MMMM yyyy");
    const last = months.at(-1);
    if (last?.label === label) last.days.push(day);
    else months.push({ label, days: [day] });
  }

  const date = getDateForJourneyDay(start, selected);
  const key = toDateKey(date);
  const pages = data.journal.filter((entry) => entry.entry_date === key).length;
  const kept = data.memories.filter((memory) => memory.memory_date === key);
  const milestone = milestones.get(selected);
  const count = reflections.size;
  const monthGoals = data.monthlyGoals.filter((goal) => goal.month.startsWith(planMonth));

  return (
    <div>
      <PageHeader title="365 Journey" line={raw < 1 ? `Your first day is ${format(getDateForJourneyDay(start, 1), "MMMM d, yyyy")}. The path is ready when you are.` : raw > JOURNEY_DAYS ? "You walked a whole year. You can still revisit any day, or choose a new first day in Settings." : `You are on day ${current}. ${count === 0 ? "Any stone you like can hold a few words." : `${count} ${count === 1 ? "day holds" : "days hold"} your words so far.`}`}>
        <Button asChild variant="outline"><Link to="/settings">Change first day</Link></Button>
      </PageHeader>
      <MonthlyPlanner month={planMonth} onMonthChange={setPlanMonth} goals={monthGoals} />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <section aria-label={`Day ${selected}`} className="relative self-start rounded-3xl bg-card p-6 shadow-lift lg:sticky lg:top-24 lg:order-2">
          <span className={cn("washi", reflections.has(selected) ? TINT[moodColor(reflections.get(selected)?.mood ?? "calm")] : "bg-sky")} aria-hidden="true" />
          <h2 className="display-title text-3xl">Day {selected}</h2>
          <p className="text-ink-soft">{format(date, "EEEE, MMMM d, yyyy")}</p>
          {milestone && <p className="mt-3 flex items-center gap-2 font-medium"><Star className={cn("size-5 text-butter-deep", milestone.achieved_at && "fill-butter-deep")} aria-hidden="true" />{milestone.title}</p>}
          {(pages > 0 || kept.length > 0) && <p className="mt-3 text-sm">Also this day: {pages > 0 && <Link to="/journal" search={{ date: key }} className="underline underline-offset-4">{pages} journal {pages === 1 ? "page" : "pages"}</Link>}{pages > 0 && kept.length > 0 && ", "}{kept.map((memory) => memory.title).join(", ")}</p>}
          {selected > raw ? <p className="mt-6 rounded-2xl bg-muted p-4 text-ink-soft">This day hasn't arrived yet. It will be here when you are.</p> : <Reflect key={selected} day={selected} existing={reflections.get(selected)} />}
          {selected !== current && raw >= 1 && raw <= JOURNEY_DAYS && <Button asChild variant="link" className="mt-3 px-0 text-foreground underline"><Link to="/journey" resetScroll={false}>Back to today</Link></Button>}
          {milestone?.achieved_at && <MilestoneNote key={milestone.id} milestone={milestone} />}
        </section>
        <section aria-label="Your year" className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:order-1">
          {months.map((month) => (
            <div key={month.label}>
              <h2 className="display-title mb-3 text-xl">{month.label}</h2>
              <ol className="grid grid-cols-7 gap-1.5">
                {month.days.map((day) => {
                  const reflection = reflections.get(day);
                  const special = milestones.has(day);
                  return (
                    <li key={day}>
                      <Link to="/journey" search={{ day }} resetScroll={false} aria-current={day === selected ? "true" : undefined} aria-label={`Day ${day}${day === raw ? ", today" : ""}${reflection ? ", reflected" : ""}${special ? ", milestone" : ""}`}
                        className={cn("grid aspect-[1.12] place-items-center rounded-[46%_54%_50%_50%/55%_48%_52%_45%] text-xs tabular-nums transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
                          reflection ? cn(TINT[moodColor(reflection.mood)], "font-semibold shadow-sm") : day > raw ? "border border-dashed border-input text-ink-soft" : "bg-muted",
                          day === raw && "font-bold ring-2 ring-foreground/70", day === selected && "outline-2 outline-offset-2 outline-sage-deep")}>
                        {special ? <Star className={cn("size-4 text-butter-deep", milestones.get(day)?.achieved_at && "fill-butter-deep")} aria-hidden="true" /> : day}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

function MonthlyPlanner({ month, onMonthChange, goals }: { month: string; onMonthChange: (month: string) => void; goals: MonthlyGoal[] }) {
  const [kind, setKind] = useState<"goal" | "mission">("goal");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [target, setTarget] = useState("1");
  const [unit, setUnit] = useState("steps");
  const save = useAction(useServerFn(saveMonthlyGoal), { success: "Added to this month's plan" });
  const remove = useAction(useServerFn(deleteMonthlyGoal), { success: "Removed from the plan" });
  const updateProgress = (goal: MonthlyGoal, progress: number) => save.mutate({ id: goal.id, month: goal.month.slice(0, 7), kind: goal.kind as "goal" | "mission", title: goal.title, note: goal.note, target: goal.target, progress, unit: goal.unit });
  return (
    <section className="mb-10 rounded-3xl border border-border bg-card p-5 shadow-lift sm:p-7" aria-labelledby="monthly-plan-title">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">A fresh page each month</p><h2 id="monthly-plan-title" className="display-title mt-1 text-2xl">My monthly plan</h2><p className="mt-1 text-sm text-ink-soft">Choose your own focus. Nothing is pre-filled, and past months stay saved.</p></div><Input aria-label="Choose planner month" type="month" value={month} onChange={(event) => onMonthChange(event.target.value)} className="w-44" /></div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">{goals.map((goal) => <li key={goal.id} className="rounded-2xl bg-muted/70 p-4"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{goal.kind}</span><h3 className="mt-1 font-semibold">{goal.title}</h3>{goal.note && <p className="mt-1 text-sm text-ink-soft">{goal.note}</p>}</div><Button variant="ghost" size="icon" aria-label={`Delete ${goal.title}`} onClick={() => remove.mutate({ id: goal.id })}><Trash2 className="size-4" /></Button></div><div className="mt-3 flex items-center justify-between gap-3 text-sm"><span>{goal.progress} / {goal.target} {goal.unit}</span><div className="flex gap-1"><Button size="sm" variant="secondary" disabled={goal.progress <= 0 || save.isPending} onClick={() => updateProgress(goal, Math.max(0, goal.progress - 1))}>−</Button><Button size="sm" variant="secondary" disabled={goal.progress >= goal.target || save.isPending} onClick={() => updateProgress(goal, Math.min(goal.target, goal.progress + 1))}>+1</Button></div></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-background"><div className="h-full rounded-full bg-sage-deep transition-[width]" style={{ width: `${Math.min(100, goal.progress / goal.target * 100)}%` }} /></div></li>)}</ul>
      {goals.length === 0 && <p className="mt-5 rounded-2xl border border-dashed border-border p-5 text-sm text-ink-soft">Your page for {format(new Date(`${month}-01T12:00:00`), "MMMM yyyy")} is blank. Add a goal or mission when you are ready.</p>}
      <form className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); if (!title.trim()) return; save.mutate({ month, kind, title, note, target: Math.max(1, Number(target) || 1), progress: 0, unit }); setTitle(""); setNote(""); }}>
        <div className="sm:col-span-2 flex gap-2"><Button type="button" size="sm" variant={kind === "goal" ? "default" : "outline"} onClick={() => setKind("goal")}>Goal</Button><Button type="button" size="sm" variant={kind === "mission" ? "default" : "outline"} onClick={() => setKind("mission")}>Mission</Button></div>
        <Input aria-label="Goal or mission title" placeholder="What would you like to do this month?" maxLength={140} required value={title} onChange={(event) => setTitle(event.target.value)} />
        <Input aria-label="A note about this goal" placeholder="Optional note or reason" maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />
        <div className="flex gap-2"><Input aria-label="Target number" type="number" min={1} max={10000} value={target} onChange={(event) => setTarget(event.target.value)} /><Input aria-label="Progress unit" placeholder="e.g. sessions" maxLength={32} value={unit} onChange={(event) => setUnit(event.target.value)} /></div>
        <Button type="submit" disabled={save.isPending || !title.trim()}><Plus className="size-4" />Add to {format(new Date(`${month}-01T12:00:00`), "MMMM")}</Button>
      </form>
    </section>
  );
}

function Reflect({ day, existing }: { day: number; existing: JourneyReflection | undefined }) {
  const { today } = useWorldMood();
  const prompt = existing?.prompt || getJourneyPrompt(day);
  const [text, setText] = useState(existing?.reflection ?? "");
  const [mood, setMood] = useState(() => asMood(existing?.mood ?? "calm"));
  const save = useAction(useServerFn(saveReflection), { success: existing ? "Reflection updated" : "A new patch for the quilt" });
  return (
    <form className="mt-6 space-y-5" onSubmit={(event) => { event.preventDefault(); save.mutate({ dayIndex: day, prompt, reflection: text, mood, today }); }}>
      <div className="space-y-4"><Label htmlFor="reflection" className="block font-display text-xl leading-snug font-medium">{prompt}</Label><Textarea id="reflection" required maxLength={5000} rows={5} className="text-base" value={text} onChange={(event) => setText(event.target.value)} /></div>
      <Dictate onText={(spoken) => setText((current) => addSpoken(current, spoken).slice(0, 5000))} />
      <MoodPicker value={mood} onChange={setMood} />
      <Button type="submit" disabled={save.isPending || !text.trim()}>{save.isPending ? "Saving…" : existing ? "Update reflection" : "Save reflection"}</Button>
    </form>
  );
}

function MilestoneNote({ milestone }: { milestone: Milestone }) {
  const [text, setText] = useState(milestone.reflection);
  const save = useAction(useServerFn(saveMilestoneNote), { success: "Milestone note saved" });
  return (
    <form className="mt-6 space-y-2 border-t border-border pt-5" onSubmit={(event) => { event.preventDefault(); save.mutate({ id: milestone.id, reflection: text }); }}>
      <Label htmlFor="milestone-note">A note for this milestone</Label>
      <div className="flex gap-2"><Input id="milestone-note" maxLength={1000} value={text} onChange={(event) => setText(event.target.value)} /><Button type="submit" variant="secondary" disabled={save.isPending || text === milestone.reflection}>Save</Button></div>
    </form>
  );
}
