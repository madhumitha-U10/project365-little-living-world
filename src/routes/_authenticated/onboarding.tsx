import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { ColorPicker, Field, WorldError, WorldPending } from "@/components/shared/bits";
import { Wordmark } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Doll } from "@/components/world/doll";
import { friendlyError } from "@/hooks/use-action";
import { getTodayKey } from "@/lib/journey";
import { profileQueryOptions } from "@/lib/queries";
import { asColor } from "@/lib/world";
import { updateOnboarding } from "@/lib/world.functions";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [{ title: "Move in | Project 365" }, { name: "description", content: "Meet your doll and choose your first day." }] }),
  loader: async ({ context }) => {
    const profile = await context.queryClient.fetchQuery({ ...profileQueryOptions(), staleTime: 60_000 });
    if (profile.onboarding_complete) throw redirect({ to: "/home" });
  },
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: Onboarding,
});

const STEPS = ["Say hello", "Choose day one", "A gentle intention"];

function Onboarding() {
  const { data: profile } = useSuspenseQuery(profileQueryOptions());
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const save = useServerFn(updateOnboarding);
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile.display_name);
  const [color, setColor] = useState(() => asColor(profile.character_color));
  const [startDate, setStartDate] = useState(getTodayKey);
  const [intention, setIntention] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function next(event: FormEvent) {
    event.preventDefault();
    if (step < 2) return setStep(step + 1);
    setBusy(true); setError("");
    try {
      await save({ data: { displayName: name, startDate, intention, characterColor: color, today: getTodayKey() } });
      await queryClient.invalidateQueries();
      await navigate({ to: "/home", replace: true });
    } catch (failure) {
      setError(friendlyError(failure));
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl flex-col px-5 py-6">
      <Wordmark />
      <div className="my-auto grid items-center gap-8 py-8 md:grid-cols-[0.8fr_1fr] md:gap-14">
        <div className="rounded-[2.5rem] bg-sage/60 pt-8">
          <svg viewBox="-90 -135 180 150" className="mx-auto w-full max-w-72" aria-hidden="true"><Doll color={color} activity={step === 0 ? "cooking" : step === 1 ? "gardening" : "reading"} /></svg>
        </div>
        <form onSubmit={(event) => void next(event)}>
          <p className="text-sm text-ink-soft">Step {step + 1} of 3</p>
          <h1 className="display-title mt-1 text-4xl sm:text-5xl">{STEPS[step]}</h1>
          <div className="mt-7 min-h-52 space-y-6">
            {step === 0 && <>
              <Field label="Your name">{(id) => <Input id={id} required maxLength={60} value={name} onChange={(event) => setName(event.target.value)} />}</Field>
              <ColorPicker legend="Your doll's dress" value={color} onChange={setColor} />
            </>}
            {step === 1 && <Field label="First day of your 365" hint="Today is a lovely choice. You can also pick a day that already meant something, or one to come.">{(id) => <Input id={id} type="date" required value={startDate} onChange={(event) => setStartDate(event.target.value)} />}</Field>}
            {step === 2 && <Field label="Today I'd like to… (optional)" hint="Something small is perfect. You can change it whenever you like.">{(id) => <Input id={id} maxLength={180} placeholder="read a few pages by the window" value={intention} onChange={(event) => setIntention(event.target.value)} />}</Field>}
          </div>
          {error && <p role="alert" className="mb-3 text-sm font-medium text-destructive">{error}</p>}
          <div className="flex gap-3">
            {step > 0 && <Button type="button" variant="outline" size="lg" onClick={() => setStep(step - 1)}>Back</Button>}
            <Button type="submit" size="lg" disabled={busy}>{step < 2 ? "Continue" : busy ? "Unlocking the door…" : "Open my world"}</Button>
          </div>
        </form>
      </div>
    </main>
  );
}
