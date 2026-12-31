import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const id = z.string().uuid();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.");

function fail(error: unknown, message: string): never {
  console.error(error);
  throw new Error(message);
}

export const saveSkillMilestone = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ id: id.optional(), skillId: id, title: z.string().trim().min(1, "Name this milestone.").max(140), doneOn: date.nullable() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const values = { skill_id: data.skillId, title: data.title, done_on: data.doneOn };
    const table = context.supabase.from("skill_milestones");
    const { error } = data.id
      ? await table.update(values).eq("id", data.id).eq("user_id", context.userId)
      : await table.insert({ ...values, user_id: context.userId });
    if (error) fail(error, "This milestone could not be saved.");
    return { ok: true };
  });

export const deleteSkillMilestone = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("skill_milestones").delete().eq("id", data.id).eq("user_id", context.userId);
    if (error) fail(error, "This milestone could not be removed.");
    return { ok: true };
  });

export const saveSkillEvidence = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      skillId: id,
      kind: z.enum(["certificate", "project"]),
      title: z.string().trim().min(1, "Give it a title.").max(140),
      note: z.string().trim().max(1000),
      // Only web links, so a saved link can never run script when clicked.
      url: z.string().trim().max(500).regex(/^https?:\/\//i, "Links start with http:// or https://").nullable(),
      filePath: z.string().max(500).nullable(),
      earnedOn: date,
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    if (data.filePath && !data.filePath.startsWith(`${context.userId}/`)) throw new Error("This file does not belong to your world.");
    const { error } = await context.supabase.from("skill_evidence").insert({
      user_id: context.userId, skill_id: data.skillId, kind: data.kind, title: data.title, note: data.note,
      url: data.url, file_path: data.filePath, earned_on: data.earnedOn,
    });
    if (error) fail(error, "This could not be saved.");
    return { ok: true };
  });

export const deleteSkillEvidence = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: removed, error } = await context.supabase.from("skill_evidence").delete()
      .eq("id", data.id).eq("user_id", context.userId).select("file_path").maybeSingle();
    if (error) fail(error, "This could not be removed.");
    if (removed?.file_path) await context.supabase.storage.from("world-photos").remove([removed.file_path]);
    return { ok: true };
  });

export const saveScrapbook = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
      seed: z.number().int().min(0).max(1_000_000),
      symbol: z.string().max(20),
      includePhotos: z.boolean(),
      includeWords: z.boolean(),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("scrapbooks").upsert(
      { user_id: context.userId, month: `${data.month}-01`, seed: data.seed, symbol: data.symbol, include_photos: data.includePhotos, include_words: data.includeWords },
      { onConflict: "user_id,month" },
    );
    if (error) fail(error, "This postcard could not be saved.");
    return { ok: true };
  });
