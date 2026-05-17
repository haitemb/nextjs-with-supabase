"use client";

import React from "react";
import { PlayScene, DialogueLine, NormalizedCharacter, CharacterInScene } from "@/types/play";
import { Character } from "./Character";
import { motion, AnimatePresence } from "framer-motion";

interface StageSceneProps {
  scene: PlayScene;
  currentLine?: DialogueLine;
  playCharacters: NormalizedCharacter[];
}

export function StageScene({ scene, currentLine, playCharacters }: StageSceneProps) {
  // The normalizer ensures background_hint is a path and characters is an array
  const sceneCharacters = scene.characters || [];
  const bgImage = scene.background_hint || "/assets/backgrounds/bedroom.png";

  return (
    <div className="absolute inset-0 z-10 w-full h-full flex flex-col justify-end overflow-hidden bg-black">
      {/* 1. Background Layer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={bgImage}
          initial={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 1.05, filter: "blur(5px)" }}
          transition={{ duration: 1.5, ease: "circOut" }}
          className="absolute inset-0 z-0"
        >
          <img
            src={bgImage}
            alt="Background"
            className="w-full h-full object-cover"
          />
          {/* Cinematic Vignette & Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 opacity-80"></div>
          <div className="absolute inset-0 bg-black/10 z-10 shadow-[inset_0_0_200px_rgba(0,0,0,0.4)]"></div>
        </motion.div>
      </AnimatePresence>

      {/* 2. Character Layer */}
      <div className="relative z-20 w-full h-full pointer-events-none">
        {sceneCharacters.map((char: CharacterInScene) => {
          // Check if this character is currently speaking
          const isSpeaking = currentLine?.character?.trim() === char.name;
          
          // Determine emotion: use current dialogue emotion if speaking, otherwise scene default
          const currentEmotion = isSpeaking ? (currentLine?.emotion || char.sprite) : char.sprite;
          
          return (
            <Character
              key={`${char.name}-${scene.scene_number}`}
              name={char.name}
              emotion={currentEmotion}
              isTalking={isSpeaking}
              position={char.position}
              isActive={isSpeaking || sceneCharacters.length === 1}
            />
          );
        })}
      </div>

      {/* 3. Global Lighting/Atmosphere Layer */}
      <div className="absolute inset-0 z-30 pointer-events-none bg-primary/5 mix-blend-overlay opacity-30"></div>
    </div>
  );
}
