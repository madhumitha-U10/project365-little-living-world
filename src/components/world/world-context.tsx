import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { toDateKey } from "@/lib/journey";
import { rewardsQueryOptions } from "@/lib/queries";
import { isNightHour } from "@/lib/world";
import type { ProgressResult } from "@/lib/world.functions";

export type Light = "auto" | "day" | "night";

interface WorldMood {
  now: Date;
  today: string;
  light: Light;
  setLight: (light: Light) => void;
  night: boolean;
  celebrating: boolean;
  celebrate: (progress: ProgressResult, message?: string) => Promise<void>;
}

const WorldMoodContext = createContext<WorldMood | null>(null);

export function WorldMoodProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [now, setNow] = useState(() => new Date());
  const [light, setLight] = useState<Light>("auto");
  const [celebrating, setCelebrating] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const tick = window.setInterval(() => setNow(new Date()), 60_000);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(timer.current);
    };
  }, []);

  const celebrate = useCallback(
    async (progress: ProgressResult, message = "Saved to your little world") => {
      setCelebrating(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCelebrating(false), 2600);
      toast(message, { description: `Your jar now holds ${progress.totalStars} stars.` });
      if (progress.newlyUnlocked.length === 0) return;
      const { rewards } = await queryClient.ensureQueryData(rewardsQueryOptions());
      const names = rewards
        .filter((reward) => progress.newlyUnlocked.includes(reward.key))
        .map((reward) => reward.name);
      if (names.length === 0) return;
      toast(`A gift for your world: ${names.join(", ")}`, {
        duration: 9000,
        action: { label: "Place it", onClick: () => void navigate({ to: "/rewards" }) },
      });
    },
    [navigate, queryClient],
  );

  const value = useMemo(
    () => ({
      now,
      today: toDateKey(now),
      light,
      setLight,
      night: light === "auto" ? isNightHour(now.getHours()) : light === "night",
      celebrating,
      celebrate,
    }),
    [now, light, celebrating, celebrate],
  );
  return <WorldMoodContext value={value}>{children}</WorldMoodContext>;
}

export function useWorldMood(): WorldMood {
  const value = useContext(WorldMoodContext);
  if (!value) throw new Error("useWorldMood must be used inside WorldMoodProvider");
  return value;
}
