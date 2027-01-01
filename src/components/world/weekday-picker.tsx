import { cn } from "@/lib/utils";

const WEEKDAYS = [
  { value: 1, short: "Mon", full: "Monday" },
  { value: 2, short: "Tue", full: "Tuesday" },
  { value: 3, short: "Wed", full: "Wednesday" },
  { value: 4, short: "Thu", full: "Thursday" },
  { value: 5, short: "Fri", full: "Friday" },
  { value: 6, short: "Sat", full: "Saturday" },
  { value: 7, short: "Sun", full: "Sunday" },
] as const;

export function WeekdayPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number[];
  onChange: (days: number[]) => void;
}) {
  function toggle(day: number) {
    if (value.includes(day)) {
      if (value.length === 1) return;
      onChange(value.filter((item) => item !== day));
    } else {
      onChange([...value, day].sort((a, b) => a - b));
    }
  }

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="grid grid-cols-7 gap-1.5" role="group">
        {WEEKDAYS.map((day) => {
          const selected = value.includes(day.value);
          return (
            <button
              key={day.value}
              type="button"
              aria-label={day.full}
              aria-pressed={selected}
              onClick={() => toggle(day.value)}
              className={cn(
                "min-h-10 rounded-xl border px-1 text-xs font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
                selected
                  ? "border-[#8d7894] bg-[#8d7894] text-white shadow-sm"
                  : "border-[#e8dfe9] bg-white/80 text-[#796d7c] hover:bg-[#f3edf5]",
              )}
            >
              {day.short}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-ink-soft">{value.length} {value.length === 1 ? "day" : "days"} selected</p>
    </fieldset>
  );
}

export function WeekdaySummary({ days }: { days: number[] }) {
  const selected = WEEKDAYS.filter((day) => days.includes(day.value));
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-xs text-ink-soft" aria-label={selected.map((day) => day.full).join(", ")}>
      <span className="font-medium text-foreground">Planned:</span>
      {selected.map((day) => (
        <span key={day.value} className="rounded-full bg-[#f1ebf3] px-2 py-1 text-[#75637b]">{day.short}</span>
      ))}
    </p>
  );
}
