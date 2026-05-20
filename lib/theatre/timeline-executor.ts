import { PlayStructure, PlayScene, DialogueLine, CharacterInScene, NormalizedPlay, NormalizedCharacter } from "@/types/play";
import { getBackgroundAsset } from "./asset-manager";

export interface TimelineCharacter {
  name: string;
  position: "left" | "center" | "right";
  emotion: string;
  isActive: boolean;
  animation: "idle" | "entrance" | "exit";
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
  // Optional Cinematic & Audio parameters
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

/**
 * Normalizes characters from the raw structure
 */
export function normalizeCharacters(rawCharacters: any[]): NormalizedCharacter[] {
  return (rawCharacters || []).map((c) => {
    if (typeof c === "string") {
      return {
        name: c,
        gender: "unknown",
        role: "character"
      };
    }
    return {
      name: c.name || "مجهول",
      gender: c.estimated_gender || "unknown",
      role: c.role || "character"
    };
  });
}

/**
 * Converts a raw PlayStructure into a flattened Timeline system
 */
export function buildTimeline(play: PlayStructure): TimelineTimeline {
  const steps: PlayStep[] = [];
  const normalizedChars = normalizeCharacters(play.characters);

  let stepIndex = 0;
  
  (play.scenes || []).forEach((scene, sceneIndex) => {
    const background = getBackgroundAsset(scene.background_hint || scene.setting);
    const sceneTitle = scene.scene_title || `المشهد ${scene.scene_number || sceneIndex + 1}`;
    
    // Resolve characters in the scene
    let sceneCharacters = scene.characters || [];
    
    // If no scene characters are specified, infer them from dialogue speakers
    if (sceneCharacters.length === 0) {
      const uniqueSpeakers = Array.from(new Set(scene.dialogue_lines.map(d => d.character)));
      const positions: ("left" | "right" | "center")[] = ["left", "right", "center"];
      sceneCharacters = uniqueSpeakers.map((name, index) => ({
        name,
        position: positions[index % 3],
        sprite: "neutral",
        animation: "entrance"
      }));
    }

    // Build timeline step for each dialogue line
    scene.dialogue_lines.forEach((line, lineIndex) => {
      const speakerName = line.character || "راوي";

      // Formulate the characters layer for this specific step
      const stepCharacters: TimelineCharacter[] = sceneCharacters.map((char) => {
        const isSpeaking = speakerName.trim() === char.name.trim();
        const currentEmotion = isSpeaking ? (line.emotion || char.sprite || "neutral") : (char.sprite || "neutral");
        
        // Entrances are played on first dialog step or if specified
        let animationState: "idle" | "entrance" | "exit" = "idle";
        if (lineIndex === 0 && char.animation !== "idle") {
          animationState = "entrance";
        }

        return {
          name: char.name,
          position: (char.position || "center") as "left" | "center" | "right",
          emotion: currentEmotion,
          isActive: isSpeaking || sceneCharacters.length === 1,
          animation: animationState
        };
      });

      steps.push({
        stepIndex,
        sceneIndex,
        lineIndex,
        sceneTitle,
        background,
        characters: stepCharacters,
        speaker: speakerName,
        text: line.text || "",
        emotion: line.emotion || "neutral",
        action: line.action || "",
        // Forward cinematic metadata
        cameraEffect: line.cameraEffect,
        dreamEffect: line.dreamEffect,
        music: line.music,
        sfx: line.sfx,
        ambience: line.ambience,
      });

      stepIndex++;
    });
  });

  return {
    title: play.title || "مسرحية بدون عنوان",
    steps,
    characters: normalizedChars,
  };
}
