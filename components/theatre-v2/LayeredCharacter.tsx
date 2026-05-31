"use client";

import React from "react";
import { motion } from "framer-motion";

export type EmotionType = "neutral" | "happy" | "sad" | "thinking" | "looking-down";

interface LayeredCharacterProps {
  emotion: EmotionType;
  isTyping: boolean;
  showDebugReference?: boolean;
  className?: string;
}

const ASSET_BASE = "/assets/characters/arab-girl-parts";
const REFERENCE_IMAGE = "/assets/characters/arab-girl/arab-Neutral.png";

// Optional configuration for static alignment correction if canvas bounds slightly drift
const LAYER_OFFSETS: Record<string, { x: number; y: number }> = {
  // Example: "mouth": { x: 0, y: 0 }
};

// Common CSS classes applied to ALL layers to guarantee alignment
const BASE_LAYER_CLASSES = "absolute top-0 left-0 w-full h-full object-contain pointer-events-none";

// --- MEMOIZED LAYER COMPONENTS ---

// 1. Static Layer (No animations at all)
const StaticLayer = React.memo(({ src, zIndex, name }: { src: string; zIndex: number; name: string }) => {
  const offset = LAYER_OFFSETS[name] || { x: 0, y: 0 };
  
  // If there's an offset needed, use transform. Otherwise, keep it clean.
  const style: React.CSSProperties = { 
    zIndex,
    transformOrigin: "center",
    ...(offset.x || offset.y ? { transform: `translate(${offset.x}px, ${offset.y}px)` } : {})
  };

  return (
    <img
      src={`${ASSET_BASE}/${src}`}
      alt={name}
      className={BASE_LAYER_CLASSES}
      style={style}
    />
  );
});
StaticLayer.displayName = "StaticLayer";

// 2. Eyebrows Layer (Animated by emotion)
const EyebrowsLayer = React.memo(({ emotion }: { emotion: EmotionType }) => {
  const offsetL = LAYER_OFFSETS["eyebrow-l"] || { x: 0, y: 0 };
  const offsetR = LAYER_OFFSETS["eyebrow-r"] || { x: 0, y: 0 };

  const variantsL = {
    neutral: { x: offsetL.x, y: offsetL.y, rotateZ: 0 },
    happy: { x: offsetL.x, y: offsetL.y - 3, rotateZ: 0 },
    sad: { x: offsetL.x, y: offsetL.y + 2, rotateZ: 10 },
    thinking: { x: offsetL.x, y: offsetL.y - 5, rotateZ: 5 },
    "looking-down": { x: offsetL.x, y: offsetL.y + 2, rotateZ: 0 },
  };

  const variantsR = {
    neutral: { x: offsetR.x, y: offsetR.y, rotateZ: 0 },
    happy: { x: offsetR.x, y: offsetR.y - 3, rotateZ: 0 },
    sad: { x: offsetR.x, y: offsetR.y + 2, rotateZ: -10 },
    thinking: { x: offsetR.x, y: offsetR.y, rotateZ: 0 },
    "looking-down": { x: offsetR.x, y: offsetR.y + 2, rotateZ: 0 },
  };

  return (
    <>
      <motion.img
        src={`${ASSET_BASE}/eyebrow-l.png`}
        alt="eyebrow-l"
        className={BASE_LAYER_CLASSES}
        style={{ zIndex: 10, transformOrigin: "center" }}
        initial={false}
        animate={variantsL[emotion]}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      />
      <motion.img
        src={`${ASSET_BASE}/eyebrow-r.png`}
        alt="eyebrow-r"
        className={BASE_LAYER_CLASSES}
        style={{ zIndex: 10, transformOrigin: "center" }}
        initial={false}
        animate={variantsR[emotion]}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      />
    </>
  );
});
EyebrowsLayer.displayName = "EyebrowsLayer";

