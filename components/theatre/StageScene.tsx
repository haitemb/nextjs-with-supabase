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
    <div className="absolute inset-0 z-10 w-full h-full flex flex-col justify-end">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src={bgImage}
          alt="Background"
          fill
          className="object-cover opacity-80 transition-opacity duration-1000"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e17] via-transparent to-transparent z-10"></div>
      </div>

      {/* Characters Container */}
      <div className="relative z-20 w-full h-[70vh] flex justify-center items-end px-[10%] pb-[20vh] md:pb-64">
        {participants.map((charName, idx) => {
          const isSpeaking = currentLine?.character?.trim() === charName;
          const position = getCharacterPosition(idx, participants.length, isSpeaking);
          const characterDef = playCharacters.find(c => c.name === charName);

          return (
            <div
              key={charName}
              className="absolute transition-all duration-700 ease-in-out"
              style={{
                left: position.left,
                right: position.right,
                bottom: 0,
                transform: position.transform,
                zIndex: position.zIndex,
              }}
            >
              <CharacterAvatar name={charName} genderHint={characterDef?.gender} isSpeaking={isSpeaking} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
