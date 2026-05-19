import { THEATRE_CONFIG } from "./theatre-config";

/**
 * Resolves the clean background path based on settings/hints
 */
export function getBackgroundAsset(setting: string = ""): string {
  const normalizedSetting = setting.toLowerCase().trim();
  const base = THEATRE_CONFIG.assets.backgroundBaseUrl;

  if (normalizedSetting.includes("bedroom") || normalizedSetting.includes("dorm") || normalizedSetting.includes("غرفة")) {
    return `${base}bedroom.png`;
  }
  if (normalizedSetting.includes("street") || normalizedSetting.includes("road") || normalizedSetting.includes("شارع")) {
    return `${base}street.png`;
  }
  if (normalizedSetting.includes("library") || normalizedSetting.includes("مكتبة")) {
    return `${base}library.png`;
  }
  if (normalizedSetting.includes("class") || normalizedSetting.includes("school") || normalizedSetting.includes("مدرسة") || normalizedSetting.includes("صف")) {
    return `${base}classroom.png`;
  }
  if (normalizedSetting.includes("cafe") || normalizedSetting.includes("مقاهي") || normalizedSetting.includes("مقهى")) {
    return `${base}cafe.png`;
  }

  return `${base}${THEATRE_CONFIG.assets.fallbackBackground}`;
}

/**
 * Resolves the character emotion sprite path with dynamic fallbacks
 */
export function getCharacterSprite(name: string, emotion: string = "neutral", isTalking: boolean = false, isBlinking: boolean = false): string {
  const charFolder = "blond-girl"; // Currently we have blond-girl as the main high-fidelity set
  const base = `${THEATRE_CONFIG.assets.characterBaseUrl}${charFolder}/`;
  const emotions = THEATRE_CONFIG.assets.emotions;

  const normalizedEmotion = emotion.toLowerCase().trim();
  const isSad = normalizedEmotion.includes("sad") || normalizedEmotion.includes("حزين");

  // Determine Sprite filename based on state
  if (isBlinking && !isTalking) {
    return `${base}${emotions.closedeyes}`;
  }

  if (isTalking) {
    if (isSad) {
      return `${base}sad_talking.png`;
    }
    return `${base}${emotions.talking}`;
  }

  // Pure emotion state mappings
  if (normalizedEmotion.includes("sad") || normalizedEmotion.includes("حزين")) {
    return `${base}${emotions.sad}`;
  }
  if (normalizedEmotion.includes("surprised") || normalizedEmotion.includes("مندهش") || normalizedEmotion.includes("تفاجأ")) {
    return `${base}${emotions.surprised}`;
  }
  if (normalizedEmotion.includes("happy") || normalizedEmotion.includes("سعيد")) {
    return `${base}${emotions.happy}`;
  }

  // Fallback to neutral
  return `${base}${THEATRE_CONFIG.assets.fallbackCharacterSprite}`;
}

/**
 * Preloads list of image URLs in the background
 */
export function preloadAssets(urls: string[]) {
  if (typeof window === "undefined") return;

  urls.forEach((url) => {
    const img = new Image();
    img.src = url;
  });
}
