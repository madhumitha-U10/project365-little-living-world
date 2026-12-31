import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { ExternalLink, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Choice, Field, PhotoField, WorldPhoto, type PhotoValue } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useWorldMood } from "@/components/world/world-context";
import { friendlyError, useAction } from "@/hooks/use-action";
import { deleteSkillEvidence, deleteSkillMilestone, saveSkillEvidence, saveSkillMilestone } from "@/lib/extras.functions";
import { parseLocalDate } from "@/lib/journey";
import { uploadWorldPhoto } from "@/lib/photos";
import { skillExtrasQueryOptions, type Skill, type SkillEvidence } from "@/lib/queries";

const KINDS = [{ key: "certificate", label: "Certificate" }, { key: "project", label: "Project" }] as const;
const day = (value: string) => format(parseLocalDate(value), "MMM d, yyyy");

function EvidenceCard({ item, skillName }: { item: SkillEvidence; skillName?: string | undefined }) {
  const remove = useAction(useServerFn(deleteSkillEvidence), { success: "Removed" });
  return (
    <li className="overflow-hidden rounded-2xl bg-card shadow-lift">
      {item.file_path && <WorldPhoto path={item.file_path} alt={item.title} className="aspect-video w-full" />}
      <div className="flex items-start justify-between gap-2 p-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{item.kind}{skillName && ` · ${skillName}`}</p>
          <h3 className="mt-1 font-semibold break-words">{item.title}</h3>
          <p className="text-sm text-ink-soft">{day(item.earned_on)}</p>
          {item.note && <p className="mt-1 text-sm break-words">{item.note}</p>}
          {item.url && /^https?:\/\//i.test(item.url) && <a href={item.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm underline underline-offset-4">Open link<ExternalLink className="size-3.5" /></a>}
        </div>
        <Button variant="ghost" size="icon" aria-label={`Remove ${item.title}`} disabled={remove.isPending} onClick={() => { if (window.confirm(`Remove "${item.title}"?`)) remove.mutate({ id: item.id }); }}><Trash2 /></Button>
      </div>
    </li>
  );
}

export function EvidenceGallery({ skills }: { skills: Skill[] }) {
  const { data } = useQuery(skillExtrasQueryOptions());
  if (!data?.evidence.length) return null;
  return (
    <section aria-labelledby="gallery" className="mt-14">
      <h2 id="gallery" className="display-title mb-4 text-3xl">Certificates and projects</h2>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {data.evidence.map((item) => <EvidenceCard key={item.id} item={item} skillName={skills.find((skill) => skill.id === item.skill_id)?.name} />)}
      </ul>
    </section>
  );
}

export function SkillProof({ skill }: { skill: Skill }) {
  const { today } = useWorldMood();
  const { data } = useQuery(skillExtrasQueryOptions());
  const [step, setStep] = useState("");
  const [kind, setKind] = useState<"certificate" | "project">("certificate");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  const [earnedOn, setEarnedOn] = useState(today);
  const [photo, setPhoto] = useState<PhotoValue>({ file: null, path: null });
  const [uploading, setUploading] = useState(false);
  const saveStep = useAction(useServerFn(saveSkillMilestone), { onDone: () => setStep("") });
  const removeStep = useAction(useServerFn(deleteSkillMilestone));
  const saveProof = useAction(useServerFn(saveSkillEvidence), {
    success: "Added to your gallery",
    onDone: () => { setTitle(""); setUrl(""); setNote(""); setPhoto({ file: null, path: null }); },
  });
  const milestones = data?.milestones.filter((row) => row.skill_id === skill.id) ?? [];
  const evidence = data?.evidence.filter((row) => row.skill_id === skill.id) ?? [];

  async function addProof() {
    setUploading(true);
    try {
      const filePath = photo.file ? await uploadWorldPhoto(photo.file) : null;
      saveProof.mutate({ skillId: skill.id, kind, title, note, url: url.trim() || null, filePath, earnedOn });
    } catch (error) {
      toast.error(friendlyError(error));
    }
    setUploading(false);
  }

  return (
    <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-3xl">
      <DialogHeader className="text-left"><DialogTitle className="display-title text-3xl">{skill.name}</DialogTitle><DialogDescription>Milestones to reach, and proof of what you made or earned.</DialogDescription></DialogHeader>
      <section className="space-y-3">
        <h3 className="font-semibold">Milestones</h3>
        <ul className="space-y-1">
          {milestones.map((row) => (
            <li key={row.id} className="flex items-center gap-3">
              <input type="checkbox" id={row.id} className="size-5 accent-sage-deep" checked={row.done_on !== null} disabled={saveStep.isPending} onChange={(event) => saveStep.mutate({ id: row.id, skillId: skill.id, title: row.title, doneOn: event.target.checked ? today : null })} />
              <label htmlFor={row.id} className="min-w-0 flex-1 break-words">{row.title}{row.done_on && <span className="ml-2 text-sm text-ink-soft">{day(row.done_on)}</span>}</label>
              <Button variant="ghost" size="icon" aria-label={`Remove milestone ${row.title}`} onClick={() => removeStep.mutate({ id: row.id })}><Trash2 /></Button>
            </li>
          ))}
        </ul>
        <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); saveStep.mutate({ skillId: skill.id, title: step, doneOn: null }); }}>
          <Input aria-label="New milestone" placeholder="e.g. Deploy my first container" required maxLength={140} value={step} onChange={(event) => setStep(event.target.value)} />
          <Button type="submit" variant="secondary" disabled={saveStep.isPending}>Add</Button>
        </form>
      </section>
      <form className="space-y-4 border-t border-border pt-4" onSubmit={(event) => { event.preventDefault(); void addProof(); }}>
        <h3 className="font-semibold">Add a certificate or project</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Type">{(id) => <Choice id={id} value={kind} onChange={setKind} options={KINDS} />}</Field>
          <Field label="Date">{(id) => <Input id={id} type="date" required max={today} value={earnedOn} onChange={(event) => setEarnedOn(event.target.value)} />}</Field>
        </div>
        <Field label="Title">{(id) => <Input id={id} required maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} />}</Field>
        <Field label="Link (optional)">{(id) => <Input id={id} type="url" maxLength={500} placeholder="https://github.com/…" value={url} onChange={(event) => setUrl(event.target.value)} />}</Field>
        <Field label="Note (optional)">{(id) => <Input id={id} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />}</Field>
        <PhotoField value={photo} onChange={setPhoto} />
        <Button type="submit" disabled={uploading || saveProof.isPending}>{uploading || saveProof.isPending ? "Saving…" : "Save to gallery"}</Button>
      </form>
      {evidence.length > 0 && <ul className="grid gap-3">{evidence.map((item) => <EvidenceCard key={item.id} item={item} />)}</ul>}
    </DialogContent>
  );
}
