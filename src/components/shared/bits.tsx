import { useQuery } from "@tanstack/react-query";
import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Check, ImagePlus, X } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { Doll } from "@/components/world/doll";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getWorldPhotoUrl } from "@/lib/photos";
import { cn } from "@/lib/utils";
import { COLORS, MOODS, type Activity, type Mood, type WorldColor } from "@/lib/world";

export const TINT: Record<string, string> = {
  blush: "bg-blush", sage: "bg-sage", lavender: "bg-lavender", butter: "bg-butter", sky: "bg-sky", peach: "bg-peach",
};
export const DEEP: Record<string, string> = {
  blush: "bg-blush-deep", sage: "bg-sage-deep", lavender: "bg-lavender-deep", butter: "bg-butter-deep", sky: "bg-sky-deep", peach: "bg-peach-deep",
};
export const moodColor = (mood: string) => MOODS.find((item) => item.key === mood)?.color ?? "sky";

export function PageHeader({ title, line, children }: { title: string; line: string; children?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="display-title text-4xl leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-2 max-w-xl text-pretty text-ink-soft">{line}</p>
      </div>
      {children && <div className="flex shrink-0 flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export function Empty({ title, line, activity, children }: { title: string; line: string; activity: Activity; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-border px-6 py-12 text-center">
      <svg viewBox="-60 -130 120 142" className="h-32" aria-hidden="true"><Doll color="blush" activity={activity} /></svg>
      <h2 className="display-title mt-4 text-2xl">{title}</h2>
      <p className="mt-1 max-w-sm text-pretty text-ink-soft">{line}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function WorldError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div role="alert" className="mx-auto max-w-md py-20 text-center">
      <h1 className="display-title text-3xl">This room is a little stuck</h1>
      <p className="mt-2 text-ink-soft">{error instanceof Error && error.message ? error.message : "It could not be loaded."} Nothing you saved is lost.</p>
      <Button className="mt-6" onClick={() => { void router.invalidate(); reset(); }}>Try again</Button>
    </div>
  );
}

export function WorldPending() {
  return (
    <div role="status" className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-ink-soft">
      <svg viewBox="-60 -130 120 142" className="h-28" aria-hidden="true"><Doll color="sage" activity="reading" /></svg>
      Opening the curtains…
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children(id)}
      {hint && <p className="text-sm text-ink-soft">{hint}</p>}
    </div>
  );
}

export function Choice<T extends string>({ id, value, onChange, options, label }: {
  id?: string; value: T; onChange: (value: T) => void; options: readonly { key: T; label: string }[]; label?: string;
}) {
  return (
    <Select value={value} onValueChange={(next) => { const match = options.find((option) => option.key === next); if (match) onChange(match.key); }}>
      <SelectTrigger {...(id ? { id } : {})} {...(label ? { "aria-label": label } : {})}><SelectValue /></SelectTrigger>
      <SelectContent>
        {options.map((option) => <SelectItem key={option.key} value={option.key}>{option.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

export function MoodPicker({ value, onChange }: { value: Mood; onChange: (mood: Mood) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">How did it feel?</legend>
      <div className="flex flex-wrap gap-2">
        {MOODS.map((mood) => (
          <button key={mood.key} type="button" aria-pressed={value === mood.key} onClick={() => onChange(mood.key)}
            className={cn("min-h-10 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden", value === mood.key ? cn(TINT[mood.color], "border-foreground/50") : "border-border bg-card hover:bg-muted")}>
            {mood.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ColorPicker({ legend, value, onChange }: { legend: string; value: WorldColor; onChange: (color: WorldColor) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex gap-2.5">
        {COLORS.map((color) => (
          <button key={color} type="button" aria-label={color} aria-pressed={value === color} onClick={() => onChange(color)}
            className={cn("grid size-11 place-items-center rounded-full border-2 transition-transform focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden", TINT[color], value === color ? "scale-105 border-foreground/70" : "border-transparent")}>
            {value === color && <Check className="size-4" aria-hidden="true" />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function WorldPhoto({ path, alt, className }: { path: string; alt: string; className?: string }) {
  const { data, isError } = useQuery({
    queryKey: ["photo", path], queryFn: () => getWorldPhotoUrl(path), staleTime: 30 * 60_000,
  });
  if (isError) return <p className={cn("grid place-items-center bg-muted p-4 text-sm text-ink-soft", className)}>This photo could not be loaded.</p>;
  if (!data) return <div className={cn("animate-pulse bg-muted", className)} />;
  return <img src={data} alt={alt} loading="lazy" className={cn("object-cover", className)} />;
}

export interface PhotoValue { file: File | null; path: string | null }

export function PhotoField({ value, onChange }: { value: PhotoValue; onChange: (value: PhotoValue) => void }) {
  const [preview, setPreview] = useState<string | null>(null);
  const id = useId();
  useEffect(() => {
    if (!value.file) return setPreview(null);
    const url = URL.createObjectURL(value.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value.file]);
  const shape = "aspect-video w-full rounded-xl";
  return (
    <div className="space-y-2">
      <span className="text-sm font-medium">Photo (optional)</span>
      {value.file || value.path ? (
        <div className="relative">
          {preview ? <img src={preview} alt="Your chosen photo" className={cn(shape, "object-cover")} /> : value.path && <WorldPhoto path={value.path} alt="Current photo" className={shape} />}
          <Button type="button" size="icon" variant="secondary" aria-label="Remove photo" className="absolute top-2 right-2" onClick={() => onChange({ file: null, path: null })}><X /></Button>
        </div>
      ) : (
        <label htmlFor={id} className="flex min-h-20 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-input text-sm text-ink-soft transition-colors focus-within:ring-3 focus-within:ring-ring hover:bg-muted">
          <ImagePlus className="size-5" aria-hidden="true" /> Add a photo, up to 5 MB
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) onChange({ file, path: null }); }} />
        </label>
      )}
    </div>
  );
}

export function ConfirmDelete({ open, onOpenChange, title, line, onConfirm }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; line: string; onConfirm: () => void }) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle><AlertDialogDescription>{line}</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Keep it</AlertDialogCancel><AlertDialogAction onClick={onConfirm}>Delete</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
