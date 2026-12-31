import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { PageHeader, WorldError, WorldPending, WorldPhoto } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { useWorldMood } from "@/components/world/world-context";
import { useAction } from "@/hooks/use-action";
import { saveScrapbook } from "@/lib/extras.functions";
import { excerpt, monthName, monthPhotos, pickHighlights, toMonth } from "@/lib/months";
import { journeyMonths, symbolFor, SYMBOLS, yearIsComplete } from "@/lib/postcards";
import { scrapbookQueryOptions, type JournalEntry, type Memory, type Scrapbook } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/_world/scrapbook")({
  head: () => ({ meta: [{ title: "Postcards | Project 365" }, { name: "description", content: "A mystery postcard for every month." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQueryOptions()),
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: ScrapbookPage,
});

function ScrapbookPage() {
  const { data } = useSuspenseQuery(scrapbookQueryOptions());
  const { now } = useWorldMood();
  const start = data.settings.journey_start_date;
  const current = toMonth(now);
  const months = journeyMonths(start, now);
  const cards = new Map(data.cards.map((card) => [card.month.slice(0, 7), card]));
  const complete = yearIsComplete(start, now);
  const save = useAction(useServerFn(saveScrapbook), { success: "Postcard saved" });
  const open = (month: string) => {
    const symbol = SYMBOLS[data.cards.length % SYMBOLS.length]!;
    save.mutate({ month, seed: Math.floor(Math.random() * 1_000_000), symbol: symbol.key, includePhotos: true, includeWords: false });
  };

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Postcards" line={complete ? "Your year is complete. Every symbol now tells you what it meant." : "Each finished month sends you a postcard with a mystery symbol. Their meanings open after 365 days."} />
      {complete && data.cards.length > 0 && (
        <section aria-label="Your year, revealed" className="mb-10 rounded-3xl bg-lavender p-6">
          <h2 className="display-title text-2xl">What your year was saying</h2>
          <ol className="mt-4 space-y-3">{data.cards.map((card) => { const symbol = symbolFor(card.symbol); return <li key={card.month} className="flex gap-3"><span className="text-3xl" aria-hidden="true">{symbol.mark}</span><div><p className="text-sm text-ink-soft">{monthName(card.month.slice(0, 7))} · {symbol.name}</p><p className="display-title text-xl">{symbol.meaning}</p></div></li>; })}</ol>
        </section>
      )}
      {months.length === 0 && <p className="rounded-3xl border border-dashed border-border p-8 text-center text-ink-soft">Your first postcard begins on your first day.</p>}
      <ul className="space-y-8">
        {[...months].reverse().map((month) => {
          const card = cards.get(month);
          if (card) return <li key={month}><Postcard card={card} month={month} journal={data.journal} memories={data.memories} busy={save.isPending} onChange={(next) => save.mutate(next)} /></li>;
          return (
            <li key={month} className="rounded-3xl border border-dashed border-border bg-card p-6 text-center">
              <p className="text-4xl" aria-hidden="true">✉️</p>
              <h2 className="display-title mt-2 text-2xl">{monthName(month)}</h2>
              {month === current && !complete
                ? <p className="mt-1 text-ink-soft">Still being written. It can be opened when the month ends.</p>
                : <Button className="mt-4" disabled={save.isPending} onClick={() => open(month)}>Open this postcard</Button>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type Change = { month: string; seed: number; symbol: string; includePhotos: boolean; includeWords: boolean };

function Postcard({ card, month, journal, memories, busy, onChange }: { card: Scrapbook; month: string; journal: JournalEntry[]; memories: Memory[]; busy: boolean; onChange: (next: Change) => void }) {
  const symbol = symbolFor(card.symbol);
  const pages = journal.filter((row) => row.entry_date.startsWith(month));
  const kept = memories.filter((row) => row.memory_date.startsWith(month));
  const photos = monthPhotos(pages, kept).slice(0, 6);
  const words = pickHighlights(pages, 3);
  const base: Change = { month, seed: card.seed, symbol: card.symbol, includePhotos: card.include_photos, includeWords: card.include_words };
  return (
    <article className="relative rounded-3xl bg-card p-6 shadow-lift">
      <span className="washi bg-butter" aria-hidden="true" />
      <div className="flex items-start justify-between gap-4">
        <div><h2 className="display-title text-3xl">{monthName(month)}</h2><p className="text-ink-soft">{pages.length} journal {pages.length === 1 ? "page" : "pages"}, {kept.length} {kept.length === 1 ? "memory" : "memories"}</p></div>
        <div className="rotate-3 rounded-xl border-2 border-dashed border-input p-3 text-center"><span className="text-5xl" role="img" aria-label={symbol.name}>{symbol.mark}</span><p className="text-xs text-ink-soft">{symbol.name}</p></div>
      </div>
      {card.include_photos && photos.length > 0 && <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{photos.map((photo, index) => <WorldPhoto key={photo.path} path={photo.path} alt={photo.alt} className={`aspect-square w-full rounded-md border-8 border-background shadow-sm ${(card.seed + index) % 2 ? "rotate-1" : "-rotate-1"}`} />)}</div>}
      {card.include_words && words.length > 0 && <ul className="mt-5 space-y-2">{words.map((row) => <li key={row.id} className="rounded-2xl bg-muted/70 p-4">{excerpt(row.content)}</li>)}</ul>}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={busy} aria-pressed={card.include_photos} onClick={() => onChange({ ...base, includePhotos: !card.include_photos })}>{card.include_photos ? "Hide photos" : "Show photos"}</Button>
        <Button size="sm" variant="outline" disabled={busy} aria-pressed={card.include_words} onClick={() => onChange({ ...base, includeWords: !card.include_words })}>{card.include_words ? "Hide my words" : "Show my words"}</Button>
      </div>
    </article>
  );
}
