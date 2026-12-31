import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Choice, Field, WorldPhoto } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useAction } from "@/hooks/use-action";
import { getWeekCount } from "@/lib/growth";
import type { getWorldData } from "@/lib/queries";
import { cn } from "@/lib/utils";
import type { RoomKey } from "@/lib/world";
import { logSkillSession, placeDecor, updateIntention } from "@/lib/world.functions";
import { useHabitToggle } from "./habit-week";
import { useWorldMood } from "./world-context";

type World = Awaited<ReturnType<typeof getWorldData>>;

export function RoomPanel({ room, world }: { room: RoomKey; world: World }) {
  return (
    <div className="grid gap-8 sm:grid-cols-[1.25fr_1fr]">
      <div>
        {room === "bedroom" && <Bedroom world={world} />}
        {room === "study" && <Study world={world} />}
        {room === "kitchen" && <Kitchen world={world} />}
        {room === "garden" && <Garden world={world} />}
        {room === "memory" && <MemoryCorner world={world} />}
      </div>
      <Decor room={room} world={world} />
    </div>
  );
}

export function IntentionForm({ world, label = "Today I'd like to…" }: { world: World; label?: string }) {
  const { today } = useWorldMood();
  const current = world.settings.intention_date === today ? world.settings.daily_intention : "";
  const [text, setText] = useState(current);
  const save = useAction(useServerFn(updateIntention), { success: "Your intention is on the bedside table" });
  return (
    <form onSubmit={(event) => { event.preventDefault(); save.mutate({ intention: text, today }); }}>
      <Field label={label}>{(id) => (
        <div className="flex gap-2">
          <Input id={id} maxLength={180} value={text} placeholder="something small is perfect" onChange={(event) => setText(event.target.value)} />
          <Button type="submit" variant="secondary" disabled={save.isPending || text.trim() === current}>Set</Button>
        </div>
      )}</Field>
    </form>
  );
}

function Bedroom({ world }: { world: World }) {
  return (
    <div className="space-y-5">
      <IntentionForm world={world} />
      <p className="text-ink-soft">{world.reflections.length === 0 ? "Each evening reflection sews a patch onto the quilt." : `${world.reflections.length} ${world.reflections.length === 1 ? "reflection" : "reflections"} so far, each one a patch on the quilt.`}</p>
      <Button asChild><Link to="/journey">Reflect on today</Link></Button>
    </div>
  );
}

function Study({ world }: { world: World }) {
  const { today } = useWorldMood();
  const skills = world.skills.filter((skill) => !skill.archived);
  const [skillId, setSkillId] = useState(skills[0]?.id ?? "");
  const [minutes, setMinutes] = useState("20");
  const log = useAction(useServerFn(logSkillSession), { success: "A new book for the study" });
  if (skills.length === 0) {
    return (
      <div className="space-y-5">
        <p className="text-ink-soft">Add a skill you'd like to grow, then log time here. A page in your journal also becomes a book.</p>
        <div className="flex flex-wrap gap-2"><Button asChild><Link to="/growth">Add a skill</Link></Button><Button asChild variant="outline"><Link to="/journal" search={{ write: true }}>Write a page</Link></Button></div>
      </div>
    );
  }
  return (
    <form className="space-y-4" onSubmit={(event: FormEvent) => { event.preventDefault(); log.mutate({ skillId, sessionDate: today, minutes: Number(minutes) }); }}>
      <Field label="What did you practise?">{(id) => <Choice id={id} value={skillId} onChange={setSkillId} options={skills.map((skill) => ({ key: skill.id, label: skill.name }))} />}</Field>
      <Field label="Minutes">{(id) => <Input id={id} type="number" inputMode="numeric" min={1} max={600} required value={minutes} onChange={(event) => setMinutes(event.target.value)} />}</Field>
      <div className="flex flex-wrap gap-2"><Button type="submit" disabled={log.isPending}>Log session</Button><Button asChild variant="outline"><Link to="/journal" search={{ write: true }}>Write a page</Link></Button></div>
    </form>
  );
}

