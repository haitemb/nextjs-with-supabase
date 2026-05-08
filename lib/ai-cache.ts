import { createHash } from "crypto";
import { createClient } from "@/lib/supabase/server";

/**
 * Normalizes Arabic text for consistent hashing.
 * Removes diacritics and unifies similar looking characters.
 */
function normalizeArabic(text: string): string {
  return text
    .replace(/[\u064B-\u0652]/g, "") // Remove Harakat (diacritics)
    .replace(/[أإآ]/g, "ا")           // Normalize Alef
    .replace(/ة/g, "ه")               // Normalize Tah Marbuta
    .replace(/[ى]/g, "ي")             // Normalize Alef Maqsura / Yae
    .replace(/\s+/g, " ")             // Normalize whitespace
    .trim();
}

/**
 * Generates a SHA-256 hash of the normalized content.
 */
function generateHash(content: string): string {
  const normalized = normalizeArabic(content);
  return createHash("sha256").update(normalized).digest("hex");
}

export async function getCachedPlay(content: string) {
  const hash = generateHash(content);
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("ai_cache")
    .select("result_json, created_at")
    .eq("content_hash", hash)
    .single();

  if (error || !data) return null;

  // Check Expiration (30 days)
  const createdAt = new Date(data.created_at);
  const now = new Date();
  const diffDays = (now.getTime() - createdAt.getTime()) / (1000 * 3600 * 24);

  if (diffDays > 30) {
    console.log("[AI Cache] Cache expired for hash:", hash);
    return null;
  }

  console.log("[AI Cache] Cache hit for hash:", hash);
  return data.result_json;
}

export async function setCachedPlay(content: string, resultJson: any) {
  const hash = generateHash(content);
  const supabase = await createClient();

  const { error } = await supabase
    .from("ai_cache")
    .upsert({
      content_hash: hash,
      result_json: resultJson,
      created_at: new Date().toISOString(),
    }, { onConflict: "content_hash" });

  if (error) {
    console.error("[AI Cache] Error saving to cache:", error.message);
  } else {
    console.log("[AI Cache] Saved result to cache for hash:", hash);
  }
}
