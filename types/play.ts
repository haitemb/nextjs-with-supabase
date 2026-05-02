export interface CharacterDef {
  name: string;
  estimated_gender?: "male" | "female" | "unknown";
  role?: string;
}

export interface DialogueLine {
  character: string;
  text: string;
  mood?: string;
  action?: string;
}

export interface PlayScene {
  scene_number: number;
  scene_title?: string;
  setting: string;
  background_hint?: string;
  participants?: string[];
  dialogue_lines: DialogueLine[];
}

export interface PlayStructure {
  title: string;
  characters: (string | CharacterDef)[]; // Support both legacy and new structures
  scenes: PlayScene[];
}

export interface NormalizedCharacter {
  name: string;
  gender: "male" | "female" | "unknown";
  role: string;
}

export interface NormalizedPlay {
  title: string;
  characters: NormalizedCharacter[];
  scenes: PlayScene[];
}
