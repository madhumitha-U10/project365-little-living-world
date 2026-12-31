import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { format, addMonths, subMonths } from "date-fns";
import { Check, ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { PageHeader, WorldError, WorldPending } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import { insightsQueryOptions, type MonthlyGoal } from "@/lib/queries";
import { deleteMonthlyGoal, saveMonthlyGoal } from "@/lib/world.functions";

export const Route = createFileRoute("/_authenticated/_world/monthly-todo")({
  head: () => ({ meta: [{ title: "Monthly To-do | Project 365" }, { name: "description", content: "A gentle plan for the month, one task at a time." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(insightsQueryOptions()),
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: MonthlyTodoPage,
});

function MonthlyTodoPage() {
  const { data } = useSuspenseQuery(insightsQueryOptions());
  const [monthDate, setMonthDate] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const month = format(monthDate, "yyyy-MM");
  const monthGoals = data.monthlyGoals.filter((goal) => goal.month.slice(0, 7) === month);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [kind, setKind] = useState<"goal" | "mission">("goal");
  const save = useAction(useServerFn(saveMonthlyGoal), { success: "Added to your monthly list" });
  const remove = useAction(useServerFn(deleteMonthlyGoal), { success: "Task removed" });
  const doneCount = monthGoals.filter((goal) => goal.progress >= goal.target).length;
  const add = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;
    save.mutate({ month, kind, title: title.trim(), note, target: 1, progress: 0, unit: "done" });
    setTitle(""); setNote("");
  };
  const toggle = (goal: MonthlyGoal) => save.mutate({ id: goal.id, month, kind: goal.kind as "goal" | "mission", title: goal.title, note: goal.note, target: goal.target, progress: goal.progress >= goal.target ? 0 : goal.target, unit: goal.unit });
  return (
    <div className="mx-auto max-w-3xl pb-10">
      <PageHeader title="My Month in Bloom" line="A gentle little plan for the things that matter." />\n      <div className="mb-6 rounded-[2rem] border border-[#eadccf] bg-gradient-to-br from-[#fff8ed] via-[#f9edf2] to-[#edf3e8] px-6 py-5 shadow-sm"><p className="font-serif text-xl text-[#755b63]">A month full of small possibilities ✿</p><p className="mt-1 text-sm text-[#806e70]">Add your goals and tiny missions, then celebrate each one as it gets done.</p></div>
      <section className="rounded-[2rem] border border-[#eee2d7] bg-[#fffdf9] p-5 shadow-sm sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <Button size="icon" variant="ghost" aria-label="Previous month" onClick={() => setMonthDate((date) => subMonths(date, 1))}><ChevronLeft /></Button>
          <div className="text-center"><h2 className="display-title text-2xl">{format(monthDate, "MMMM yyyy")}</h2><p className="text-sm text-ink-soft">{doneCount} of {monthGoals.length} tasks completed</p></div>
          <Button size="icon" variant="ghost" aria-label="Next month" onClick={() => setMonthDate((date) => addMonths(date, 1))}><ChevronRight /></Button>
        </div>
        <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-[#a5b99a] transition-all" style={{ width: monthGoals.length ? `${doneCount / monthGoals.length * 100}%` : "0%" }} /></div>
        {monthGoals.length ? <ul className="mt-5 divide-y divide-border">
          {monthGoals.map((goal) => <li key={goal.id} className="flex items-center gap-3 py-4">
            <button type="button" aria-label={goal.progress >= goal.target ? `Mark ${goal.title} incomplete` : `Complete ${goal.title}`} aria-pressed={goal.progress >= goal.target} onClick={() => toggle(goal)} className={`grid size-7 shrink-0 place-items-center rounded-full border transition-colors ${goal.progress >= goal.target ? "border-[#9bad91] bg-[#e7efe2] text-[#63795b]" : "border-[#ddcfc5] hover:bg-[#f8f0e9]"}`}>{goal.progress >= goal.target && <Check className="size-4" />}</button>
            <div className="min-w-0 flex-1"><p className={`font-medium break-words ${goal.progress >= goal.target ? "text-ink-soft line-through" : ""}`}>{goal.title}</p>{goal.note && <p className="mt-0.5 text-sm text-ink-soft">{goal.note}</p>}</div>
            <span className="hidden rounded-full bg-muted px-2.5 py-1 text-xs text-ink-soft sm:inline">{goal.kind === "mission" ? "Mission" : "Goal"}</span>
            <Button size="icon" variant="ghost" aria-label={`Delete ${goal.title}`} disabled={remove.isPending} onClick={() => remove.mutate({ id: goal.id })}><Trash2 className="size-4" /></Button>
          </li>)}
        </ul> : <p className="mt-6 rounded-2xl border border-dashed border-[#dfd2c8] bg-[#fffaf4] p-6 text-center text-sm text-ink-soft">Your month is still open. Add a task below when you are ready.</p>}
        <form onSubmit={add} className="mt-6 space-y-3 border-t border-[#eee2d7] pt-5">
          <Label htmlFor="monthly-task" className="text-base">Add a task</Label>
          <Input id="monthly-task" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What would you like to finish this month?" maxLength={140} required />
          <Textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="A small note (optional)" maxLength={1000} rows={2} />
          <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex gap-2"><Button type="button" size="sm" variant={kind === "goal" ? "default" : "outline"} onClick={() => setKind("goal")}>Goal</Button><Button type="button" size="sm" variant={kind === "mission" ? "default" : "outline"} onClick={() => setKind("mission")}>Mission</Button></div><Button type="submit" disabled={save.isPending || !title.trim()}><Plus className="size-4" />Add task</Button></div>
        </form>
      </section>
    </div>
  );
}
