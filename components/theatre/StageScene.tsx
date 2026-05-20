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

  // Cinematic camera system coordinates & depth parallax calculations
  let bgAnimate = { scale: 1.0, x: 0, y: 0 };
  let charAnimate = { scale: 1.0, x: 0, y: 0 };

  if (currentLine?.cameraEffect === "zoom-in") {
    bgAnimate = { scale: 1.09, x: 0, y: -12 };
    charAnimate = { scale: 1.04, x: 0, y: 6 };
  } else if (currentLine?.cameraEffect === "zoom-out") {
    bgAnimate = { scale: 1.0, x: 0, y: 0 };
    charAnimate = { scale: 1.0, x: 0, y: 0 };
  } else if (currentLine?.cameraEffect === "pan-left") {
    bgAnimate = { scale: 1.06, x: -35, y: 0 };
    charAnimate = { scale: 1.0, x: 15, y: 0 }; // Parallax opposite drift
  } else if (currentLine?.cameraEffect === "pan-right") {
    bgAnimate = { scale: 1.06, x: 35, y: 0 };
    charAnimate = { scale: 1.0, x: -15, y: 0 }; // Parallax opposite drift
  } else if (currentLine?.cameraEffect === "float") {
    bgAnimate = { scale: 1.03, x: 0, y: 0 };
    charAnimate = { scale: 1.0, x: 0, y: 0 };
  }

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
          {/* Nested Camera Animate/Parallax Layer */}
          <motion.div
            animate={bgAnimate}
            transition={{ type: "tween", duration: 2.2, ease: "easeOut" }}
            className="w-full h-full relative"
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
        </motion.div>
      </AnimatePresence>

      {/* 2. Character Layer with Alignment & Parallax */}
      <motion.div 
        animate={charAnimate}
        transition={{ type: "tween", duration: 2.2, ease: "easeOut" }}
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
      </motion.div>

      {/* 3. Global Ambient Lighting Filter Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none bg-primary/5 mix-blend-overlay opacity-20"
        style={{ zIndex: THEATRE_CONFIG.layering.lightingZIndex }}
      ></div>

      {/* 4. Dreamscape Magic Visual Effects & Vignettes */}
      <AnimatePresence>
        {currentLine?.dreamEffect && (
          <>
            {/* Vignette Gold & Purple Blur Edge */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.65 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.0 }}
              className="absolute inset-0 z-30 pointer-events-none opacity-60 mix-blend-color-burn"
              style={{
                background: "radial-gradient(circle, rgba(147, 51, 234, 0.05) 45%, rgba(212, 175, 55, 0.22) 85%, rgba(88, 28, 135, 0.45) 100%)",
              }}
            />

            {/* Ambient Purple Spark Highlight */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.25 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              className="absolute inset-0 z-35 pointer-events-none bg-gradient-to-tr from-pink-500/10 via-transparent to-purple-500/15 mix-blend-screen"
            />

            {/* Drifting glowing golden particulate bubbles */}
            <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{
                    opacity: 0,
                    x: `${10 + (Math.sin(i * 123) * 0.5 + 0.5) * 80}%`,
                    y: "110%",
                    scale: 0.5 + Math.abs(Math.sin(i * 999)) * 1.5,
                  }}
                  animate={{
                    opacity: [0, 0.85, 0.85, 0],
                    y: "-10%",
                    x: [
                      `${10 + (Math.sin(i * 123) * 0.5 + 0.5) * 80}%`,
                      `${10 + (Math.sin(i * 123) * 0.5 + 0.5) * 80 + Math.cos(i * 456) * 14}%`
                    ],
                  }}
                  transition={{
                    duration: 5.5 + Math.abs(Math.cos(i * 789)) * 7.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.45,
                  }}
                  className="absolute w-2 h-2 rounded-full bg-yellow-400/40 blur-[1px] shadow-[0_0_12px_rgba(250,204,21,0.65)]"
                />
              ))}
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
});
