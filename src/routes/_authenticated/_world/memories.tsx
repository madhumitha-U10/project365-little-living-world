import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { Heart, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { ConfirmDelete, Empty, Field, PageHeader, PhotoField, WorldError, WorldPending, WorldPhoto, type PhotoValue } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useWorldMood } from "@/components/world/world-context";
import { useAction } from "@/hooks/use-action";
import { parseLocalDate } from "@/lib/journey";
import { uploadWorldPhoto } from "@/lib/photos";
import { memoriesQueryOptions, type Memory } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { deleteMemory, saveMemory, setMemoryPinned, type MemoryInput } from "@/lib/world.functions";

export const Route = createFileRoute("/_authenticated/_world/memories")({
  head: () => ({ meta: [{ title: "Memories | Project 365" }, { name: "description", content: "A wall for the moments you want to keep." }] }),
  validateSearch: z.object({ view: z.string().optional().catch(undefined), add: z.boolean().optional().catch(undefined) }),
  loader: ({ context }) => context.queryClient.ensureQueryData(memoriesQueryOptions()),
  pendingComponent: WorldPending,
  errorComponent: WorldError,
  component: MemoriesPage,
});

const VIEWS = [{ key: "wall", label: "Wall" }, { key: "favourites", label: "Favourites" }, { key: "timeline", label: "Timeline" }];

function MemoriesPage() {
  const { data: memories } = useSuspenseQuery(memoriesQueryOptions());
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [editing, setEditing] = useState<Memory | null>(null);
  const view = VIEWS.find((item) => item.key === search.view)?.key ?? "wall";
  const open = editing !== null || search.add === true;
  const add = () => void navigate({ search: (prev) => ({ ...prev, add: true }), resetScroll: false });
  const close = () => { setEditing(null); void navigate({ search: ({ add: _add, ...rest }) => rest, replace: true, resetScroll: false }); };
  const shown = view === "favourites" ? memories.filter((memory) => memory.is_pinned) : memories;
  const months = new Map<string, Memory[]>();
  for (const memory of [...memories].sort((a, b) => b.memory_date.localeCompare(a.memory_date))) {
    const key = format(parseLocalDate(memory.memory_date), "MMMM yyyy");
    months.set(key, [...(months.get(key) ?? []), memory]);
  }
  const wall = (items: Memory[]) => <ul className="columns-1 gap-7 min-[430px]:columns-2 lg:columns-3">{items.map((memory, index) => <Polaroid key={memory.id} memory={memory} index={index} onEdit={() => setEditing(memory)} />)}</ul>;
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Memories" line="Moments worth a frame, big or barely noticeable."><Button size="lg" onClick={add}><Plus />Keep a memory</Button></PageHeader>
      {memories.length > 0 && <div role="group" aria-label="How to show memories" className="mb-8 inline-flex rounded-full bg-muted p-1">{VIEWS.map((item) => <button key={item.key} type="button" aria-pressed={view === item.key} onClick={() => void navigate({ search: item.key === "wall" ? {} : { view: item.key }, resetScroll: false })} className={cn("min-h-9 rounded-full px-4 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden", view === item.key ? "bg-card shadow-sm" : "text-ink-soft")}>{item.label}</button>)}</div>}
      {memories.length === 0 ? <Empty activity="remembering" title="An empty frame, for now" line="Save a photo, a sentence or just a date. It will hang on the wall upstairs."><Button onClick={add}>Keep the first one</Button></Empty>
        : shown.length === 0 ? <Empty activity="remembering" title="No favourites yet" line="Tap the heart on a memory to keep it here." />
        : view === "timeline" ? <div className="space-y-12">{[...months].map(([month, items]) => <section key={month}><h2 className="display-title mb-5 border-b border-dashed border-border pb-2 text-2xl">{month}</h2>{wall(items)}</section>)}</div>
        : wall(shown)}
      <Dialog open={open} onOpenChange={(next) => { if (!next) close(); }}>{open && <MemoryForm key={editing?.id ?? "new"} memory={editing} onDone={close} />}</Dialog>
    </div>
  );
}

