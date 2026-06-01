"use client";

import React, { useEffect } from "react";
import { PlayScene, DialogueLine, NormalizedCharacter, CharacterInScene } from "@/types/play";
import { Character } from "./Character";
import { motion, AnimatePresence } from "framer-motion";
import { THEATRE_CONFIG } from "@/lib/theatre/theatre-config";
import { getBackgroundAsset, preloadAssets } from "@/lib/theatre/asset-manager";

interface StageSceneProps {
  scene: PlayScene;
  currentLine?: DialogueLine;
  playCharacters: NormalizedCharacter[];
  nextScene?: PlayScene;
}

export const StageScene = React.memo(function StageScene({
  scene,
  currentLine,
  playCharacters,
  nextScene,
}: StageSceneProps) {
  const sceneCharacters = scene.characters || [];

  // Resolve background — prefer Gemini's direct backgroundPath, fall back to hint
  const bgImage = getBackgroundAsset(
    scene.background_hint || (scene as any).setting,
    (scene as any).backgroundPath
  );

  // Build a lookup: characterName → sprites map
  // playCharacters comes from timeline.characters which has the sprites map attached
  const spritesLookup = React.useMemo(() => {
    const map: Record<string, Record<string, string>> = {};
    playCharacters.forEach((c) => {
      if ((c as any).sprites) {
        map[c.name.trim()] = (c as any).sprites;
      }
    });
    return map;
  }, [playCharacters]);

  // Intelligent asset preloading
  useEffect(() => {
    const assetsToPreload: string[] = [];

    // Preload all sprites from the sprites maps of current scene characters
    sceneCharacters.forEach((char) => {
      const sprites = spritesLookup[char.name.trim()];
      if (sprites) {
        Object.values(sprites).forEach((url) => assetsToPreload.push(url));
      }
    });

    // Preload next scene background and character sprites
    if (nextScene) {
      const nextBg = getBackgroundAsset(
        nextScene.background_hint || (nextScene as any).setting,
        (nextScene as any).backgroundPath
      );
      assetsToPreload.push(nextBg);

      const nextChars = nextScene.characters || [];
      nextChars.forEach((char) => {
        const sprites = spritesLookup[char.name.trim()];
        if (sprites) {
          Object.values(sprites).forEach((url) => assetsToPreload.push(url));
        }
      });
    }

    preloadAssets(assetsToPreload);
  }, [scene, nextScene, sceneCharacters, spritesLookup]);

  // Cinematic camera system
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
    charAnimate = { scale: 1.0, x: 15, y: 0 };
  } else if (currentLine?.cameraEffect === "pan-right") {
    bgAnimate = { scale: 1.06, x: 35, y: 0 };
    charAnimate = { scale: 1.0, x: -15, y: 0 };
  } else if (currentLine?.cameraEffect === "float") {
    bgAnimate = { scale: 1.03, x: 0, y: 0 };
    charAnimate = { scale: 1.0, x: 0, y: 0 };
  }

  return (
    <div className="absolute inset-0 z-10 w-full h-full flex flex-col justify-end overflow-hidden bg-black">

      {/* 1. Background cross-fade layer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={bgImage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="absolute inset-0"
          style={{ zIndex: THEATRE_CONFIG.layering.backgroundZIndex, transform: "translateZ(0)", willChange: "opacity" }}
        >
          <motion.div
            animate={bgAnimate}
            transition={{ type: "tween", duration: 2.2, ease: "easeOut" }}
            className="w-full h-full relative"
          >
            <img
              src={bgImage}
              alt="Stage Background"
              className="w-full h-full object-cover"
              style={{ transform: "translateZ(0)", willChange: "transform" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10 opacity-70" />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* 2. Character layer */}
      <motion.div
        animate={charAnimate}
        transition={{ type: "tween", duration: 2.2, ease: "easeOut" }}
        className="relative w-full h-full pointer-events-none"
        style={{ zIndex: 20, transform: "translateZ(0)", willChange: "transform" }}
      >
        {sceneCharacters.map((char: CharacterInScene) => {
          const isSpeaking = currentLine?.character?.trim() === char.name.trim();

          // Emotion for this character at this moment
          const currentEmotion = isSpeaking
            ? (currentLine?.emotion || char.sprite || "neutral")
            : (char.sprite || "neutral");

          // Get this character's sprites map
          const charSprites = spritesLookup[char.name.trim()];

          // Resolve the exact sprite URL for this moment:
          // — if speaking: use the line's spritePath, else pick from sprites map by emotion
          // — Character component will also do this as a fallback, but we resolve here first
          const resolvedSpritePath = isSpeaking
            ? (currentLine as any)?.spritePath || charSprites?.[currentEmotion] || charSprites?.["neutral"]
            : charSprites?.[currentEmotion] || charSprites?.["neutral"];

          return (
            <Character
              key={`${char.name}-${scene.scene_number}`}
              name={char.name}
              emotion={currentEmotion}
              isTalking={isSpeaking}
              position={char.position}
              isActive={isSpeaking || sceneCharacters.length === 1}
              spritePath={resolvedSpritePath}
              sprites={charSprites}
            />
          );
        })}
      </motion.div>

      {/* 3. Global ambient lighting overlay */}
      <div
        className="absolute inset-0 pointer-events-none bg-primary/5 mix-blend-overlay opacity-20"
        style={{ zIndex: THEATRE_CONFIG.layering.lightingZIndex }}
      />

      {/* 4. Dreamscape effects */}
      <AnimatePresence>
        {currentLine?.dreamEffect && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.65 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.0 }}
              className="absolute inset-0 z-30 pointer-events-none opacity-60 mix-blend-color-burn"
              style={{
                background:
                  "radial-gradient(circle, rgba(147, 51, 234, 0.05) 45%, rgba(212, 175, 55, 0.22) 85%, rgba(88, 28, 135, 0.45) 100%)",
              }}
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.25 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              className="absolute inset-0 z-35 pointer-events-none bg-gradient-to-tr from-pink-500/10 via-transparent to-purple-500/15 mix-blend-screen"
            />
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
                      `${10 + (Math.sin(i * 123) * 0.5 + 0.5) * 80 + Math.cos(i * 456) * 14}%`,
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