function Kitchen({ world }: { world: World }) {
  const { today } = useWorldMood();
  const { toggle, pending } = useHabitToggle();
  const habits = world.habits.filter((habit) => !habit.archived);
  if (habits.length === 0) return <div className="space-y-5"><p className="text-ink-soft">Add a small daily ritual. Each check-in sets another cup on the table.</p><Button asChild><Link to="/growth">Add a habit</Link></Button></div>;
  return (
    <div>
      <h3 className="mb-3 font-semibold">Today's rituals</h3>
      <ul className="space-y-2">
        {habits.map((habit) => {
          const done = world.habitLogs.some((log) => log.habit_id === habit.id && log.log_date === today);
          return (
            <li key={habit.id}>
              <button type="button" aria-pressed={done} disabled={pending} onClick={() => toggle(habit.id, today, done)} className={cn("flex min-h-12 w-full items-center gap-3 rounded-xl border px-3 text-left transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden", done ? "border-transparent bg-sage" : "border-border bg-card hover:bg-muted")}>
                <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2", done ? "border-sage-deep bg-sage-deep text-primary-foreground" : "border-input")}>{done && <Check className="size-3.5" aria-hidden="true" />}</span>
                <span className="min-w-0 break-words">{habit.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Garden({ world }: { world: World }) {
  const { now } = useWorldMood();
  const habits = world.habits.filter((habit) => !habit.archived);
  return (
    <div className="space-y-4">
      <p><span className="display-title text-3xl">{world.habitLogs.length}</span> {world.habitLogs.length === 1 ? "bloom" : "blooms"} from your check-ins</p>
      {habits.length > 0 && (
        <ul className="space-y-3">
          {habits.map((habit) => {
            const count = getWeekCount(world.habitLogs.filter((log) => log.habit_id === habit.id).map((log) => log.log_date), now);
            return <li key={habit.id}><div className="flex justify-between gap-3 text-sm"><span className="min-w-0 truncate">{habit.name}</span><span className="shrink-0 text-ink-soft">{count} of {habit.weekly_goal} this week</span></div><div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-sage-deep transition-[width]" style={{ width: `${Math.min(100, (count / habit.weekly_goal) * 100)}%` }} /></div></li>;
          })}
        </ul>
      )}
      <Button asChild><Link to="/growth">Tend your habits</Link></Button>
    </div>
  );
}

function MemoryCorner({ world }: { world: World }) {
  return (
    <div className="space-y-5">
      {world.memories.length === 0 ? <p className="text-ink-soft">The wall is ready for its first frame.</p> : (
        <ul className="grid grid-cols-3 gap-3">
          {world.memories.slice(0, 3).map((memory) => (
            <li key={memory.id} className="min-w-0 bg-card p-1.5 pb-2 shadow-lift">
              {memory.photo_path ? <WorldPhoto path={memory.photo_path} alt="" className="aspect-square w-full" /> : <div className="grid aspect-square place-items-center overflow-hidden bg-butter p-2 text-center text-xs">{memory.note.slice(0, 50) || "A kept moment"}</div>}
              <p className="mt-1.5 truncate text-xs font-medium">{memory.title}</p>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2"><Button asChild><Link to="/memories" search={{ add: true }}>Keep a memory</Link></Button><Button asChild variant="outline"><Link to="/memories">See the whole wall</Link></Button></div>
    </div>
  );
}

function Decor({ room, world }: { room: RoomKey; world: World }) {
  const place = useAction(useServerFn(placeDecor));
  const unlocked = new Set(world.unlocks.map((unlock) => unlock.reward_key));
  const items = world.rewards.filter((reward) => reward.room === room).sort((a, b) => a.required_stars - b.required_stars);
  const next = items.find((reward) => !unlocked.has(reward.key));
  return (
    <div className="border-t border-border pt-6 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
      <h3 className="mb-2 font-semibold">In this room</h3>
      <ul>
        {items.filter((reward) => unlocked.has(reward.key)).map((reward) => {
          const active = world.decor.some((row) => row.reward_key === reward.key && row.is_active);
          return <li key={reward.key} className="flex min-h-11 items-center justify-between gap-3 text-sm"><label htmlFor={`decor-${reward.key}`}>{reward.name}</label><Switch id={`decor-${reward.key}`} checked={active} disabled={place.isPending} onCheckedChange={(checked) => place.mutate({ rewardKey: reward.key, room, active: checked })} /></li>;
        })}
      </ul>
      {next && <p className="mt-2 text-sm text-ink-soft">Next gift: {next.name}, at {next.required_stars} stars</p>}
    </div>
  );
}
