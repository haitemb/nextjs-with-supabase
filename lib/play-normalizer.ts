import { PlayStructure, NormalizedPlay, NormalizedCharacter, CharacterDef } from "@/types/play";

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

  return {
    title: play.title || "مسرحية بدون عنوان",
    characters,
    scenes: play.scenes || []
  };
}
