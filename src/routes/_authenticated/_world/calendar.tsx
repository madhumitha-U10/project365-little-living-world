import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { addDays, eachDayOfInterval, endOfMonth, format, getDay, isAfter, isSameDay, startOfMonth } from "date-fns";
import { BookOpen, Camera, ChevronLeft, ChevronRight, Sprout, Sparkles } from "lucide-react";
import { PageHeader, WorldError, WorldPending } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { worldQueryOptions } from "@/lib/queries";
import { parseLocalDate, toDateKey } from "@/lib/journey";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/_world/calendar")({
  head: () => ({ meta: [{ title: "Year Calendar | Project 365" }, { name: "description", content: "See your year of memories, habits and learning in one calendar." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(worldQueryOptions()),
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: YearCalendarPage,
});

function YearCalendarPage() {
  const { data } = useSuspenseQuery(worldQueryOptions());
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [selected, setSelected] = useState(() => toDateKey(new Date()));
  const today = toDateKey(new Date());
  const journalDates = new Set(data.journal.map((entry) => entry.entry_date));
  const memoryDates = new Set(data.memories.map((memory) => memory.memory_date));
  const habitDates = new Set(data.habitLogs.map((log) => log.log_date));
  const skillDates = new Set(data.skillSessions.map((session) => session.session_date));
  const activeDates = new Set([...journalDates, ...memoryDates, ...habitDates, ...skillDates]);
  const yearDays = eachDayOfInterval({ start: new Date(year, 0, 1), end: new Date(year, 11, 31) });
  const elapsedDays = yearDays.filter((day) => !isAfter(day, parseLocalDate(today))).length;
  const activeCount = yearDays.filter((day) => activeDates.has(toDateKey(day))).length;
  const journalCount = yearDays.filter((day) => journalDates.has(toDateKey(day))).length;
  const selectedDate = parseLocalDate(selected);
  const future = selected > today;
  const dayJournal = data.journal.filter((entry) => entry.entry_date === selected);
  const dayMemories = data.memories.filter((memory) => memory.memory_date === selected);
  const dayHabits = data.habitLogs.filter((log) => log.log_date === selected);
  const daySkills = data.skillSessions.filter((session) => session.session_date === selected);
  const canGoNext = year < new Date().getFullYear() + 1;

  return (
    <div className="mx-auto max-w-6xl pb-12">
      <PageHeader title="My Year in Little Moments" line="A whole year, one day at a time. Every dot grows from something you actually save." />
      <section className="mb-7 rounded-[2rem] border border-[#eadfd4] bg-gradient-to-br from-[#fffaf1] via-[#fbf1f4] to-[#f1f3e9] p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="font-serif text-3xl text-[#765b63]">{year}</p><p className="mt-1 text-sm text-[#806e70]">Your year, gathered in one place.</p></div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="rounded-full bg-white/80" aria-label="Previous year" onClick={() => { setYear((v) => v - 1); setSelected(`${year - 1}-01-01`); }}><ChevronLeft /></Button>
            <Button variant="outline" size="icon" className="rounded-full bg-white/80" aria-label="Next year" disabled={!canGoNext} onClick={() => { setYear((v) => v + 1); setSelected(`${year + 1}-01-01`); }}><ChevronRight /></Button>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-4">
          <Summary value={String(activeCount)} label="days with activity" />
          <Summary value={String(journalCount)} label="journal days" />
          <Summary value={String(elapsedDays)} label="days of the year so far" />
        </div>
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="display-title text-2xl text-[#765b63]">The year at a glance</h2><p className="mt-1 text-sm text-muted-foreground">Choose any date to revisit what you did or saved.</p></div>
        <div className="flex flex-wrap gap-3 text-xs text-ink-soft">
          <Legend color="bg-[#9aaf8d]" label="Habit" /><Legend color="bg-[#a995c2]" label="Skill" /><Legend color="bg-[#d89aa7]" label="Journal" /><Legend color="bg-[#d8b66c]" label="Memory" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 12 }, (_, monthIndex) => {
          const first = startOfMonth(new Date(year, monthIndex, 1));
          const last = endOfMonth(first);
          const days = eachDayOfInterval({ start: first, end: last });
          const offset = (getDay(first) + 6) % 7;
          return (
            <section key={monthIndex} className="rounded-3xl border border-[#eee4da] bg-[#fffdfa] p-4 shadow-sm">
              <h3 className="mb-3 font-serif text-xl text-[#765b63]">{format(first, "MMMM")}</h3>
              <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide text-[#9a8990]">
                {["M", "T", "W", "T", "F", "S", "S"].map((label, index) => <span key={index}>{label}</span>)}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
                {days.map((day) => {
                  const key = toDateKey(day);
                  const isSelected = selected === key;
                  const isToday = today === key;
                  const isFuture = key > today;
                  const hasHabit = habitDates.has(key);
                  const hasSkill = skillDates.has(key);
                  const hasJournal = journalDates.has(key);
                  const hasMemory = memoryDates.has(key);
                  const hasAny = hasHabit || hasSkill || hasJournal || hasMemory;
                  return (
                    <button key={key} type="button" onClick={() => setSelected(key)} aria-pressed={isSelected} aria-label={format(day, "EEEE, MMMM d, yyyy") + (hasAny ? ", activity saved" : "")}
                      className={cn("relative flex aspect-square min-w-0 flex-col items-center justify-center rounded-xl text-xs transition-colors hover:bg-[#f4edf1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a995c2]", isSelected && "bg-[#806b85] text-white hover:bg-[#806b85]", isToday && !isSelected && "ring-2 ring-[#c59aa7]", isFuture && !isSelected && "text-[#c8bec0]", !isFuture && !isSelected && hasAny && "bg-[#faf3ed] text-[#6f5d62]")}>
                      <span>{format(day, "d")}</span>
                      <span className="mt-0.5 flex h-1.5 items-center gap-[2px]">
                        {hasHabit && <i className={cn("size-1 rounded-full bg-[#9aaf8d]", isSelected && "bg-white")} />}
                        {hasSkill && <i className={cn("size-1 rounded-full bg-[#a995c2]", isSelected && "bg-white")} />}
                        {hasJournal && <i className={cn("size-1 rounded-full bg-[#d89aa7]", isSelected && "bg-white")} />}
                        {hasMemory && <i className={cn("size-1 rounded-full bg-[#d8b66c]", isSelected && "bg-white")} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-7 rounded-[2rem] border border-[#eadfd4] bg-white/90 p-5 shadow-sm sm:p-7" aria-live="polite">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="eyebrow mb-1">A closer look</p><h2 className="display-title text-2xl text-[#765b63]">{format(selectedDate, "EEEE, d MMMM yyyy")}</h2></div>
          {selected !== today && <Button variant="ghost" size="sm" onClick={() => { setYear(new Date().getFullYear()); setSelected(today); }}>Today</Button>}
        </div>
        {future ? <p className="mt-5 text-sm text-muted-foreground">This day is still ahead. It will fill with your moments when it arrives.</p> : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Detail icon={BookOpen} title="Journal" empty="No journal page saved." items={dayJournal.map((entry) => entry.title || entry.content)} />
            <Detail icon={Camera} title="Memories" empty="No memory saved." items={dayMemories.map((memory) => memory.title)} />
            <Detail icon={Sprout} title="Habits" empty="No habit check-ins." items={dayHabits.map((log) => data.habits.find((habit) => habit.id === log.habit_id)?.name ?? "Completed habit")} />
            <Detail icon={Sparkles} title="Skills" empty="No learning sessions." items={daySkills.map((session) => `${data.skills.find((skill) => skill.id === session.skill_id)?.name ?? "Skill"} · ${session.minutes} min`)} />
          </div>
        )}
      </section>
    </div>
  );
}

function Summary({ value, label }: { value: string; label: string }) {
  return <div className="rounded-2xl border border-white/80 bg-white/70 px-3 py-3"><p className="font-serif text-2xl text-[#765b63] sm:text-3xl">{value}</p><p className="mt-1 text-[11px] leading-4 text-[#806e70] sm:text-xs">{label}</p></div>;
}

function Legend({ color, label }: { color: string; label: string }) {
  return <span className="flex items-center gap-1.5"><i className={cn("size-2 rounded-full", color)} />{label}</span>;
}

function Detail({ icon: Icon, title, empty, items }: { icon: typeof BookOpen; title: string; empty: string; items: string[] }) {
  return <div className="rounded-2xl border border-[#eee5dc] bg-[#fffdfa] p-4">
    <h3 className="flex items-center gap-2 font-medium text-[#765b63]"><Icon className="size-4" />{title}<span className="ml-auto text-xs text-muted-foreground">{items.length}</span></h3>
    {items.length ? <ul className="mt-3 space-y-2 text-sm text-ink-soft">{items.map((item, index) => <li key={index} className="line-clamp-2 rounded-lg bg-white px-3 py-2">{item}</li>)}</ul> : <p className="mt-3 text-sm text-muted-foreground">{empty}</p>}
  </div>;
}
