import { supabase } from "@/integrations/supabase/client";

const PHOTO_BUCKET = "world-photos";
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function uploadWorldPhoto(file: File): Promise<string> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error("Please choose a JPG, PNG, WebP, or GIF image.");
  }
  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error("Please choose an image smaller than 5 MB.");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw new Error("Please sign in again before uploading a photo.");

  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, "-").slice(-80);
  const path = `${userData.user.id}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw new Error("The photo could not be uploaded. Please try again.");
  return path;
}

export async function getWorldPhotoUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrl(path, 60 * 45);
  if (error || !data?.signedUrl) throw new Error("This photo could not be loaded.");
  return data.signedUrl;
}
