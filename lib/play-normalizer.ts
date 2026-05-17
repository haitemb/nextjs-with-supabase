import { PlayStructure, NormalizedPlay, NormalizedCharacter, CharacterDef, CharacterInScene } from "@/types/play";

const backgroundMap: Record<string, string> = {
  "bedroom": "/assets/backgrounds/bedroom.png",
  "street": "/assets/backgrounds/street.png",
  "school": "/assets/backgrounds/school.png",
  "dormroom": "/assets/backgrounds/bedroom.png",
  "classroom": "/assets/backgrounds/school.png",
  "outside": "/assets/backgrounds/street.png",
};

export function normalizePlay(play: PlayStructure): NormalizedPlay {
  const characters: NormalizedCharacter[] = play.characters.map((c) => {
    if (typeof c === "string") {
      return {
        name: c,
        gender: "unknown",
        role: "character"
      };
    }
    
    return {
      name: c.name,
      gender: c.estimated_gender || "unknown",
      role: c.role || "character"
    };
  });

  const scenes = (play.scenes || []).map((scene) => {
    // 1. Resolve Background
    let bg = "/assets/backgrounds/bedroom.png"; // fallback
    const setting = (scene.setting || scene.background_hint || "").toLowerCase();
    
    for (const [key, path] of Object.entries(backgroundMap)) {
      if (setting.includes(key)) {
        bg = path;
        break;
      }
    }

    // 2. Resolve Characters and Positions
    let sceneCharacters = scene.characters || [];
    if (sceneCharacters.length === 0) {
      const uniqueSpeakers = Array.from(new Set(scene.dialogue_lines.map(d => d.character)));
      sceneCharacters = uniqueSpeakers.map((name, index) => {
        const positions: ("left" | "center" | "right")[] = ["left", "right", "center"];
        return {
          name,
          position: positions[index % 3],
          sprite: "neutral",
          animation: "entrance"
        };
      });
    }

    return {
      ...scene,
      background_hint: bg,
      characters: sceneCharacters
    };
  });

  return {
    title: play.title || "مسرحية بدون عنوان",
    characters,
    scenes
  };
}
