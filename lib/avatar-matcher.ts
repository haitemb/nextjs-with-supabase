/**
 * avatar-matcher.ts
 *
 * ⚠️  LEGACY FALLBACK — This module is no longer the primary character resolver.
 *
 * The engine now relies on Gemini returning an explicit `assetKey` field for each
 * character (e.g. "boy", "arab-girl", "blond-girl", "clock").
 * `asset-manager.ts → getCharacterSprite()` reads that key directly.
 *
 * This file is kept only for backward-compatibility with very old cached plays
 * that were generated before the asset-key system was introduced.
 */

export function matchAvatar(
  name: string,
  genderHint?: "male" | "female" | "unknown"
): string {
  // Gender hint is authoritative
  if (genderHint === "male")   return "/assets/characters/guy.jpg";
  if (genderHint === "female") return "/assets/characters/girl.jpg";

  // Arabic name heuristics
  const femaleNames = ["سلمى", "فاطمة", "مريم", "ليلى", "عائشة", "سارة", "زينب", "نور", "روان"];
  const maleNames   = ["أحمد", "محمد", "علي", "يوسف", "عمر", "محمود", "حسن", "خالد", "طارق", "سعيد"];

  const cleanName = name.trim();
  if (femaleNames.some((fn) => cleanName.includes(fn))) return "/assets/characters/girl.jpg";
  if (maleNames.some((mn)   => cleanName.includes(mn))) return "/assets/characters/guy.jpg";

  return "/assets/characters/guy.jpg";
}