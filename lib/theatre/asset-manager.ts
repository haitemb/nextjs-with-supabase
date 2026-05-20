import { THEATRE_CONFIG } from "./theatre-config";

/**
 * Resolves the clean background path based on settings/hints
 */
export function getBackgroundAsset(setting: string = ""): string {
  const normalizedSetting = setting.toLowerCase().trim();
  const base = THEATRE_CONFIG.assets.backgroundBaseUrl;

  if (normalizedSetting.includes("arab-bedroom") || normalizedSetting.includes("arab_bedroom")) {
    return `${base}arab-bedroom.png`;
  }
  if (normalizedSetting.includes("dreamy") || normalizedSetting.includes("حلم") || normalizedSetting.includes("خيال")) {
    return `${base}Dreamy.png`;
  }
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
  const normalizedName = name.toLowerCase().trim();

  // 1. Arab Girl (Rawan)
  if (normalizedName.includes("روان") || normalizedName.includes("rawan")) {
    const arabBase = `${THEATRE_CONFIG.assets.characterBaseUrl}arab-girl/`;
    const normEmotion = emotion.toLowerCase().trim();
    if (isTalking) {
      return `${arabBase}arab-Happy-Talking.png`;
    }
    if (normEmotion.includes("sad") || normEmotion.includes("حزين")) {
      return `${arabBase}arab-Sad.png`;
    }
    if (normEmotion.includes("think") || normEmotion.includes("تفكير") || normEmotion.includes("thinking") || normEmotion.includes("تفكر")) {
      return `${arabBase}arab-Thinking.png`;
    }
    if (normEmotion.includes("happy") || normEmotion.includes("سعيد") || normEmotion.includes("talking")) {
      return `${arabBase}arab-Happy-Talking.png`;
    }
    return `${arabBase}arab-Neutral.png`;
  }

  // 2. Wall Clock character
  if (normalizedName.includes("clock") || normalizedName.includes("ساعة") || normalizedName.includes("المنبه")) {
    return `${THEATRE_CONFIG.assets.characterBaseUrl}clock/Clock.png`;
  }

  // 3. Fallback set (blond-girl)
  const charFolder = "blond-girl"; 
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
