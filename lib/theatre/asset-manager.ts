import { assets, ASSET_BASE } from "@/lib/assets";

// ---------------------------------------------------------------------------
// BACKGROUND RESOLUTION
// ---------------------------------------------------------------------------

/**
 * Returns the background URL for a scene.
 * Priority: Gemini's direct full URL (backgroundPath) → legacy hint string.
 */
export function getBackgroundAsset(
  settingHint: string = "",
  backgroundPath?: string   // full URL from Gemini
): string {
  if (backgroundPath && backgroundPath.startsWith("http")) {
    return backgroundPath;
  }
  return resolveBackgroundFromHint(settingHint);
}

/** Legacy fallback — for old cached plays without backgroundPath */
function resolveBackgroundFromHint(hint: string): string {
  const s = hint.toLowerCase().trim();
  if (s.includes("arab-bedroom") || s.includes("arab_bedroom")) return assets.backgrounds.arabBedroom;
  if (s.includes("dreamy") || s.includes("حلم") || s.includes("خيال"))   return assets.backgrounds.dreamy;
  if (s.includes("bedroom") || s.includes("غرفة") || s.includes("نوم"))  return assets.backgrounds.bedroom;
  if (s.includes("street")  || s.includes("شارع"))                       return assets.backgrounds.street;
  if (s.includes("library") || s.includes("مكتبة"))                      return assets.backgrounds.library;
  if (s.includes("class")   || s.includes("school") || s.includes("مدرسة") || s.includes("صف")) return assets.backgrounds.classroom;
  if (s.includes("cafe")    || s.includes("مقهى"))                       return assets.backgrounds.cafe;
  if (s.includes("desk")    || s.includes("مكتب"))                       return assets.backgrounds.desk;
  if (s.includes("home")    || s.includes("منزل") || s.includes("بيت")) return assets.backgrounds.home;
  return assets.backgrounds.bedroom;
}

// ---------------------------------------------------------------------------
// CHARACTER SPRITE RESOLUTION
// ---------------------------------------------------------------------------

/**
 * Returns the sprite URL for a character at a given emotion.
 *
 * Priority:
 *  1. spritePath — the per-line full URL Gemini put directly on the dialogue line
 *  2. sprites map — the character-level map Gemini built (keyed by emotion)
 *  3. Legacy name-based heuristic for old cached plays
 */
export function getCharacterSprite(
  name: string,
  emotion: string = "neutral",
  isTalking: boolean = false,
  isBlinking: boolean = false,
  spritePath?: string,                        // per-line direct URL  (NEW)
  sprites?: Record<string, string>            // character sprites map (NEW)
): string {
  // 1. Direct per-line URL from Gemini — most accurate
  if (spritePath && spritePath.startsWith("http")) {
    return spritePath;
  }

  // 2. Emotion lookup in the character's sprites map
  if (sprites && typeof sprites === "object") {
    const e = emotion.toLowerCase();
    const talkingKey = isTalking ? (sprites["talking"] || sprites["happy-talking"]) : null;
    const emotionKey = sprites[e];
    const neutral    = sprites["neutral"];
    const resolved   = talkingKey || emotionKey || neutral;
    if (resolved) return resolved;
  }

  // 3. Legacy fallback (for old cached plays)
  return legacyResolveByName(name, emotion, isTalking, isBlinking);
}

function legacyResolveByName(
  name: string,
  emotion: string,
  isTalking: boolean,
  isBlinking: boolean
): string {
  const n = name.toLowerCase().trim();
  const e = emotion.toLowerCase().trim();

  if (n.includes("روان") || n.includes("rawan")) {
    if (isTalking || e.includes("happy"))  return assets.characters.arabGirl.happyTalking;
    if (e.includes("sad"))                 return assets.characters.arabGirl.sad;
    if (e.includes("think"))              return assets.characters.arabGirl.thinking;
    return assets.characters.arabGirl.neutral;
  }

  if (n.includes("clock") || n.includes("ساعة") || n.includes("المنبه")) {
    return assets.characters.clock.default;
  }

  // Generic female fallback
  if (isBlinking) return assets.characters.blondGirl.closedEyes;
  if (isTalking)  return e.includes("sad") ? assets.characters.blondGirl.sadTalking : assets.characters.blondGirl.talking;
  if (e.includes("sad"))       return assets.characters.blondGirl.sad;
  if (e.includes("surprised")) return assets.characters.blondGirl.surprised;
  if (e.includes("happy"))     return assets.characters.blondGirl.happy;
  return assets.characters.blondGirl.neutral;
}

// ---------------------------------------------------------------------------
// ASSET PRELOADER
// ---------------------------------------------------------------------------

export function preloadAssets(urls: string[]) {
  if (typeof window === "undefined") return;
  urls.forEach((url) => {
    const img = new Image();
    img.src = url;
  });
}