import { PlayScene } from "@/types/play";

export function detectParticipants(scene: PlayScene): string[] {
  if (scene.participants && scene.participants.length > 0) {
    return scene.participants;
  }

  // Fallback: extract unique characters from dialogue lines
  const uniqueNames = new Set<string>();
  for (const line of scene.dialogue_lines) {
    if (line.character && line.character.trim() !== "") {
      uniqueNames.add(line.character.trim());
    }
  }

  return Array.from(uniqueNames);
}