// 3. Irides Layer (Animated by emotion)
const IridesLayer = React.memo(({ emotion }: { emotion: EmotionType }) => {
  const offsetL = LAYER_OFFSETS["irides-l"] || { x: 0, y: 0 };
  const offsetR = LAYER_OFFSETS["irides-r"] || { x: 0, y: 0 };

  const variantsL = {
    neutral: { x: offsetL.x, y: offsetL.y },
    happy: { x: offsetL.x, y: offsetL.y },
    sad: { x: offsetL.x, y: offsetL.y + 2 },
    thinking: { x: offsetL.x - 4, y: offsetL.y - 2 },
    "looking-down": { x: offsetL.x, y: offsetL.y + 5 },
  };

  const variantsR = {
    neutral: { x: offsetR.x, y: offsetR.y },
    happy: { x: offsetR.x, y: offsetR.y },
    sad: { x: offsetR.x, y: offsetR.y + 2 },
    thinking: { x: offsetR.x - 4, y: offsetR.y - 2 },
    "looking-down": { x: offsetR.x, y: offsetR.y + 5 },
  };

  return (
    <>
      <motion.img
        src={`${ASSET_BASE}/irides-l.png`}
        alt="irides-l"
        className={BASE_LAYER_CLASSES}
        style={{ zIndex: 8, transformOrigin: "center" }}
        initial={false}
        animate={variantsL[emotion]}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      />
      <motion.img
        src={`${ASSET_BASE}/irides-r.png`}
        alt="irides-r"
        className={BASE_LAYER_CLASSES}
        style={{ zIndex: 8, transformOrigin: "center" }}
        initial={false}
        animate={variantsR[emotion]}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      />
    </>
  );
});
IridesLayer.displayName = "IridesLayer";

// 4. Blinking Layer (Eyewhite + Eyelash)
const BlinkingLayer = React.memo(() => {
  const ewOffsetL = LAYER_OFFSETS["eyewhite-l"] || { x: 0, y: 0 };
  const ewOffsetR = LAYER_OFFSETS["eyewhite-r"] || { x: 0, y: 0 };
  const elOffsetL = LAYER_OFFSETS["eyelash-l"] || { x: 0, y: 0 };
  const elOffsetR = LAYER_OFFSETS["eyelash-r"] || { x: 0, y: 0 };

  const blinkTransition = {
    duration: 4,
    times: [0, 0.94, 0.97, 1], // Stays neutral for 94% of the time, blinks at the end
    repeat: Infinity,
    repeatType: "loop" as const,
    ease: "easeInOut",
  };

  return (
    <>
      {/* Eyewhites */}
      <motion.img
        src={`${ASSET_BASE}/eyewhite-l.png`}
        className={BASE_LAYER_CLASSES}
        style={{ zIndex: 7, transformOrigin: "center" }}
        animate={{ scaleY: [1, 1, 0.1, 1], x: ewOffsetL.x, y: ewOffsetL.y }}
        transition={blinkTransition}
      />
      <motion.img
        src={`${ASSET_BASE}/eyewhite-r.png`}
        className={BASE_LAYER_CLASSES}
        style={{ zIndex: 7, transformOrigin: "center" }}
        animate={{ scaleY: [1, 1, 0.1, 1], x: ewOffsetR.x, y: ewOffsetR.y }}
        transition={blinkTransition}
      />
      {/* Eyelashes */}
      <motion.img
        src={`${ASSET_BASE}/eyelash-l.png`}
        className={BASE_LAYER_CLASSES}
        style={{ zIndex: 9, transformOrigin: "center" }}
        animate={{ y: [elOffsetL.y, elOffsetL.y, elOffsetL.y + 4, elOffsetL.y], x: elOffsetL.x }}
        transition={blinkTransition}
      />
      <motion.img
        src={`${ASSET_BASE}/eyelash-r.png`}
        className={BASE_LAYER_CLASSES}
        style={{ zIndex: 9, transformOrigin: "center" }}
        animate={{ y: [elOffsetR.y, elOffsetR.y, elOffsetR.y + 4, elOffsetR.y], x: elOffsetR.x }}
        transition={blinkTransition}
      />
    </>
  );
});
BlinkingLayer.displayName = "BlinkingLayer";

