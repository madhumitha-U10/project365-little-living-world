import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ColorPicker, Field, PageHeader, WorldError, WorldPending } from "@/components/shared/bits";
import { useSignOut } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Doll } from "@/components/world/doll";
import { useAction } from "@/hooks/use-action";
import { journeySettingsQueryOptions, profileQueryOptions, reminderSettingsQueryOptions } from "@/lib/queries";
import { asColor } from "@/lib/world";
import { saveReminderSettings, updateJourneyStart, updateProfile } from "@/lib/world.functions";

export const Route = createFileRoute("/_authenticated/_world/settings")({
  head: () => ({ meta: [{ title: "Settings | Project 365" }, { name: "description", content: "Your name, your doll and your first day." }] }),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(profileQueryOptions()), context.queryClient.ensureQueryData(journeySettingsQueryOptions()), context.queryClient.ensureQueryData(reminderSettingsQueryOptions())]),
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: SettingsPage,
});

function SettingsPage() {
  const { data: profile } = useSuspenseQuery(profileQueryOptions());
  const { data: settings } = useSuspenseQuery(journeySettingsQueryOptions());
  const { data: reminders } = useSuspenseQuery(reminderSettingsQueryOptions());
  const { user } = Route.useRouteContext();
  const signOut = useSignOut();
  const [name, setName] = useState(profile.display_name);
  const [color, setColor] = useState(() => asColor(profile.character_color));
  const [start, setStart] = useState(settings.journey_start_date);
  const [weeklyEnabled, setWeeklyEnabled] = useState(reminders.weekly_enabled);
  const [monthlyEnabled, setMonthlyEnabled] = useState(reminders.monthly_enabled);
  const [weekday, setWeekday] = useState(String(reminders.weekday));
  const [hour, setHour] = useState(String(reminders.hour));
  const saveReminders = useAction(useServerFn(saveReminderSettings), { success: "Reminder preferences saved" });
  const saveProfile = useAction(useServerFn(updateProfile), { success: "Saved" });
  const saveStart = useAction(useServerFn(updateJourneyStart), { success: "Your first day has moved" });
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Settings" line={user.email ?? "Your account"}><Button variant="outline" onClick={() => void signOut()}>Sign out</Button></PageHeader>
      <form className="grid gap-6 rounded-3xl bg-card p-6 shadow-lift sm:grid-cols-[1fr_9rem]" onSubmit={(event) => { event.preventDefault(); saveProfile.mutate({ displayName: name, characterColor: color }); }}>
        <div className="space-y-6"><Field label="Your name">{(id) => <Input id={id} required maxLength={60} value={name} onChange={(event) => setName(event.target.value)} />}</Field><ColorPicker legend="Your doll's dress" value={color} onChange={setColor} /><Button type="submit" disabled={saveProfile.isPending}>Save</Button></div>
        <svg viewBox="-55 -130 110 140" className="mx-auto h-44" aria-hidden="true"><Doll color={color} activity="cooking" /></svg>
      </form>
      <form className="mt-6 rounded-3xl bg-card p-6 shadow-lift" onSubmit={(event) => { event.preventDefault(); saveStart.mutate({ startDate: start }); }}>
        <Field label="First day of your 365" hint="Reflections stay with their day number, so they move along with this date. Nothing is lost.">{(id) => <div className="flex gap-2"><Input id={id} type="date" required value={start} onChange={(event) => setStart(event.target.value)} /><Button type="submit" variant="secondary" disabled={saveStart.isPending || start === settings.journey_start_date}>Move</Button></div>}</Field>
      </form>
      <form className="mt-6 space-y-5 rounded-3xl bg-card p-6 shadow-lift" onSubmit={(event) => { event.preventDefault(); saveReminders.mutate({ weeklyEnabled, monthlyEnabled, weekday: Number(weekday), hour: Number(hour), timezone: reminders.timezone || "Asia/Kolkata" }); }}>
        <div><h2 className="display-title text-2xl">Gentle reminders</h2><p className="mt-1 text-sm text-ink-soft">Choose when Project 365 should gather your progress into a recap.</p></div>
        <label className="flex items-center justify-between gap-4"><span><span className="block font-medium">Weekly recap</span><span className="text-sm text-ink-soft">A little look at the week you just lived.</span></span><Switch checked={weeklyEnabled} onCheckedChange={setWeeklyEnabled} /></label>
        <label className="flex items-center justify-between gap-4"><span><span className="block font-medium">Monthly growth report</span><span className="text-sm text-ink-soft">A scrapbook-style summary at the start of a new month.</span></span><Switch checked={monthlyEnabled} onCheckedChange={setMonthlyEnabled} /></label>
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Weekly reminder day">{(id) => <select id={id} value={weekday} onChange={(event) => setWeekday(event.target.value)} className="h-10 w-full rounded-xl border border-input bg-card px-3 text-sm"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select>}</Field><Field label="Reminder hour">{(id) => <select id={id} value={hour} onChange={(event) => setHour(event.target.value)} className="h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">{Array.from({ length: 24 }, (_, index) => <option key={index} value={index}>{`${String(index).padStart(2, "0")}:00`}</option>)}</select>}</Field></div>
        <p className="text-xs text-ink-soft">These preferences create in-app recap notices when you open the app after the chosen time. Scheduled device push delivery still needs a push-service deployment.</p>
        <Button type="submit" disabled={saveReminders.isPending}>{saveReminders.isPending ? "Saving…" : "Save reminders"}</Button>
      </form>
    </div>
  );
}
