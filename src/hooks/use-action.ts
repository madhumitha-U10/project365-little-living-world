import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useWorldMood } from "@/components/world/world-context";
import type { ProgressResult } from "@/lib/world.functions";

export function friendlyError(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  if (message.startsWith("[")) {
    try {
      const issues = JSON.parse(message) as { message?: string }[];
      return issues[0]?.message ?? "Please check what you entered.";
    } catch {
      return "Please check what you entered.";
    }
  }
  return message || "Something went wrong. Please try again.";
}

function readProgress(result: unknown): ProgressResult | null {
  if (!result || typeof result !== "object" || !("progress" in result)) return null;
  return (result.progress as ProgressResult | null) ?? null;
}

/** Saves something, refreshes every view of the world, and celebrates when stars were earned. */
export function useAction<Input, Output>(
  action: (options: { data: Input }) => Promise<Output>,
  options: { success?: string; onDone?: (output: Output) => void } = {},
) {
  const queryClient = useQueryClient();
  const { celebrate } = useWorldMood();
  return useMutation({
    mutationFn: (data: Input) => action({ data }),
    onSuccess: (output) => {
      const progress = readProgress(output);
      if (progress) void celebrate(progress, options.success);
      else if (options.success) toast(options.success);
      options.onDone?.(output);
      return queryClient.invalidateQueries();
    },
    onError: (error) => toast.error(friendlyError(error)),
  });
}
