"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { THEATRE_CONFIG } from "@/lib/theatre/theatre-config";
import { getCharacterSprite } from "@/lib/theatre/asset-manager";
import { cn } from "@/lib/utils";

interface CharacterProps {
  name: string;
  emotion?: string;
  isTalking?: boolean;
  position?: "left" | "center" | "right";
  isActive?: boolean;
  /** Direct sprite URL for this exact moment — from Gemini's spritePath */
  spritePath?: string;
  /** Full sprites map for this character — { neutral, talking, sad, ... } */
  sprites?: Record<string, string>;
}

export const Character = React.memo(function Character({
  name,
  emotion = "neutral",
  isTalking = false,
  position = "center",
  isActive = true,
  spritePath,
  sprites,
}: CharacterProps) {
  const [isBlinking, setIsBlinking] = useState(false);

  // Deterministic Blinking Cycle
  useEffect(() => {
    const cycle = THEATRE_CONFIG.blinking.cycleDurationMs;
    const duration = THEATRE_CONFIG.blinking.blinkDurationMs;

    const interval = setInterval(() => {
      setIsBlinking(true);
      const timer = setTimeout(() => setIsBlinking(false), duration);
      return () => clearTimeout(timer);
    }, cycle);

    return () => clearInterval(interval);
  }, []);

  // ── Sprite resolution priority ──────────────────────────────────────────
  // 1. Direct per-line URL from Gemini  (most accurate)
  // 2. Emotion lookup in the character's sprites map
  // 3. Legacy name-based fallback for old cached plays
  const resolvedSprite =
    spritePath ||
    getCharacterSprite(name, emotion, isTalking, isBlinking, undefined, sprites);

  const normalizedName = name.toLowerCase();
  const isClock =
    normalizedName.includes("clock") ||
    normalizedName.includes("ساعة") ||
    normalizedName.includes("المنبه");

  // Position alignment
  let xPos = THEATRE_CONFIG.positions[position] || THEATRE_CONFIG.positions.center;
  if (position === "right") xPos = isClock ? "70%" : "72%";
  else if (position === "left") xPos = "30%";

  const zIndexVal = isActive
    ? THEATRE_CONFIG.layering.activeSpeakerZIndex
    : THEATRE_CONFIG.layering.inactiveSpeakerZIndex;

  const filterStyle = {
    filter: isActive
      ? "brightness(1.0) contrast(1.0)"
      : "brightness(0.6) contrast(0.95)",
    willChange: "filter, transform",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "tween", duration: 0.35, ease: "easeOut" }}
      className="absolute bottom-0 -translate-x-1/2 w-[55vw] md:w-[70vh] h-[60vh] md:h-[90vh] flex items-end justify-center pointer-events-none transition-all duration-500"
      style={{
        left: xPos,
        zIndex: zIndexVal,
        ...filterStyle,
        transform: "translateX(-50%) translateZ(0)",
        willChange: "transform, opacity",
      }}
    >
      <motion.div
        animate={{
          y: isClock && isTalking ? [-4, 4, -4] : [0, -2, 0],
          rotate: isClock && isTalking ? [-2, 2, -2] : 0,
          scale: isClock && isTalking ? [1.0, 1.04, 1.0] : 1.0,
        }}
        transition={{
          y: { duration: isClock && isTalking ? 4.5 : 6, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 4, repeat: Infinity, ease: "easeInOut" },
          scale: { duration: 4.5, repeat: Infinity, ease: "easeInOut" },
        }}
        className="w-full h-full relative flex items-end justify-center"
        style={{ transform: "translateZ(0)", willChange: "transform" }}
      >
        <img
          src={resolvedSprite}
          alt={name}
          className={cn(
            "w-full h-full object-contain transition-all duration-300",
            isClock && isTalking
              ? "drop-shadow-[0_0_30px_rgba(250,204,21,0.85)] filter brightness-110"
              : "drop-shadow-[0_20px_40px_rgba(0,0,0,0.55)]"
          )}
          style={{
            imageRendering: "crisp-edges",
            maxHeight: "100%",
            maxWidth: "100%",
            transform: "translateZ(0)",
            willChange: "transform",
          }}
        />

        {(isActive || (isClock && isTalking)) && (
          <div
            className={cn(
              "absolute inset-0 blur-[100px] rounded-full -z-10 opacity-20 pointer-events-none",
              isClock && isTalking ? "bg-yellow-400/20" : "bg-primary/5"
            )}
          />
        )}
      </motion.div>
    </motion.div>
  );
});