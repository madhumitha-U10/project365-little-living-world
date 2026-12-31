import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookHeart, Check, Images, Moon, Sprout, Sun, SunMoon } from "lucide-react";
import { useMemo } from "react";
import { WorldError, WorldPending } from "@/components/shared/bits";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Dollhouse } from "@/components/world/dollhouse";
import { IntentionForm, RoomPanel } from "@/components/world/room-panel";
import { useWorldMood, type Light } from "@/components/world/world-context";
import { useIsMobile } from "@/hooks/use-mobile";
import { getBestStreak, getCurrentRun } from "@/lib/growth";
import { getRawJourneyDay, JOURNEY_DAYS } from "@/lib/journey";
import { worldQueryOptions } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { asRoom, buildWorldState, ROOM_INFO, type RoomKey } from "@/lib/world";

export const Route = createFileRoute("/_authenticated/_world/home")({
  head: () => ({ meta: [{ title: "Your world | Project 365" }, { name: "description", content: "Your living dollhouse, today's intention and a gentle next step." }] }),
  validateSearch: (search: Record<string, unknown>): { room?: RoomKey } => {
    const room = asRoom(search["room"]);
    return room ? { room } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(worldQueryOptions()),
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: HomePage,
});

const LIGHTS: { key: Light; label: string; icon: typeof Sun }[] = [
  { key: "auto", label: "Follow the clock", icon: SunMoon },
  { key: "day", label: "Daytime", icon: Sun },
  { key: "night", label: "Night-time", icon: Moon },
];

function greeting(hour: number): string {
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function HomePage() {
  const { data: world } = useSuspenseQuery(worldQueryOptions());
  const { room } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { now, today, night, light, setLight, celebrating } = useWorldMood();
  const timeOfDay = light === "night" ? "night" : now.getHours() < 11 ? "morning" : now.getHours() < 16 ? "afternoon" : now.getHours() < 19 || light === "day" ? "evening" : "night";
  const stacked = useIsMobile();
  const state = useMemo(() => buildWorldState(world, today, now), [world, today, now]);

  const day = getRawJourneyDay(world.settings.journey_start_date, now);
  const activeDates = [
    ...world.journal.map((row) => row.entry_date), ...world.habitLogs.map((row) => row.log_date), ...world.skillSessions.map((row) => row.session_date),
  ];
  const run = getCurrentRun(activeDates, today);
  const habits = world.habits.filter((habit) => !habit.archived);
  const checked = world.habitLogs.filter((log) => log.log_date === today).length;
  const wrote = world.journal.some((entry) => entry.entry_date === today);
  const minutes = world.skillSessions.filter((row) => row.session_date === today).reduce((sum, row) => sum + row.minutes, 0);
  const reflected = world.reflections.some((row) => row.day_index === day);
  const done = [
    wrote && "Wrote a journal page",
    checked > 0 && `Tended ${checked} ${checked === 1 ? "habit" : "habits"}`,
    minutes > 0 && `Practised for ${minutes} min`,
    reflected && "Left a reflection",
  ].filter((line): line is string => Boolean(line));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-8">
      <section aria-label="Your little world" className="min-w-0">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div className="min-w-0"><h1 className="display-title text-3xl leading-tight break-words sm:text-4xl">{greeting(now.getHours())}, {world.profile.display_name}</h1></div>
          <div role="group" aria-label="Light in the world" className="flex shrink-0 rounded-full bg-muted p-1">
            {LIGHTS.map(({ key, label, icon: Icon }) => (
              <button key={key} type="button" aria-label={label} title={label} aria-pressed={light === key} onClick={() => setLight(key)} className={cn("grid size-9 place-items-center rounded-full transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden", light === key ? "bg-card shadow-sm" : "text-ink-soft hover:text-foreground")}><Icon className="size-4" /></button>
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-[1.75rem] border border-border shadow-lift max-sm:-mx-2">
          <Dollhouse world={state} night={night} timeOfDay={timeOfDay} stacked={stacked} celebrating={celebrating} onOpenRoom={(next) => void navigate({ search: { room: next }, resetScroll: false })} />
        </div>
      </section>

      <aside aria-label="Today" className="storybook-card soft-inset relative space-y-6 self-start rounded-[1.6rem] p-6 lg:mt-16">
        <span className="washi bg-rose" aria-hidden="true" />
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-sage-deep">
          <span aria-hidden="true">✿</span> Little notes from today <span aria-hidden="true">✧</span>
        </div>
        <div>
          <p className="text-sm text-ink-soft">{now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
          <p className="display-title mt-1 text-3xl">{day < 1 ? `${1 - day} ${day === 0 ? "day" : "days"} to go` : day > JOURNEY_DAYS ? "A full year" : `Day ${day}`}{day >= 1 && day <= JOURNEY_DAYS && <span className="font-sans text-base font-normal tracking-normal text-ink-soft"> of 365</span>}</p>
        </div>
        <IntentionForm key={today} world={world} />
        <div>
          <h2 className="font-semibold">So far today</h2>
          {done.length > 0 ? <ul className="mt-2 space-y-1.5">{done.map((line) => <li key={line} className="flex items-center gap-2 text-sm"><Check className="size-4 shrink-0 text-sage-deep" aria-hidden="true" />{line}</li>)}</ul> : <p className="mt-1.5 text-sm text-ink-soft">The day is still wide open.</p>}
          {activeDates.length > 0 && <p className="mt-3 text-sm text-ink-soft">{run > 1 ? `${run} days in a row. ` : ""}{new Set(activeDates).size} active {new Set(activeDates).size === 1 ? "day" : "days"} in all, best run {getBestStreak(activeDates)}.</p>}
        </div>
        <div>
          <h2 className="mb-2 font-semibold">A gentle next step</h2>
          {!wrote ? <NextStep to="/journal" search={{ write: true }} icon={BookHeart} label="Write a few lines" />
            : habits.length === 0 ? <NextStep to="/growth" icon={Sprout} label="Plant your first habit" />
            : checked < habits.length ? <button type="button" onClick={() => void navigate({ search: { room: "kitchen" }, resetScroll: false })} className={STEP}><Sprout className="size-5" aria-hidden="true" />Check in on a habit</button>
            : !reflected && day >= 1 && day <= JOURNEY_DAYS ? <NextStep to="/journey" icon={Moon} label="Reflect on today" />
            : <NextStep to="/memories" search={{ add: true }} icon={Images} label="Keep a moment from today" />}
        </div>
      </aside>

      <Dialog open={room !== undefined} onOpenChange={(open) => { if (!open) void navigate({ search: {}, resetScroll: false }); }}>
        {room && (
          <DialogContent className="max-h-[92dvh] max-w-3xl gap-0 overflow-y-auto rounded-3xl p-0" >
            <Dollhouse world={state} night={night} timeOfDay={timeOfDay} focus={room} celebrating={celebrating} />
            <div className="p-5 sm:p-8">
              <DialogHeader className="mb-6 text-left"><DialogTitle className="display-title text-3xl">{ROOM_INFO[room].name}</DialogTitle><DialogDescription className="text-base">{ROOM_INFO[room].line}</DialogDescription></DialogHeader>
              <RoomPanel key={room} room={room} world={world} />
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}

const STEP = "flex min-h-12 w-full items-center gap-3 rounded-xl bg-sage px-4 text-left font-medium transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden";

function NextStep({ icon: Icon, label, ...link }: { icon: typeof Sun; label: string } & ({ to: "/journal"; search: { write: true } } | { to: "/memories"; search: { add: true } } | { to: "/growth" | "/journey" })) {
  return <Link {...link} className={STEP}><Icon className="size-5" aria-hidden="true" />{label}</Link>;
}
