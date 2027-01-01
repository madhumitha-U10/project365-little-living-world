import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { Download, BookHeart, Sparkles } from "lucide-react";
import { jsPDF } from "jspdf";
import { PageHeader, WorldError, WorldPending, WorldPhoto } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { useWorldMood } from "@/components/world/world-context";
import { excerpt, monthName, monthPhotos, pickHighlights, toMonth } from "@/lib/months";
import { journeyMonths } from "@/lib/postcards";
import { parseLocalDate } from "@/lib/journey";
import { scrapbookQueryOptions } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/_world/scrapbook")({
  head: () => ({ meta: [{ title: "My Journal Book | Project 365" }, { name: "description", content: "A beautiful monthly record of your plans, memories and growth." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQueryOptions()),
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: ScrapbookPage,
});

function monthlyPerspective(input: { completed: number; total: number; entries: number; memories: number; evidence: number; minutes: number; habitChecks: number }) {
  const { completed, total, entries, memories, evidence, minutes, habitChecks } = input;
  if (total + entries + memories + evidence + minutes + habitChecks === 0) {
    return "This month has room for a new beginning. Even a quiet month belongs in your story; add the moments you want to remember whenever you are ready.";
  }
  const parts: string[] = [];
  if (completed > 0) parts.push(`You followed through on ${completed} of ${total} planned tasks`);
  if (minutes > 0) parts.push(`made ${Math.round(minutes / 60 * 10) / 10} hours for learning`);
  if (habitChecks > 0) parts.push(`showed up for ${habitChecks} habit check-ins`);
  if (entries + memories > 0) parts.push(`kept ${entries + memories} moments in your memory collection`);
  if (evidence > 0) parts.push(`saved ${evidence} pieces of evidence`);
  const lead = parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts.at(-1) : parts[0];
  return `Looking at what you saved, this month was made of real, meaningful steps: ${lead}. Your notes and evidence tell the story behind those numbers. Keep the parts that mattered, learn from what felt difficult, and let next month begin with one small clear intention.`;
}

function ScrapbookPage() {
  const { data } = useSuspenseQuery(scrapbookQueryOptions());
  const { now } = useWorldMood();
  const current = toMonth(now);
  const months = journeyMonths(data.settings.journey_start_date, now).filter((month) => month < current).reverse();
  const [pageIndex, setPageIndex] = useState(0);
  const activeMonth = months[pageIndex];
  const exportBook = () => {
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    pdf.setFillColor(250, 244, 239); pdf.rect(0, 0, 210, 297, "F");
    pdf.setTextColor(105, 79, 91); pdf.setFont("helvetica", "bold"); pdf.setFontSize(26);
    pdf.text("PROJECT 365", 18, 28);
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(12);
    pdf.text("My year in little moments", 18, 38);
    let y = 58;
    for (const month of [...months].reverse()) {
      if (y > 235) { pdf.addPage(); pdf.setFillColor(250, 244, 239); pdf.rect(0, 0, 210, 297, "F"); y = 24; }
      const entries = data.journal.filter((row) => row.entry_date.startsWith(month));
      const memories = data.memories.filter((row) => row.memory_date.startsWith(month));
      const evidence = data.evidence.filter((row) => row.earned_on.startsWith(month));
      const goals = data.monthlyGoals.filter((row) => row.month.slice(0, 7) === month);
      const done = goals.filter((row) => row.progress >= row.target).length;
      const minutes = data.skillSessions.filter((row) => row.session_date.startsWith(month)).reduce((sum, row) => sum + row.minutes, 0);
      const habitChecks = data.habitLogs.filter((row) => row.log_date.startsWith(month)).length;
      pdf.setTextColor(105, 79, 91); pdf.setFont("helvetica", "bold"); pdf.setFontSize(19); pdf.text(monthName(month), 18, y); y += 10;
      pdf.setFont("helvetica", "normal"); pdf.setFontSize(10); pdf.setTextColor(65, 60, 60);
      const stats = `Tasks ${done}/${goals.length}  |  Learning ${minutes} min  |  Habit check-ins ${habitChecks}  |  Journal ${entries.length}  |  Memories ${memories.length}  |  Evidence ${evidence.length}`;
      pdf.text(stats, 18, y); y += 9;
      const highlights = pickHighlights(entries, 2);
      for (const entry of highlights) {
        const lines = pdf.splitTextToSize(`• ${entry.title || "A journal moment"}: ${excerpt(entry.content, 220)}`, 172);
        pdf.text(lines, 20, y); y += lines.length * 5 + 2;
      }
      const reflection = monthlyPerspective({ completed: done, total: goals.length, entries: entries.length, memories: memories.length, evidence: evidence.length, minutes, habitChecks });
      const lines = pdf.splitTextToSize(reflection, 172);
      pdf.setTextColor(112, 91, 105); pdf.text(lines, 18, y); y += lines.length * 5 + 13;
      if (y > 260) { pdf.addPage(); pdf.setFillColor(250, 244, 239); pdf.rect(0, 0, 210, 297, "F"); y = 24; }
    }
    pdf.save("Project-365-My-Year-in-Little-Moments.pdf");
  };

  return (
    <div className="mx-auto max-w-5xl pb-12">
      <PageHeader title="My 365 Days Journal Book" line="Every month becomes a page in the story of your year.">
        <Button variant="outline" onClick={exportBook}><Download className="size-4" />Export my book</Button>
      </PageHeader>
      <section className="mb-9 overflow-hidden rounded-[2rem] border border-[#eadccf] bg-gradient-to-br from-[#fff8ed] via-[#f9edf2] to-[#edf3e8] p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#806b85]"><BookHeart className="size-5" /> YOUR YEAR, ONE MONTH AT A TIME</div>
        <h2 className="display-title mt-3 text-3xl text-[#755b63] sm:text-4xl">A little page for everything that mattered.</h2>
        <p className="mt-2 max-w-2xl leading-7 text-[#806e70]">Your plans, completed tasks, photos, evidence and words come together here. Pages update from what you save—no extra monthly form to fill in.</p>
      </section>
      {months.length === 0 ? <div className="rounded-3xl border border-dashed border-border p-10 text-center text-ink-soft">Your first monthly journal page will be ready after your first month ends. Add journal photos, memories and skill evidence as you go; they will gather here automatically.</div> : (
        <div className="mx-auto max-w-4xl [perspective:1600px]">
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-[#eadccf] bg-[#fffaf5] px-4 py-3 text-sm text-[#806b85]">
            <span className="font-medium">Page {pageIndex + 1} of {months.length}</span>
            <span>{months.length >= 12 ? "Your year is taking shape" : `${12 - months.length} monthly ${12 - months.length === 1 ? "page" : "pages"} still to come`}</span>
          </div>
          {months.map((month, index) => { if (index !== pageIndex) return null;
            const entries = data.journal.filter((row) => row.entry_date.startsWith(month));
            const memories = data.memories.filter((row) => row.memory_date.startsWith(month));
            const evidence = data.evidence.filter((row) => row.earned_on.startsWith(month));
            const goals = data.monthlyGoals.filter((row) => row.month.slice(0, 7) === month);
            const done = goals.filter((row) => row.progress >= row.target).length;
            const sessions = data.skillSessions.filter((row) => row.session_date.startsWith(month));
            const minutes = sessions.reduce((sum, row) => sum + row.minutes, 0);
            const habitChecks = data.habitLogs.filter((row) => row.log_date.startsWith(month)).length;
            const photos = monthPhotos(entries, memories, evidence);
            const highlights = pickHighlights(entries, 3);
            const reflection = monthlyPerspective({ completed: done, total: goals.length, entries: entries.length, memories: memories.length, evidence: evidence.length, minutes, habitChecks });
            return (
              <article key={month} className="book-page-turn book-leaf relative overflow-hidden rounded-[1.75rem] border border-[#e4d5c7] bg-[linear-gradient(90deg,#eadfd5_0%,#fffdf9_4%,#fffdf9_96%,#eee2d8_100%)] p-5 shadow-[0_18px_42px_rgba(100,72,83,.18)] sm:p-8">
                <span aria-hidden="true" className="absolute -right-5 -top-7 rotate-12 text-8xl text-[#e9dce7] opacity-50">✿</span>
                <div className="relative flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#e6d9d1] pb-5">
                  <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#9a8290]">MONTHLY JOURNAL</p><h2 className="display-title mt-1 text-3xl text-[#755b63]">{monthName(month)}</h2><p className="mt-1 text-sm text-ink-soft">Your month at a glance</p></div>
                  <div className="rounded-2xl border border-dashed border-[#d9c7d3] bg-[#faf3f7] px-4 py-3 text-center"><span className="text-3xl">🌷</span><p className="text-xs text-[#806b85]">Memory page</p></div>
                </div>
                <div className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  <Stat label="Tasks done" value={`${done}/${goals.length}`} />
                  <Stat label="Learning" value={minutes ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : "—"} />
                  <Stat label="Habit check-ins" value={String(habitChecks)} />
                  <Stat label="Journal notes" value={String(entries.length)} />
                  <Stat label="Memories" value={String(memories.length)} />
                  <Stat label="Evidence" value={String(evidence.length)} />
                </div>
                {goals.length > 0 && <section className="mt-6"><h3 className="font-semibold text-[#765b63]">My monthly plan</h3><ul className="mt-2 grid gap-2 sm:grid-cols-2">{goals.map((goal) => <li key={goal.id} className="flex items-start gap-2 rounded-xl bg-[#f8f5f0] px-3 py-2 text-sm"><span className={goal.progress >= goal.target ? "text-[#77906d]" : "text-[#c6a5a9]"}>{goal.progress >= goal.target ? "✓" : "○"}</span><span className={goal.progress >= goal.target ? "text-ink-soft line-through" : ""}>{goal.title}</span></li>)}</ul></section>}
                {photos.length > 0 && <section className="mt-6"><h3 className="font-semibold text-[#765b63]">Photos and evidence from this month</h3><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{photos.map((photo, index) => <WorldPhoto key={photo.path} path={photo.path} alt={photo.alt} className={`aspect-square w-full rounded-lg border-[6px] border-white shadow-md ${index % 2 ? "rotate-1" : "-rotate-1"}`} />)}</div></section>}
                {evidence.length > 0 && <section className="mt-6"><h3 className="font-semibold text-[#765b63]">Evidence and achievements</h3><ul className="mt-3 grid gap-2 sm:grid-cols-2">{evidence.map((item) => <li key={item.id} className="rounded-xl bg-[#f8f5f0] px-4 py-3"><p className="text-xs font-semibold uppercase tracking-wide text-[#927f88]">{item.kind}</p><p className="mt-1 font-medium text-[#765b63]">{item.title}</p>{item.note && <p className="mt-1 text-sm text-[#806e70]">{item.note}</p>}</li>)}</ul></section>}
                {highlights.length > 0 && <section className="mt-6"><h3 className="font-semibold text-[#765b63]">Words from this month</h3><div className="mt-3 grid gap-3 sm:grid-cols-2">{highlights.map((entry) => <blockquote key={entry.id} className="rounded-2xl bg-[#f7f0f4] p-4 text-sm leading-6 text-[#6f5b68]"><p className="font-serif text-base">{entry.title || format(parseLocalDate(entry.entry_date), "MMMM d")}</p><p className="mt-2">{excerpt(entry.content, 260)}</p></blockquote>)}</div></section>}
                <section className="mt-6 rounded-2xl border border-[#e9dce7] bg-gradient-to-br from-[#f8f0f5] to-[#f8f7ed] p-5"><h3 className="flex items-center gap-2 font-semibold text-[#765b63]"><Sparkles className="size-4" /> A little perspective</h3><p className="mt-2 text-sm leading-7 text-[#705f68]">{reflection}</p><p className="mt-3 text-xs text-[#927f88]">Based on the tasks, practice, habits and moments you recorded.</p></section>
              </article>
            );
          })}
          <div className="mt-5 flex items-center justify-between gap-3">
            <Button variant="outline" onClick={() => setPageIndex((value) => Math.min(months.length - 1, value + 1))} disabled={pageIndex >= months.length - 1}>← Older page</Button>
            <span className="display-title text-lg text-[#927f88]">{monthName(activeMonth ?? current)}</span>
            <Button variant="outline" onClick={() => setPageIndex((value) => Math.max(0, value - 1))} disabled={pageIndex <= 0}>Newer page →</Button>
          </div>
          <p className="mt-3 text-center text-xs text-[#927f88]">Turn the pages to revisit each month. Your newest month opens first.</p>
        </div>
      )}
      <div className="mt-12 rounded-[2rem] border border-[#e6d8cd] bg-gradient-to-br from-[#fff8ef] via-[#f7edf3] to-[#edf2e8] p-7 text-center shadow-inner"><BookHeart className="mx-auto size-8 text-[#a77f94]" /><h2 className="display-title mt-3 text-3xl text-[#755b63]">A whole year, held between two covers</h2><p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#806e70]">Your monthly pages gather here as your year unfolds. When your 365-day journey is complete, export the collection as one keepsake book.</p></div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-[#f8f4ef] p-3"><p className="text-xs text-[#927f88]">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums text-[#755b63]">{value}</p></div>;
}
