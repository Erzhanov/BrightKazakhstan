import { supabase } from "@/integrations/supabase/client";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED = ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/gif"];

export async function uploadForumImage(userId: string, file: File): Promise<string> {
  if (!ALLOWED.includes(file.type)) throw new Error("Тек сурет (png/jpg/webp/gif)");
  if (file.size > MAX_BYTES) throw new Error("Файл өлшемі 5MB-дан аспауы керек");
  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("forum-uploads").upload(path, file, {
    cacheControl: "3600", upsert: false, contentType: file.type,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("forum-uploads").getPublicUrl(path);
  return data.publicUrl;
}