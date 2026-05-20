export interface CharacterDef {
  name: string;
  estimated_gender?: "male" | "female" | "unknown";
  role?: string;
}

export interface CharacterInScene {
  name: string;
  sprite?: string;
  position?: "left" | "center" | "right";
  animation?: "idle" | "entrance" | "exit";
}

export interface DialogueLine {
  character: string;
  text: string;
  mood?: string;
  action?: string;
  emotion?: string;
  animation?: string;
  // Optional premium cinematic & future audio support
  cameraEffect?: "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "float" | "none";
  dreamEffect?: boolean;
  music?: string;
  sfx?: string;
  ambience?: string;
}

export interface PlayScene {
  scene_number: number;
  scene_title?: string;
  setting: string;
  background_hint?: string;
  participants?: string[];
  characters?: CharacterInScene[];
  dialogue_lines: DialogueLine[];
  music?: string;
}

export interface PlayStructure {
  title: string;
  characters: (string | CharacterDef)[];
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
