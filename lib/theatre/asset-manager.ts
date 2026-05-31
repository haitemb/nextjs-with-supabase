import { THEATRE_CONFIG } from "./theatre-config";
import { assets } from "@/lib/assets";

/**
 * Resolves the clean background path based on settings/hints
 */
export function getBackgroundAsset(setting: string = ""): string {
  const normalizedSetting = setting.toLowerCase().trim();

  if (normalizedSetting.includes("arab-bedroom") || normalizedSetting.includes("arab_bedroom")) {
    return assets.backgrounds.arabBedroom;
  }
  if (normalizedSetting.includes("dreamy") || normalizedSetting.includes("حلم") || normalizedSetting.includes("خيال")) {
    return assets.backgrounds.dreamy;
  }
  if (normalizedSetting.includes("bedroom") || normalizedSetting.includes("dorm") || normalizedSetting.includes("غرفة")) {
    return assets.backgrounds.bedroom;
  }
  if (normalizedSetting.includes("street") || normalizedSetting.includes("road") || normalizedSetting.includes("شارع")) {
    return assets.backgrounds.street;
  }
  if (normalizedSetting.includes("library") || normalizedSetting.includes("مكتبة")) {
    return assets.backgrounds.library;
  }
  if (normalizedSetting.includes("class") || normalizedSetting.includes("school") || normalizedSetting.includes("مدرسة") || normalizedSetting.includes("صف")) {
    return assets.backgrounds.classroom;
  }
  if (normalizedSetting.includes("cafe") || normalizedSetting.includes("مقاهي") || normalizedSetting.includes("مقهى")) {
    return assets.backgrounds.cafe;
  }

  return assets.backgrounds.bedroom;
}

/**
 * Resolves the character emotion sprite path with dynamic fallbacks
 */
export function getCharacterSprite(name: string, emotion: string = "neutral", isTalking: boolean = false, isBlinking: boolean = false): string {
  const normalizedName = name.toLowerCase().trim();

  // 1. Arab Girl (Rawan)
  if (normalizedName.includes("روان") || normalizedName.includes("rawan")) {
    const normEmotion = emotion.toLowerCase().trim();
    if (isTalking) {
      return assets.characters.arabGirl.happyTalking;
    }
    if (normEmotion.includes("sad") || normEmotion.includes("حزين")) {
      return assets.characters.arabGirl.sad;
    }
    if (normEmotion.includes("think") || normEmotion.includes("تفكير") || normEmotion.includes("thinking") || normEmotion.includes("تفكر")) {
      return assets.characters.arabGirl.thinking;
    }
    if (normEmotion.includes("happy") || normEmotion.includes("سعيد") || normEmotion.includes("talking")) {
      return assets.characters.arabGirl.happyTalking;
    }
    return assets.characters.arabGirl.neutral;
  }

  // 2. Wall Clock character
  if (normalizedName.includes("clock") || normalizedName.includes("ساعة") || normalizedName.includes("المنبه")) {
    return assets.characters.clock.default;
  }

  // 3. Fallback set (blond-girl)
  const normEmotion = emotion.toLowerCase().trim();
  const isSad = normEmotion.includes("sad") || normEmotion.includes("حزين");

  // Determine Sprite filename based on state
  if (isBlinking && !isTalking) {
    return assets.characters.blondGirl.closedEyes;
  }

  if (isTalking) {
    if (isSad) {
      return assets.characters.blondGirl.sadTalking;
    }
    return assets.characters.blondGirl.talking;
  }

  // Pure emotion state mappings
  if (normEmotion.includes("sad") || normEmotion.includes("حزين")) {
    return assets.characters.blondGirl.sad;
  }
  if (normEmotion.includes("surprised") || normEmotion.includes("مندهش") || normEmotion.includes("تفاجأ")) {
    return assets.characters.blondGirl.surprised;
  }
  if (normEmotion.includes("happy") || normEmotion.includes("سعيد")) {
    return assets.characters.blondGirl.happy;
  }

  // Fallback to neutral
  return assets.characters.blondGirl.neutral;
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
