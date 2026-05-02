"use client";

import React, { useMemo } from "react";
import { PlayScene, DialogueLine, NormalizedCharacter } from "@/types/play";
import { matchBackground } from "@/lib/scene-matcher";
import { detectParticipants } from "@/lib/participant-detector";
import { getCharacterPosition } from "@/lib/position-engine";
import { CharacterAvatar } from "./CharacterAvatar";
import Image from "next/image";

interface StageSceneProps {
  scene: PlayScene;
  currentLine?: DialogueLine;
  playCharacters: NormalizedCharacter[];
}

export function StageScene({ scene, currentLine, playCharacters }: StageSceneProps) {
  const bgImage = useMemo(() => matchBackground(scene.setting, scene.background_hint), [scene]);
  const participants = useMemo(() => detectParticipants(scene), [scene]);

  return (
    <div className="relative w-full flex-grow overflow-hidden bg-black flex items-end justify-center">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src={bgImage}
          alt="Background"
          fill
          className="object-cover opacity-60 transition-opacity duration-1000"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/80"></div>
      </div>

      {/* Setting indicator */}
      <div className="absolute top-4 right-4 z-20 bg-black/60 px-4 py-2 rounded-full text-white/80 text-sm backdrop-blur-sm border border-white/10 rtl" dir="rtl">
        {scene.scene_number && <span className="font-bold ml-2">المشهد {scene.scene_number}:</span>}
        {scene.setting}
      </div>

      {/* Characters */}
      <div className="relative w-full h-[60%] z-10 mx-auto max-w-4xl px-10">
        {participants.map((charName, idx) => {
          const isSpeaking = currentLine?.character?.trim() === charName;
          const position = getCharacterPosition(idx, participants.length, isSpeaking);
          const characterDef = playCharacters.find(c => c.name === charName);

          return (
            <div
              key={charName}
              className="absolute bottom-0 transition-all duration-500 ease-in-out"
              style={{
                left: position.left,
                right: position.right,
                transform: position.transform,
                zIndex: position.zIndex,
                opacity: isSpeaking ? 1 : 0.6,
                filter: isSpeaking ? "drop-shadow(0 0 20px rgba(255,255,255,0.2)) brightness(1.1)" : "brightness(0.7)"
              }}
            >
              <CharacterAvatar name={charName} genderHint={characterDef?.gender} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