// 5. Mouth Layer (Animated by typing and emotion)
const MouthLayer = React.memo(({ isTyping, emotion }: { isTyping: boolean; emotion: EmotionType }) => {
  const offset = LAYER_OFFSETS["mouth"] || { x: 0, y: 0 };

  const emotionVariants = {
    neutral: { scaleX: 1, scaleY: 1, y: offset.y, x: offset.x },
    happy: { scaleX: 1.1, scaleY: 1.1, y: offset.y - 1, x: offset.x },
    sad: { scaleX: 0.9, scaleY: 0.8, y: offset.y + 1, x: offset.x },
    thinking: { scaleX: 0.9, scaleY: 1, y: offset.y, x: offset.x },
    "looking-down": { scaleX: 1, scaleY: 1, y: offset.y, x: offset.x },
  };

  const talkingAnimation = isTyping
    ? { 
        scaleY: [1, 1.3, 0.8, 1.1, 1], 
        y: offset.y, 
        x: offset.x,
        transition: { repeat: Infinity, duration: 0.4 } 
      }
    : { 
        ...emotionVariants[emotion], 
        transition: { type: "spring", stiffness: 300, damping: 25 } 
      };

  return (
    <motion.img
      src={`${ASSET_BASE}/mouth.png`}
      alt="mouth"
      className={BASE_LAYER_CLASSES}
      style={{ zIndex: 11, transformOrigin: "center" }}
      initial={false}
      animate={talkingAnimation}
    />
  );
});
MouthLayer.displayName = "MouthLayer";

// --- MAIN CHARACTER COMPONENT ---

export function LayeredCharacter({ emotion, isTyping, showDebugReference = false, className = "" }: LayeredCharacterProps) {
  // Idle motion applied ONLY to the parent container
  const idleAnimation = {
    y: [0, -4, 0],
  };

  return (
    <motion.div
      className={`relative w-[600px] h-[800px] ${className}`}
      animate={idleAnimation}
      transition={{
        duration: 5,
        repeat: Infinity,
        repeatType: "mirror",
        ease: "easeInOut",
      }}
    >
      {showDebugReference && (
        <img 
          src={REFERENCE_IMAGE} 
          alt="Ground Truth Reference" 
          className="absolute top-0 left-0 w-full h-full object-contain pointer-events-none"
          style={{ zIndex: 100, opacity: 0.3 }}
        />
      )}

      <StaticLayer name="black hair" src="black hair.png" zIndex={1} />
      <StaticLayer name="neck" src="neck.png" zIndex={2} />
      <StaticLayer name="legwear" src="legwear.png" zIndex={2} />
      <StaticLayer name="topwear" src="topwear.png" zIndex={3} />
      <StaticLayer name="face" src="face.png" zIndex={4} />
      
      {/* Ears are separate layers but static for now */}
      <StaticLayer name="ears-l" src="ears-l.png" zIndex={5} />
      <StaticLayer name="ears-r" src="ears-r.png" zIndex={5} />
      
      <StaticLayer name="nose" src="nose.png" zIndex={6} />

      {/* Memoized Dynamic Layers */}
      <BlinkingLayer />
      <IridesLayer emotion={emotion} />
      <EyebrowsLayer emotion={emotion} />
      <MouthLayer isTyping={isTyping} emotion={emotion} />

      <StaticLayer name="front hair" src="front hair.png" zIndex={12} />
      <StaticLayer name="handwear-l" src="handwear-l.png" zIndex={13} />
      <StaticLayer name="handwear-r" src="handwear-r.png" zIndex={13} />
    </motion.div>
  );
}
