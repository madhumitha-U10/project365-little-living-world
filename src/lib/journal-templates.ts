export const JOURNAL_TEMPLATES = [
  { key: "free", name: "Blank page", line: "Just space to write.", tint: "butter", prompts: [] },
  { key: "gratitude", name: "Gratitude", line: "Small things worth thanking.", tint: "sage", prompts: ["Three things I'm grateful for", "Someone who made today softer", "Something about me I appreciate"] },
  { key: "highlights", name: "Daily highlights", line: "The best bits of the day.", tint: "blush", prompts: ["The brightest moment", "A quiet win", "What I'd like to remember"] },
  { key: "learning", name: "Learning", line: "What you explored and found.", tint: "lavender", prompts: ["What I explored", "What finally made sense", "What I'll try next"] },
  { key: "memories", name: "Memory", line: "A moment, kept whole.", tint: "sky", prompts: ["Where I was and who was there", "What it looked, sounded or smelled like", "Why it matters to me"] },
] as const;
export type TemplateKey = (typeof JOURNAL_TEMPLATES)[number]["key"];
export const TEMPLATE_KEYS = JOURNAL_TEMPLATES.map((template) => template.key) as [TemplateKey, ...TemplateKey[]];

export interface JournalSection { label: string; text: string }

export const getTemplate = (key: string) => JOURNAL_TEMPLATES.find((template) => template.key === key) ?? JOURNAL_TEMPLATES[0];

export function readSections(value: unknown): JournalSection[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item: unknown) =>
    item && typeof item === "object" && "label" in item && "text" in item && typeof item.label === "string" && typeof item.text === "string"
      ? [{ label: item.label, text: item.text }] : []);
}

/** The template's prompts with any answers already written, so switching templates never loses a filled answer. */
export function sectionsFor(key: string, existing: JournalSection[] = []): JournalSection[] {
  const prompts: readonly string[] = getTemplate(key).prompts;
  const kept = existing.filter((section) => section.text.trim() && !prompts.includes(section.label));
  return [...prompts.map((label) => ({ label, text: existing.find((section) => section.label === label)?.text ?? "" })), ...(prompts.length > 0 ? kept : [])];
}

/** One readable text for search, highlights and reports. */
export function composeContent(sections: JournalSection[], free: string): string {
  const parts = sections.filter((section) => section.text.trim()).map((section) => `${section.label}\n${section.text.trim()}`);
  return [...parts, free.trim()].filter(Boolean).join("\n\n");
}

/** The free writing of a saved page: what is left once its answered prompts are taken out. */
export function freeText(content: string, sections: JournalSection[]): string {
  const head = composeContent(sections, "");
  return head && content.startsWith(head) ? content.slice(head.length).trim() : sections.length > 0 ? "" : content;
}