function Polaroid({ memory, index, onEdit }: { memory: Memory; index: number; onEdit: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const pin = useAction(useServerFn(setMemoryPinned));
  const remove = useAction(useServerFn(deleteMemory), { success: "Memory taken down" });
  const date = format(parseLocalDate(memory.memory_date), "MMMM d, yyyy");
  return (
    <li className="relative mb-7 break-inside-avoid pt-3">
      <article className={cn("relative bg-card p-3 shadow-lift transition-transform hover:rotate-0", ["-rotate-1", "rotate-[0.8deg]", "-rotate-[0.4deg]", "rotate-[1.2deg]"][index % 4])}>
        <span className={cn("washi", ["bg-sage", "bg-lavender", "bg-butter", "bg-blush"][index % 4])} aria-hidden="true" />
        {memory.photo_path && <WorldPhoto path={memory.photo_path} alt={memory.title} className="mb-3 aspect-[4/3] w-full" />}
        <div className={cn("px-2 pb-1", !memory.photo_path && "pt-4")}>
          <h2 className="display-title text-xl break-words">{memory.title}</h2>
          {memory.note && <p className="mt-1.5 break-words whitespace-pre-wrap">{memory.note}</p>}
          <div className="mt-2 flex items-center justify-between gap-2"><p className="min-w-0 text-sm text-ink-soft">{date}</p>
            <div className="flex shrink-0">
              <Button variant="ghost" size="icon" aria-pressed={memory.is_pinned} aria-label={`${memory.is_pinned ? "Remove from" : "Add to"} favourites: ${memory.title}`} disabled={pin.isPending} onClick={() => pin.mutate({ id: memory.id, isPinned: !memory.is_pinned })}><Heart className={cn(memory.is_pinned && "fill-blush-deep text-blush-deep")} /></Button>
              <Button variant="ghost" size="icon" aria-label={`Edit ${memory.title}`} onClick={onEdit}><Pencil /></Button>
              <Button variant="ghost" size="icon" aria-label={`Delete ${memory.title}`} onClick={() => setConfirm(true)}><Trash2 /></Button>
            </div></div>
        </div>
      </article>
      <ConfirmDelete open={confirm} onOpenChange={setConfirm} title="Take this memory down?" line="The note and photo will be gone for good. The stars you earned stay yours." onConfirm={() => remove.mutate({ id: memory.id })} />
    </li>
  );
}

function MemoryForm({ memory, onDone }: { memory: Memory | null; onDone: () => void }) {
  const { today } = useWorldMood();
  const [title, setTitle] = useState(memory?.title ?? "");
  const [note, setNote] = useState(memory?.note ?? "");
  const [date, setDate] = useState(memory?.memory_date ?? today);
  const [photo, setPhoto] = useState<PhotoValue>({ file: null, path: memory?.photo_path ?? null });
  const send = useServerFn(saveMemory);
  const save = useAction(async ({ data }: { data: Omit<MemoryInput, "photoPath"> }) => {
    const photoPath = photo.file ? await uploadWorldPhoto(photo.file) : photo.path;
    return send({ data: { ...data, photoPath } });
  }, { success: memory ? "Memory updated" : "A new frame on the wall", onDone });
  return (
    <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-3xl">
      <DialogHeader className="text-left"><DialogTitle className="display-title text-3xl">{memory ? "Edit this memory" : "Keep a memory"}</DialogTitle><DialogDescription>What would you like to find again one day?</DialogDescription></DialogHeader>
      <form className="space-y-5" onSubmit={(event) => { event.preventDefault(); save.mutate({ ...(memory ? { id: memory.id } : {}), title, note, memoryDate: date, isPinned: memory?.is_pinned ?? false }); }}>
        <Field label="Name this moment">{(id) => <Input id={id} required maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} />}</Field>
        <Field label="When was it?">{(id) => <Input id={id} type="date" required max={today} value={date} onChange={(event) => setDate(event.target.value)} />}</Field>
        <Field label="A note (optional)">{(id) => <Textarea id={id} rows={4} maxLength={5000} value={note} onChange={(event) => setNote(event.target.value)} />}</Field>
        <PhotoField value={photo} onChange={setPhoto} />
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onDone}>Cancel</Button><Button type="submit" disabled={save.isPending || !title.trim()}>{save.isPending ? "Hanging it…" : "Save memory"}</Button></div>
      </form>
    </DialogContent>
  );
}
