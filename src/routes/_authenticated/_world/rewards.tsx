import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { useState } from "react";
import { PageHeader, WorldError, WorldPending } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Doll } from "@/components/world/doll";
import { RewardPicture } from "@/components/world/dollhouse";
import { useAction } from "@/hooks/use-action";
import { getRewardStory, worldQueryOptions, type Reward } from "@/lib/queries";
import { planNextSteps, SOURCE_WORDS, STAR_VALUES, type StarSource } from "@/lib/rewards";
import { useWorldMood } from "@/components/world/world-context";
import { cn } from "@/lib/utils";
import { asColor, ROOM_INFO, ROOMS } from "@/lib/world";
import { placeDecor } from "@/lib/world.functions";

export const Route = createFileRoute("/_authenticated/_world/rewards")({
  head: () => ({ meta: [{ title: "Rewards | Project 365" }, { name: "description", content: "Everything your stars have brought to your world, and what comes next." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(worldQueryOptions()),
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: RewardsPage,
});

const STEP_REWARD: Record<StarSource, string> = { journal: "bookshelf", skill: "reading-lamp", reflection: "star-mobile", habit: "garden-patch", memory: "memory-frame" };

const GROUPS = [
  ...ROOMS.map((key) => ({ key, name: ROOM_INFO[key].name })),
  { key: "character" as const, name: "For your doll" },
];

function RewardsPage() {
  const { data } = useSuspenseQuery(worldQueryOptions());
  const { today } = useWorldMood();
  const [selected, setSelected] = useState<Reward | null>(null);
  const profile = data.profile;
  const place = useAction(useServerFn(placeDecor));
  const unlocked = new Set(data.unlocks.map((unlock) => unlock.reward_key));
  const placed = new Set(data.decor.filter((row) => row.is_active).map((row) => row.reward_key));
  const next = data.rewards.filter((reward) => !unlocked.has(reward.key)).sort((a, b) => a.required_stars - b.required_stars)[0];
  const finishedToday = new Set<StarSource>([
    ...(data.journal.some((row) => row.entry_date === today) ? ["journal" as const] : []),
    ...(data.skillSessions.some((row) => row.session_date === today) ? ["skill" as const] : []),
    ...(data.habitLogs.some((row) => row.log_date === today) ? ["habit" as const] : []),
    ...(data.memories.some((row) => row.memory_date === today) ? ["memory" as const] : []),
    ...(data.reflections.some((row) => row.completed_at.slice(0, 10) === today) ? ["reflection" as const] : []),
  ]);
  const plan = selected ? planNextSteps({ reward: selected, rewards: data.rewards, unlocked, stars: profile.stars, finishedToday }) : null;
  const selectedUnlock = selected ? data.unlocks.find((item) => item.reward_key === selected.key) : null;
  const story = useQuery({ queryKey: ["reward-story", selected?.key], queryFn: () => getRewardStory(selected!.key), enabled: selected !== null });
  const rewardStory = story.data?.[0];
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Rewards" line="Cushions, blankets and other small gifts for your home. Stars are never spent and never fade. They simply add up to a fuller house." ><Button asChild variant="outline"><Link to="/home">See my world</Link></Button></PageHeader>
      <section aria-label="Your stars" className="mb-14 grid items-center gap-6 rounded-[2rem] bg-butter p-6 sm:grid-cols-[auto_1fr] sm:p-9">
        <svg viewBox="-60 -128 120 136" className="h-36" aria-hidden="true"><Doll color={asColor(profile.character_color)} activity="cooking" celebrating hairclip={placed.has("star-hairclip")} satchel={placed.has("sage-satchel")} /></svg>
        <div>
          <p className="display-title text-5xl tabular-nums">{profile.stars} <span className="text-2xl">stars</span></p>
          {next ? <><p className="mt-2">{next.required_stars - profile.stars} more until {next.name}</p><div className="mt-3 h-3 max-w-md overflow-hidden rounded-full bg-card" role="progressbar" aria-label={`Progress to ${next.name}`} aria-valuemin={0} aria-valuemax={next.required_stars} aria-valuenow={profile.stars}><div className="h-full rounded-full bg-butter-deep transition-[width] duration-700" style={{ width: `${(profile.stars / next.required_stars) * 100}%` }} /></div></> : <p className="mt-2">Everything is yours. What a home you have made.</p>}
          <p className="mt-4 text-sm">Journal page 5, skill session 4, reflection 4, habit check-in 3, memory 3</p>
        </div>
      </section>
      <div className="space-y-14">
        {GROUPS.map((group, groupIndex) => {
          const roomRewards = data.rewards.filter((reward) => reward.room === group.key).sort((a, b) => a.required_stars - b.required_stars);
          if (roomRewards.length === 0) return null;
          return (
            <section key={group.key} aria-labelledby={`room-${group.key}`}>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-soft">A little collection</p>
                  <h2 id={`room-${group.key}`} className="display-title text-3xl">{group.name}</h2>
                </div>
                <span className="rounded-full border border-border bg-card/80 px-3 py-1 text-xs text-ink-soft">{roomRewards.filter((reward) => unlocked.has(reward.key)).length} / {roomRewards.length} collected</span>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {roomRewards.map((reward, index) => {
                  const open = unlocked.has(reward.key);
                  const isPlaced = placed.has(reward.key);
                  const paper = ["bg-peach/70", "bg-lavender/60", "bg-sage/60", "bg-butter/70", "bg-sky/60"][((index + groupIndex) % 5)];
                  const tilt = ["-rotate-[1.2deg]", "rotate-[1deg]", "-rotate-[0.5deg]", "rotate-[1.5deg]", "rotate-0"][index % 5];
                  return (
                    <li key={reward.key} className={cn("group relative rounded-[1.65rem] border border-w-frame-edge/30 p-3 shadow-lift transition duration-300 hover:-translate-y-1 hover:rotate-0 hover:shadow-lg", paper, tilt, !open && "opacity-[0.82]")}>
                      <span aria-hidden="true" className="absolute left-1/2 top-1 z-10 h-4 w-12 -translate-x-1/2 -rotate-2 rounded-sm border border-white/60 bg-card/75 shadow-sm" />
                      <button type="button" onClick={() => setSelected(reward)} aria-label={`View story and plan for ${reward.name}`} className="block w-full text-left focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring">
                        <div className={cn("relative mx-auto mt-2 grid aspect-[5/4] w-full place-items-center overflow-hidden rounded-[1.25rem] border border-white/60 bg-card/55", !open && "grayscale-[0.45]")}>
                          <RewardPicture rewardKey={reward.key} className="h-full w-full p-2 transition-transform duration-500 group-hover:scale-105 [&_*]:animate-none" />
                          {open ? <span className="absolute bottom-2 right-2 rounded-full border border-white/70 bg-card/90 px-2.5 py-1 text-[10px] font-semibold text-sage-deep">✦ Collected</span> : <span className="absolute bottom-2 right-2 rounded-full bg-card/90 px-2.5 py-1 text-[10px] font-semibold text-ink-soft"><Lock className="mr-1 inline size-3" /> {reward.required_stars} stars</span>}
                        </div>
                        <div className="px-1 pb-1 pt-3">
                          <p className="display-title text-xl leading-tight">{reward.name}</p>
                          <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-relaxed text-ink-soft">{reward.description}</p>
                          <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-sage-deep">{open ? "Open its little story" : "Peek at your next-step plan"} <ArrowRight className="size-3" /></p>
                        </div>
                      </button>
                      {open && <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-white/60 bg-card/55 px-3 py-2"><span className="text-xs font-medium">{isPlaced ? "In your dollhouse" : "Ready to decorate"}</span><Switch aria-label={`Place ${reward.name}`} checked={isPlaced} disabled={place.isPending} onCheckedChange={(active) => place.mutate({ rewardKey: reward.key, room: group.key, active })} /></div>}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        {selected && <DialogContent className="max-h-[90dvh] max-w-xl overflow-y-auto rounded-3xl">
          <DialogHeader className="text-left"><DialogTitle className="display-title text-3xl">{selected.name}</DialogTitle><DialogDescription>{selected.description}</DialogDescription></DialogHeader>
          <div className="mx-auto h-48 w-48 overflow-hidden rounded-3xl bg-peach"><RewardPicture rewardKey={selected.key} className="size-full" /></div>
          {selectedUnlock ? <div className="rounded-2xl bg-sage/70 p-4"><p className="flex items-center gap-2 font-semibold"><Sparkles className="size-4" />A little gift you earned</p><p className="mt-1 text-sm">{rewardStory ? <>This gift was unlocked by <strong>{rewardStory.label}</strong> — a saved {rewardStory.source_type} activity on {new Date(rewardStory.happened_at).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}. You had {rewardStory.stars_after} stars at that moment.</> : <>You reached {selected.required_stars} stars. It became part of your world on {new Date(selectedUnlock.unlocked_at).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}.</>}</p>{rewardStory && <p className="mt-3 text-xs text-ink-soft">By then: {rewardStory.journal} journal pages · {rewardStory.skill} skill sessions · {rewardStory.habit} habit check-ins · {rewardStory.memory} memories · {rewardStory.reflection} reflections</p>}</div> : <div className="rounded-2xl bg-butter/70 p-4"><p className="font-semibold">Your next little plan</p><p className="mt-1 text-sm">{Math.max(0, selected.required_stars - profile.stars)} more stars until this gift. Choose any small step below; you do not need to do them all today.</p>{plan && <ul className="mt-3 space-y-3">{plan.steps.map((source) => <li key={source} className="flex items-center gap-3"><div className="size-14 shrink-0 overflow-hidden rounded-xl bg-card"><RewardPicture rewardKey={STEP_REWARD[source]} className="size-full" /></div><span className="grid size-8 shrink-0 place-items-center rounded-full bg-card text-sm font-semibold">+{STAR_VALUES[source]}</span><span className="text-sm"><strong>{SOURCE_WORDS[source].step}</strong><span className="block text-ink-soft">Earn stars from a saved {SOURCE_WORDS[source].one}.</span></span></li>)}</ul>}<p className="mt-3 text-xs text-ink-soft">Progress is only counted after you save an activity in the app.</p></div>}
          <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => setSelected(null)}>Close</Button><Button asChild><Link to={selected.room === "character" ? "/settings" : selected.room === "memory" ? "/memories" : selected.room === "garden" || selected.room === "kitchen" ? "/growth" : "/journal"}>{selectedUnlock ? "Visit this part of my world" : "Make progress"}</Link></Button></div>
        </DialogContent>}
      </Dialog>
    </div>
  );
}
