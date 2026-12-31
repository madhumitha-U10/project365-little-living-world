import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { WorldError, WorldPending } from "@/components/shared/bits";
import { Shell } from "@/components/shell";
import { WorldMoodProvider } from "@/components/world/world-context";
import { profileQueryOptions } from "@/lib/queries";

/** The furnished part of the app: new accounts choose their doll and start date first. */
export const Route = createFileRoute("/_authenticated/_world")({
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.fetchQuery({ ...profileQueryOptions(), staleTime: 60_000 });
    if (!profile.onboarding_complete) throw redirect({ to: "/onboarding" });
  },
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: () => (
    <WorldMoodProvider><Shell><Outlet /></Shell></WorldMoodProvider>
  ),
});
