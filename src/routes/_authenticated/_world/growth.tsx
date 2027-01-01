import { EvidenceGallery, SkillProof } from "@/components/world/skill-extras";
import { GrowthCharts } from "@/components/world/growth-charts";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { Archive, ArchiveRestore, Ellipsis, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Choice, ColorPicker, ConfirmDelete, Empty, Field, PageHeader, TINT, WorldError, WorldPending } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { HabitWeek } from "@/components/world/habit-week";
import { WeekdayPicker, WeekdaySummary } from "@/components/world/weekday-picker";
import { useWorldMood } from "@/components/world/world-context";
import { useAction } from "@/hooks/use-action";
import { getHabitWeekStats, getScheduledStreak, getWeekDateKeys } from "@/lib/growth";
import { formatMinutes } from "@/lib/insights";
import { parseLocalDate } from "@/lib/journey";
import { growthQueryOptions, type Habit, type HabitLog, type Skill, type SkillSession } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { SKILL_TRACKS } from "@/lib/skill-tracks";
import { asCategory, asColor, CATEGORIES, categoryLabel } from "@/lib/world";
import { deleteHabit, deleteSkill, deleteSkillSession, logSkillSession, saveHabit, saveSkill } from "@/lib/world.functions";

export const Route = createFileRoute("/_authenticated/_world/growth")({
  head: () => ({ meta: [{ title: "Growth | Project 365" }, { name: "description", content: "Tend your habits and skills at your own pace." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(growthQueryOptions()),
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: GrowthPage,
});

type Open =
  | { kind: "combined" }
  | { kind: "habit"; item: Habit | null }
  | { kind: "skill"; item: Skill | null; track?: string | undefined; parentId?: string | undefined }
  | { kind: "session"; item: Skill }
  | { kind: "proof"; item: Skill }
  | null;

function GrowthPage() {
  const { data } = useSuspenseQuery(growthQueryOptions());
  const worldMood = useWorldMood();
  const [open, setOpen] = useState<Open>(null);
  const close = () => setOpen(null);
  const habits = data.habits.filter((habit) => !habit.archived);
  const skills = data.skills.filter((skill) => !skill.archived);
  const resting = [...data.habits.filter((habit) => habit.archived), ...data.skills.filter((skill) => skill.archived)];
  return (
    <div className="mx-auto max-w-6xl pb-10">
      <PageHeader title="My Growth Garden" line="Add your habits and skills once. They stay active all month, with your chosen weekdays repeating every week." />
      <div className="relative mb-7 overflow-hidden rounded-[2rem] border border-[#eadccf] bg-gradient-to-br from-[#fff8ed] via-[#f9edf2] to-[#edf3e8] px-6 py-7 shadow-sm sm:px-8"><span aria-hidden="true" className="pointer-events-none absolute -right-3 -top-8 rotate-12 text-7xl opacity-20">✿</span><p className="font-serif text-2xl text-[#755b63]">Little steps make lovely things grow.</p><p className="mt-2 max-w-xl text-sm leading-6 text-[#806e70]">Add a habit or skill once and keep it for the whole month. Your selected weekdays repeat every week; rest days never count as missed. Update your plan whenever a new month begins.</p><div className="mt-5 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-white/80 px-3 py-1.5 text-[#765b63]">✿ Gentle consistency</span><span className="rounded-full bg-white/80 px-3 py-1.5 text-[#695d7c]">✧ Real progress only</span><span className="rounded-full bg-white/80 px-3 py-1.5 text-[#617456]">♡ Your own pace</span></div></div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-ink-soft">{habits.length} active habits · {skills.length} growing skills</p><Button className="rounded-full bg-[#806b85] px-6 shadow-md hover:bg-[#6e5b73]" onClick={() => setOpen({ kind: "combined" })}><Plus className="mr-1" />Add to my garden</Button></div>
      <GrowthCharts habits={habits} habitLogs={data.habitLogs} skills={skills} skillSessions={data.skillSessions} today={worldMood.today} />
      <section aria-labelledby="habits" className="rounded-[2rem] border border-[#eee2d7] bg-gradient-to-br from-[#fffdf9] to-[#fff8f0] p-5 shadow-sm sm:p-7">
        <div className="mb-4 flex items-center justify-between gap-3"><div><p className="eyebrow mb-1">Your rhythm, your rules</p><h2 id="habits" className="display-title text-3xl text-[#765b63]">My Habit Garden</h2><p className="mt-1 text-sm text-muted-foreground">Your chosen weekdays repeat every week. Only those days count toward completion and streaks.</p></div></div>
        {habits.length === 0 ? <Empty activity="gardening" title="Plant something small" line="A glass of water, a short walk, a page before bed. Each check-in blooms in your garden." /> : <ul className="divide-y divide-[#eee5dc] rounded-3xl border border-[#f0e8df] bg-white/85 px-5 shadow-sm sm:px-7">{habits.map((habit) => <HabitRow key={habit.id} habit={habit} logs={data.habitLogs} onEdit={() => setOpen({ kind: "habit", item: habit })} />)}</ul>}
      </section>
      <section aria-labelledby="skills" className="mt-8 rounded-[2rem] border border-[#e5e1ed] bg-gradient-to-br from-[#fffdfb] via-[#faf6ff] to-[#f2edf8] p-5 shadow-sm sm:p-7">
        <div className="mb-4 flex items-center justify-between gap-3"><div><p className="eyebrow mb-1">Curiosity becomes capability</p><h2 id="skills" className="display-title text-3xl text-[#695d7c]">My Skill Studio</h2><p className="mt-1 text-sm text-muted-foreground">Your skill stays active all month. Follow your chosen learning days, log real sessions and save evidence.</p></div></div>
        <div className="mb-5 rounded-2xl border border-[#e8dfec] bg-white/80 p-4">
          <p className="mb-3 text-sm font-medium">Explore a skill shelf — choose only what interests you.</p>
          <div className="flex flex-wrap gap-2">{SKILL_TRACKS.map((track) => <Button key={track.key} type="button" size="sm" variant="outline" onClick={() => setOpen({ kind: "skill", item: null, track: track.key })}>{track.name}</Button>)}</div>
        </div>
        {skills.length === 0 ? <Empty activity="reading" title="What are you curious about?" line="Name something you'd like to get better at. Every session adds a book to the study." /> : <ul className="grid gap-5 md:grid-cols-2">{skills.map((skill) => <SkillCard key={skill.id} skill={skill} sessions={data.skillSessions.filter((session) => session.skill_id === skill.id)} onEdit={() => setOpen({ kind: "skill", item: skill })} onAddSubskill={() => setOpen({ kind: "skill", item: null, track: skill.track ?? undefined, parentId: skill.id })} onLog={() => setOpen({ kind: "session", item: skill })} onProof={() => setOpen({ kind: "proof", item: skill })} />)}</ul>}
      </section>
      <EvidenceGallery skills={data.skills} />
      {resting.length > 0 && (
        <details className="mt-12"><summary className="min-h-10 cursor-pointer text-ink-soft">Resting for now ({resting.length})</summary><ul className="mt-2 divide-y divide-border">{resting.map((item) => <RestingRow key={item.id} item={item} />)}</ul></details>
      )}
      <Dialog open={open !== null} onOpenChange={(next) => { if (!next) close(); }}>
        {open?.kind === "combined" && <CombinedForm onDone={close} />}
        {open?.kind === "habit" && <HabitForm habit={open.item} onDone={close} />}
        {open?.kind === "skill" && <SkillForm skill={open.item} trackKey={open.track} parentId={open.parentId} onDone={close} />}
        {open?.kind === "proof" && <SkillProof skill={open.item} />}
        {open?.kind === "session" && <SessionForm skill={open.item} onDone={close} />}
      </Dialog>
    </div>
  );
}

const habitValues = (habit: Habit) => ({ id: habit.id, name: habit.name, category: asCategory(habit.category), scheduledDays: habit.scheduled_days, color: asColor(habit.color) });
const skillValues = (skill: Skill) => ({ id: skill.id, name: skill.name, category: asCategory(skill.category), weeklyGoalMinutes: skill.weekly_goal_minutes, scheduledDays: skill.scheduled_days, track: skill.track, parentId: skill.parent_id });

function RowMenu({ name, onEdit, onArchive, onDelete }: { name: string; onEdit: () => void; onArchive: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Options for ${name}`}><Ellipsis /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onEdit}><Pencil />Edit</DropdownMenuItem>
        <DropdownMenuItem onSelect={onArchive}><Archive />Let it rest</DropdownMenuItem>
        <DropdownMenuItem onSelect={onDelete}><Trash2 />Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function HabitRow({ habit, logs, onEdit }: { habit: Habit; logs: HabitLog[]; onEdit: () => void }) {
  const { now, today } = useWorldMood();
  const [confirm, setConfirm] = useState(false);
  const save = useAction(useServerFn(saveHabit), { success: `${habit.name} is resting` });
  const remove = useAction(useServerFn(deleteHabit), { success: "Habit removed" });
  const dates = logs
    .filter((log) => log.habit_id === habit.id && habit.scheduled_days.includes(((parseLocalDate(log.log_date).getDay() + 6) % 7) + 1))
    .map((log) => log.log_date);
  const stats = getHabitWeekStats(habit.scheduled_days, dates, today, now);
  const run = getScheduledStreak(habit.scheduled_days, dates, today);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-4 py-5 md:grid-cols-[minmax(0,1fr)_19rem_auto]">
      <div className="min-w-0">
        <h3 className="flex items-center gap-2.5 text-lg font-semibold"><span className={cn("size-4 shrink-0 rounded-full", TINT[habit.color])} aria-hidden="true" /><span className="min-w-0 break-words">{habit.name}</span></h3>
        <p className="mt-1 text-sm text-ink-soft">{categoryLabel(habit.category)} · {stats.done} of {stats.expected} due check-ins this week{run > 0 ? ` · ${run} scheduled-day streak` : ""}</p><div className="mt-2"><WeekdaySummary days={habit.scheduled_days} /></div>
      </div>
      <div className="max-md:col-span-2 max-md:row-start-2"><HabitWeek habit={habit} logs={logs} /></div>
      <RowMenu name={habit.name} onEdit={onEdit} onArchive={() => save.mutate({ ...habitValues(habit), archived: true })} onDelete={() => setConfirm(true)} />
      <ConfirmDelete open={confirm} onOpenChange={setConfirm} title={`Delete ${habit.name}?`} line="Its check-ins go too. If you only want a break, let it rest instead. Your stars stay either way." onConfirm={() => remove.mutate({ id: habit.id })} />
    </li>
  );
}

function SkillCard({ skill, sessions, onEdit, onAddSubskill, onLog, onProof }: { skill: Skill; sessions: SkillSession[]; onEdit: () => void; onAddSubskill: () => void; onLog: () => void; onProof: () => void }) {
  const { now } = useWorldMood();
  const [confirm, setConfirm] = useState(false);
  const save = useAction(useServerFn(saveSkill), { success: `${skill.name} is resting` });
  const remove = useAction(useServerFn(deleteSkill), { success: "Skill removed" });
  const undo = useAction(useServerFn(deleteSkillSession), { success: "Session removed" });
  const week = new Set(getWeekDateKeys(now));
  const minutes = sessions.filter((row) => week.has(row.session_date)).reduce((sum, row) => sum + row.minutes, 0);
  const total = sessions.reduce((sum, row) => sum + row.minutes, 0);
  return (
    <li className="rounded-3xl border border-[#eee5f0] bg-white/90 p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="text-lg font-semibold break-words">{skill.name}</h3><p className="text-sm text-ink-soft">{categoryLabel(skill.category)}{total > 0 && `. ${formatMinutes(total)} in all`}</p></div><RowMenu name={skill.name} onEdit={onEdit} onArchive={() => save.mutate({ ...skillValues(skill), archived: true })} onDelete={() => setConfirm(true)} /></div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={`${skill.name} this week`} aria-valuemin={0} aria-valuemax={skill.weekly_goal_minutes} aria-valuenow={Math.min(minutes, skill.weekly_goal_minutes)}><div className="h-full rounded-full bg-lavender-deep transition-[width] duration-500" style={{ width: `${Math.min(100, (minutes / skill.weekly_goal_minutes) * 100)}%` }} /></div>
      <div className="mt-3"><WeekdaySummary days={skill.scheduled_days} /></div><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-sm">{formatMinutes(minutes)} of {formatMinutes(skill.weekly_goal_minutes)} this week</p><div className="flex flex-wrap gap-2"><Button size="sm" variant="ghost" onClick={onProof}>Milestones</Button><Button size="sm" variant="ghost" onClick={onAddSubskill}>Add subskill</Button><Button size="sm" variant="secondary" onClick={onLog} aria-label={`Log time for ${skill.name}`}><Plus />Log time</Button></div></div>
      {sessions.length > 0 && <ul className="mt-4 border-t border-border pt-2 text-sm">{sessions.slice(0, 3).map((session) => <li key={session.id} className="flex items-center justify-between gap-2"><span className="min-w-0 truncate text-ink-soft">{format(parseLocalDate(session.session_date), "MMM d")}, {formatMinutes(session.minutes)}{session.note && `: ${session.note}`}</span><Button variant="ghost" size="icon" aria-label={`Remove ${session.minutes} minute session`} disabled={undo.isPending} onClick={() => undo.mutate({ id: session.id })}><X /></Button></li>)}</ul>}
      <ConfirmDelete open={confirm} onOpenChange={setConfirm} title={`Delete ${skill.name}?`} line="Its sessions go too. If you only want a break, let it rest instead. Your stars stay either way." onConfirm={() => remove.mutate({ id: skill.id })} />
    </li>
  );
}

function RestingRow({ item }: { item: Habit | Skill }) {
  const habit = useAction(useServerFn(saveHabit), { success: `Welcome back, ${item.name}` });
  const skill = useAction(useServerFn(saveSkill), { success: `Welcome back, ${item.name}` });
  return <li className="flex items-center justify-between gap-3 py-2"><span className="min-w-0 truncate">{item.name}</span><Button variant="ghost" size="sm" onClick={() => ("weekly_goal" in item ? habit.mutate({ ...habitValues(item), archived: false }) : skill.mutate({ ...skillValues(item), archived: false }))}><ArchiveRestore />Bring back</Button></li>;
}

function FormFrame({ title, line, busy, onDone, onSubmit, children }: { title: string; line: string; busy: boolean; onDone: () => void; onSubmit: () => void; children: React.ReactNode }) {
  return (
    <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-3xl">
      <DialogHeader className="text-left"><DialogTitle className="display-title text-3xl">{title}</DialogTitle><DialogDescription>{line}</DialogDescription></DialogHeader>
      <form className="space-y-5" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>{children}<div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onDone}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</Button></div></form>
    </DialogContent>
  );
}

function CombinedForm({ onDone }: { onDone: () => void }) {
  const [habitName, setHabitName] = useState("");
  const [skillName, setSkillName] = useState("");
  const [habitCategory, setHabitCategory] = useState(() => asCategory("wellbeing"));
  const [skillCategory, setSkillCategory] = useState(() => asCategory("learning"));
  const [habitDays, setHabitDays] = useState<number[]>([1, 3, 5]);
  const [skillDays, setSkillDays] = useState<number[]>([1, 3, 5]);
  const [skillMinutesPerDay, setSkillMinutesPerDay] = useState("40");
  const habitSave = useAction(useServerFn(saveHabit), { success: "Habit planted" });
  const skillSave = useAction(useServerFn(saveSkill), { success: "Skill added to your shelf" });
  const busy = habitSave.isPending || skillSave.isPending;
  return (
    <FormFrame title="Add to my garden" line="Add either or both once. They stay in your garden throughout the month until you archive or change them." busy={busy} onDone={onDone} onSubmit={() => {
      if (habitName.trim()) habitSave.mutate({ name: habitName.trim(), category: habitCategory, scheduledDays: habitDays, color: "sage" });
      if (skillName.trim()) skillSave.mutate({ name: skillName.trim(), category: skillCategory, scheduledDays: skillDays, weeklyGoalMinutes: skillDays.length * Number(skillMinutesPerDay), track: null, parentId: null });
      onDone();
    }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-3xl border border-[#e8e3d5] bg-[#f8f7ed] p-4">
          <p className="mb-1 font-serif text-xl text-[#6d765b]">A little ritual</p>
          <p className="mb-3 text-xs text-[#7d806e]">Optional · stays active all month</p>
          <Field label="Habit name">{(id) => <Input id={id} maxLength={80} placeholder="e.g. Morning stretch" value={habitName} onChange={(event) => setHabitName(event.target.value)} />}</Field>
          <div className="mt-3"><Field label="Category">{(id) => <Choice id={id} value={habitCategory} onChange={setHabitCategory} options={CATEGORIES} />}</Field></div>
          <div className="mt-3"><WeekdayPicker label="Habit days" value={habitDays} onChange={setHabitDays} /></div>
        </section>
        <section className="rounded-3xl border border-[#e6deeb] bg-[#f7f2fa] p-4">
          <p className="mb-1 font-serif text-xl text-[#766181]">A growing skill</p>
          <p className="mb-3 text-xs text-[#81758a]">Optional · stays active all month</p>
          <Field label="Skill name">{(id) => <Input id={id} maxLength={80} placeholder="e.g. Linux" value={skillName} onChange={(event) => setSkillName(event.target.value)} />}</Field>
          <div className="mt-3"><Field label="Category">{(id) => <Choice id={id} value={skillCategory} onChange={setSkillCategory} options={CATEGORIES} />}</Field></div>
          <div className="mt-3"><WeekdayPicker label="Skill days" value={skillDays} onChange={setSkillDays} /></div><div className="mt-3"><Field label="Minutes each selected day">{(id) => <Input id={id} type="number" min={5} max={960} value={skillMinutesPerDay} onChange={(event) => setSkillMinutesPerDay(event.target.value)} />}</Field></div><p className="mt-2 text-xs text-[#81758a]">Weekly plan: {skillDays.length * Number(skillMinutesPerDay)} minutes</p>
        </section>
      </div>
      <p className="text-xs text-ink-soft">Your entries stay active month-long; selected weekdays repeat each week. Fill in either one or both.</p>
    </FormFrame>
  );
}

function HabitForm({ habit, onDone }: { habit: Habit | null; onDone: () => void }) {
  const [name, setName] = useState(habit?.name ?? "");
  const [category, setCategory] = useState(() => asCategory(habit?.category ?? "wellbeing"));
  const [scheduledDays, setScheduledDays] = useState<number[]>(habit?.scheduled_days ?? [1, 3, 5]);
  const [color, setColor] = useState(() => asColor(habit?.color ?? "sage"));
  const save = useAction(useServerFn(saveHabit), { success: habit ? "Habit updated" : "Planted", onDone });
  return (
    <FormFrame title={habit ? "Edit habit" : "A new habit"} line="Keep it small enough for a tired day." busy={save.isPending} onDone={onDone} onSubmit={() => save.mutate({ ...(habit ? { id: habit.id } : {}), name, category, scheduledDays, color })}>
      <Field label="Name">{(id) => <Input id={id} required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Kind">{(id) => <Choice id={id} value={category} onChange={setCategory} options={CATEGORIES} />}</Field>
        <div><WeekdayPicker label="Choose habit days" value={scheduledDays} onChange={setScheduledDays} /></div>
      </div>
      <ColorPicker legend="Colour" value={color} onChange={setColor} />
    </FormFrame>
  );
}

function SkillForm({ skill, trackKey, parentId, onDone }: { skill: Skill | null; trackKey?: string | undefined; parentId?: string | undefined; onDone: () => void }) {
  const selectedTrack = SKILL_TRACKS.find((track) => track.key === (skill?.track ?? trackKey));
  const [name, setName] = useState(skill?.name ?? (parentId ? selectedTrack?.subskills[0] : selectedTrack?.name) ?? "");
  const [category, setCategory] = useState(() => asCategory(skill?.category ?? (selectedTrack?.category ?? "learning")));
  const [scheduledDays, setScheduledDays] = useState<number[]>(skill?.scheduled_days ?? [1, 3, 5]);
  const [hours, setHours] = useState(String(Math.floor((skill?.weekly_goal_minutes ?? 120) / 3 / 60)));
  const [minutes, setMinutes] = useState(String(Math.round((skill?.weekly_goal_minutes ?? 120) / 3) % 60));
  const weeklyMinutes = scheduledDays.length * (Number(hours) * 60 + Number(minutes));
  const save = useAction(useServerFn(saveSkill), { success: skill ? "Skill updated" : "A space is ready on the shelf", onDone });
  return (
    <FormFrame title={skill ? "Edit skill" : "A new skill"} line="Choose your weekdays and set a little practice time for each one." busy={save.isPending} onDone={onDone} onSubmit={() => save.mutate({ ...(skill ? { id: skill.id } : {}), name, category, weeklyGoalMinutes: Math.max(15, weeklyMinutes), scheduledDays, track: skill?.track ?? trackKey ?? null, parentId: skill?.parent_id ?? parentId ?? null })}>
      {parentId && selectedTrack && <div><p className="mb-2 text-sm font-medium">Suggested subskills</p><div className="flex flex-wrap gap-2">{selectedTrack.subskills.map((item) => <Button key={item} type="button" size="sm" variant={name === item ? "default" : "outline"} onClick={() => setName(item)}>{item}</Button>)}</div></div>}
      <Field label={parentId ? "Subskill name" : "Name"}>{(id) => <Input id={id} required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />}</Field>
      <Field label="Kind">{(id) => <Choice id={id} value={category} onChange={setCategory} options={CATEGORIES} />}</Field>
      <WeekdayPicker label="Choose skill days" value={scheduledDays} onChange={setScheduledDays} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Hours per selected day">{(id) => <Input id={id} type="number" min={0} max={16} value={hours} onChange={(event) => setHours(event.target.value)} />}</Field>
        <Field label="Minutes per selected day">{(id) => <Input id={id} type="number" min={0} max={59} value={minutes} onChange={(event) => setMinutes(event.target.value)} />}</Field>
      </div>
      <p className="text-sm text-ink-soft">Weekly plan: {Math.floor(weeklyMinutes / 60)} hr {weeklyMinutes % 60} min</p>
    </FormFrame>
  );
}

function SessionForm({ skill, onDone }: { skill: Skill; onDone: () => void }) {
  const { today } = useWorldMood();
  const [minutes, setMinutes] = useState("20");
  const [date, setDate] = useState(today);
  const [note, setNote] = useState("");
  const save = useAction(useServerFn(logSkillSession), { success: "A new book for the study", onDone });
  return (
    <FormFrame title={skill.name} line="How long did you spend with it?" busy={save.isPending} onDone={onDone} onSubmit={() => save.mutate({ skillId: skill.id, sessionDate: date, minutes: Number(minutes), note })}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Minutes">{(id) => <Input id={id} type="number" inputMode="numeric" required min={1} max={600} value={minutes} onChange={(event) => setMinutes(event.target.value)} />}</Field>
        <Field label="Date">{(id) => <Input id={id} type="date" required max={today} value={date} onChange={(event) => setDate(event.target.value)} />}</Field>
      </div>
      <Field label="Note (optional)">{(id) => <Input id={id} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />}</Field>
    </FormFrame>
  );
}
