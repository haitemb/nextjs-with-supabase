import { PlayStructure, NormalizedPlay } from "@/types/play";
import { getBackgroundAsset } from "./theatre/asset-manager";
import { normalizeCharacters } from "./theatre/timeline-executor";

export function normalizePlay(play: PlayStructure): NormalizedPlay {
  const characters = normalizeCharacters(play.characters);

  const scenes = (play.scenes || []).map((scene) => {
    // Prefer Gemini's direct backgroundPath, fall back to hint string
    const bg = getBackgroundAsset(
      scene.background_hint || scene.setting,
      (scene as any).backgroundPath
    );

    let sceneCharacters = scene.characters || [];
    if (sceneCharacters.length === 0) {
      const uniqueSpeakers = Array.from(
        new Set(scene.dialogue_lines.map((d) => d.character))
      );
      sceneCharacters = uniqueSpeakers.map((name, index) => {
        const positions: ("left" | "center" | "right")[] = ["left", "right", "center"];
        return { name, position: positions[index % 3], sprite: "neutral", animation: "entrance" };
      });
    }

    return {
      ...scene,
      background_hint: bg,
      characters: sceneCharacters,
    };
  });

  return {
    title: play.title || "مسرحية بدون عنوان",
    characters,
    scenes,
  };
}