import {
  PlayStructure,
  NormalizedPlay,
  NormalizedCharacter,
  CharacterInScene,
} from "@/types/play";
import { getBackgroundAsset } from "./asset-manager";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TimelineCharacter {
  name: string;
  position: "left" | "center" | "right";
  emotion: string;
  isActive: boolean;
  animation: "idle" | "entrance" | "exit";
  /** Full URL for the current sprite — resolved by Gemini or fallback */
  spritePath?: string;
  /** Full sprites map for this character — { neutral, talking, sad, ... } */
  sprites?: Record<string, string>;
}

export interface PlayStep {
  stepIndex: number;
  sceneIndex: number;
  lineIndex: number;
  sceneTitle: string;
  background: string;
  characters: TimelineCharacter[];
  speaker: string;
  text: string;
  emotion: string;
  action: string;
  /** Direct sprite URL for the speaker at this exact line */
  spritePath?: string;
  // Cinematic parameters
  cameraEffect?: "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "float" | "none";
  dreamEffect?: boolean;
  music?: string;
  sfx?: string;
  ambience?: string;
}

export interface TimelineTimeline {
  title: string;
  steps: PlayStep[];
  characters: NormalizedCharacter[];
}

// ---------------------------------------------------------------------------
// Character normalisation
// ---------------------------------------------------------------------------

export function normalizeCharacters(rawCharacters: any[]): NormalizedCharacter[] {
  return (rawCharacters || []).map((c) => {
    if (typeof c === "string") {
      return { name: c, gender: "unknown", role: "character" };
    }
    return {
      name:    c.name             || "مجهول",
      gender:  c.estimated_gender || "unknown",
      role:    c.role             || "character",
      sprites: c.sprites          || undefined,  // full-URL sprites map from Gemini
    };
  });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Finds a character's sprites map from the top-level characters array.
 */
function lookupSprites(
  characterName: string,
  normalizedChars: NormalizedCharacter[]
): Record<string, string> | undefined {
  const found = normalizedChars.find(
    (c) => c.name.trim() === characterName.trim()
  );
  return (found as any)?.sprites;
}

/**
 * Picks the best sprite URL for a speaker at a given emotion.
 * Uses the per-line spritePath first, then the sprites map, then undefined.
 */
function resolveStepSprite(
  spritePath: string | undefined,
  sprites: Record<string, string> | undefined,
  emotion: string
): string | undefined {
  if (spritePath && spritePath.startsWith("http")) return spritePath;
  if (sprites) {
    const e = emotion.toLowerCase();
    return sprites[e] || sprites["talking"] || sprites["neutral"];
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Timeline builder
// ---------------------------------------------------------------------------

export function buildTimeline(play: PlayStructure): TimelineTimeline {
  const steps: PlayStep[] = [];
  const normalizedChars = normalizeCharacters(play.characters);

  let stepIndex = 0;

  (play.scenes || []).forEach((scene, sceneIndex) => {
    // Resolve background — prefer Gemini's direct full URL
    const background = getBackgroundAsset(
      scene.background_hint || scene.setting,
      (scene as any).backgroundPath
    );

    const sceneTitle =
      scene.scene_title || `المشهد ${scene.scene_number || sceneIndex + 1}`;

    // Resolve scene-level characters
    let sceneCharacters: CharacterInScene[] = scene.characters || [];
    if (sceneCharacters.length === 0) {
      const uniqueSpeakers = Array.from(
        new Set(scene.dialogue_lines.map((d) => d.character))
      );
      const positions: ("left" | "right" | "center")[] = ["left", "right", "center"];
      sceneCharacters = uniqueSpeakers.map((name, index) => ({
        name,
        position: positions[index % 3],
        sprite: "neutral",
        animation: "entrance",
      }));
    }

    scene.dialogue_lines.forEach((line, lineIndex) => {
      const speakerName   = line.character || "راوي";
      const lineEmotion   = line.emotion   || "neutral";
      const lineSpritePath = (line as any).spritePath;  // direct URL from Gemini

      const stepCharacters: TimelineCharacter[] = sceneCharacters.map((char) => {
        const isSpeaking   = speakerName.trim() === char.name.trim();
        const charEmotion  = isSpeaking ? lineEmotion : (char.sprite || "neutral");
        const charSprites  = lookupSprites(char.name, normalizedChars);

        let animationState: "idle" | "entrance" | "exit" = "idle";
        if (lineIndex === 0 && char.animation !== "idle") {
          animationState = "entrance";
        }

        // Resolve the sprite for this character at this moment
        const resolvedSprite = isSpeaking
          ? resolveStepSprite(lineSpritePath, charSprites, lineEmotion)
          : resolveStepSprite(undefined, charSprites, charEmotion);

        return {
          name:       char.name,
          position:   (char.position || "center") as "left" | "center" | "right",
          emotion:    charEmotion,
          isActive:   isSpeaking || sceneCharacters.length === 1,
          animation:  animationState,
          spritePath: resolvedSprite,
          sprites:    charSprites,
        };
      });

      steps.push({
        stepIndex,
        sceneIndex,
        lineIndex,
        sceneTitle,
        background,
        characters:  stepCharacters,
        speaker:     speakerName,
        text:        line.text    || "",
        emotion:     lineEmotion,
        action:      line.action  || "",
        spritePath:  lineSpritePath ? resolveStepSprite(lineSpritePath, undefined, lineEmotion) : undefined,
        cameraEffect: (line as any).cameraEffect,
        dreamEffect:  (line as any).dreamEffect,
        music:        (line as any).music,
        sfx:          (line as any).sfx,
        ambience:     (line as any).ambience,
      });

      stepIndex++;
    });
  });

  return {
    title:      play.title || "مسرحية بدون عنوان",
    steps,
    characters: normalizedChars,
  };
}