"use client";

import React, { useEffect } from "react";
import { PlayScene, DialogueLine, NormalizedCharacter, CharacterInScene } from "@/types/play";
import { Character } from "./Character";
import { motion, AnimatePresence } from "framer-motion";
import { THEATRE_CONFIG } from "@/lib/theatre/theatre-config";
import { getBackgroundAsset, getCharacterSprite, preloadAssets } from "@/lib/theatre/asset-manager";

interface StageSceneProps {
  scene: PlayScene;
  currentLine?: DialogueLine;
  playCharacters: NormalizedCharacter[];
  nextScene?: PlayScene; // Optional next scene for intelligent preloading
}

export const StageScene = React.memo(function StageScene({
  scene,
  currentLine,
  playCharacters,
  nextScene,
}: StageSceneProps) {
  const sceneCharacters = scene.characters || [];
  const bgImage = getBackgroundAsset(scene.background_hint || scene.setting);

  // Intelligent asset preloading and caching optimizations
  useEffect(() => {
    const assetsToPreload: string[] = [];

    // 1. Gather all sprites for the current scene's characters
    sceneCharacters.forEach((char) => {
      assetsToPreload.push(getCharacterSprite(char.name, char.sprite, false, false));
      assetsToPreload.push(getCharacterSprite(char.name, char.sprite, true, false));
      assetsToPreload.push(getCharacterSprite(char.name, char.sprite, false, true));
    });

    // 2. Gather assets for the next scene to ensure zero-stutter transitions
    if (nextScene) {
      const nextBg = getBackgroundAsset(nextScene.background_hint || nextScene.setting);
      assetsToPreload.push(nextBg);

      const nextChars = nextScene.characters || [];
      nextChars.forEach((char) => {
        assetsToPreload.push(getCharacterSprite(char.name, char.sprite, false, false));
        assetsToPreload.push(getCharacterSprite(char.name, char.sprite, true, false));
      });
    }

    // Trigger asynchronous background preloading
    preloadAssets(assetsToPreload);
  }, [scene, nextScene, sceneCharacters]);

  return (
    <div className="absolute inset-0 z-10 w-full h-full flex flex-col justify-end overflow-hidden bg-black">
      {/* 1. Background Cinematic Cross-fade Layer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={bgImage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }} // Fast, lightweight cinematic fade
          className="absolute inset-0"
          style={{ 
            zIndex: THEATRE_CONFIG.layering.backgroundZIndex,
            transform: "translateZ(0)",
            willChange: "opacity"
          }}
        >
          <img
            src={bgImage}
            alt="Stage Background"
            className="w-full h-full object-cover"
            style={{ 
              transform: "translateZ(0)",
              willChange: "transform"
            }}
          />
          {/* Subtle bottom shadowing for layout blending */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10 opacity-70"></div>
        </motion.div>
      </AnimatePresence>

      {/* 2. Character Layer with Alignment & Proper Layering */}
      <div 
        className="relative w-full h-full pointer-events-none" 
        style={{ 
          zIndex: 20,
          transform: "translateZ(0)",
          willChange: "transform"
        }}
      >
        {sceneCharacters.map((char: CharacterInScene) => {
          const isSpeaking = currentLine?.character?.trim() === char.name.trim();
          
          // Determine emotion dynamically based on speaker state
          const currentEmotion = isSpeaking 
            ? (currentLine?.emotion || char.sprite || "neutral") 
            : (char.sprite || "neutral");
          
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

      {/* 3. Global Ambient Lighting Filter Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none bg-primary/5 mix-blend-overlay opacity-20"
        style={{ zIndex: THEATRE_CONFIG.layering.lightingZIndex }}
      ></div>
    </div>
  );
});
