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
}

export const Character = React.memo(function Character({
  name,
  emotion = "neutral",
  isTalking = false,
  position = "center",
  isActive = true,
}: CharacterProps) {
  const [isBlinking, setIsBlinking] = useState(false);

  // Deterministic Blinking Cycle (No Math.random during render or effects)
  useEffect(() => {
    const cycle = THEATRE_CONFIG.blinking.cycleDurationMs;
    const duration = THEATRE_CONFIG.blinking.blinkDurationMs;

    const interval = setInterval(() => {
      setIsBlinking(true);
      const timer = setTimeout(() => {
        setIsBlinking(false);
      }, duration);
      return () => clearTimeout(timer);
    }, cycle);

    return () => clearInterval(interval);
  }, []);

  // Retrieve clean resolved sprite path from asset manager
  const spritePath = getCharacterSprite(name, emotion, isTalking, isBlinking);

  const normalizedName = name.toLowerCase();
  const isClock = normalizedName.includes("clock") || normalizedName.includes("ساعة") || normalizedName.includes("المنبه");

  // Position alignment coordinates mapping for cinematic stage composition
  let xPos = THEATRE_CONFIG.positions[position] || THEATRE_CONFIG.positions.center;
  if (position === "right") {
    xPos = isClock ? "70%" : "72%"; // Move clock/right characters to the right side with optimal margin
  } else if (position === "left") {
    xPos = "30%"; // Move left characters (like Rawan) to the left side with optimal margin
  }

  // Active character z-indexes and visual highlight filters
  const zIndexVal = isActive
    ? THEATRE_CONFIG.layering.activeSpeakerZIndex
    : THEATRE_CONFIG.layering.inactiveSpeakerZIndex;

  // Dim inactive speaker using simple brightness filter style (no costly blur transitions)
  const filterStyle = {
    filter: isActive ? "brightness(1.0) contrast(1.0)" : "brightness(0.6) contrast(0.95)",
    willChange: "filter, transform",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        type: "tween",
        duration: 0.35,
        ease: "easeOut"
      }}
      className="absolute bottom-0 -translate-x-1/2 w-[55vw] md:w-[70vh] h-[60vh] md:h-[90vh] flex items-end justify-center pointer-events-none transition-all duration-500"
      style={{
        left: xPos,
        zIndex: zIndexVal,
        ...filterStyle,
        transform: "translateX(-50%) translateZ(0)", // GPU promotion
        willChange: "transform, opacity"
      }}
    >
      {/* Slow, subtle breathing vertical ease curve or clock magical floating/rotation */}
      <motion.div
        animate={{
          y: isClock && isTalking
            ? [-4, 4, -4] // Magic floating for clock when talking
            : [0, -2, 0], // Subtle breathing float for girls/narrator
          rotate: isClock && isTalking ? [-2, 2, -2] : 0, // Gentle magical rotation for clock
          scale: isClock && isTalking ? [1.0, 1.04, 1.0] : 1.0, // Magical pulsing outline scale
        }}
        transition={{
          y: {
            duration: isClock && isTalking ? 4.5 : 6,
            repeat: Infinity,
            ease: "easeInOut",
          },
          rotate: {
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          },
          scale: {
            duration: 4.5,
            repeat: Infinity,
            ease: "easeInOut",
          }
        }}
        className="w-full h-full relative flex items-end justify-center"
        style={{
          transform: "translateZ(0)", // GPU promotion
          willChange: "transform"
        }}
      >
        <img
          src={spritePath}
          alt={name}
          className={cn(
            "w-full h-full object-contain transition-all duration-300",
            isClock && isTalking
              ? "drop-shadow-[0_0_30px_rgba(250,204,21,0.85)] filter brightness-110" // Magical golden glowing outline
              : "drop-shadow-[0_20px_40px_rgba(0,0,0,0.55)]"
          )}
          style={{
            imageRendering: "crisp-edges",
            maxHeight: "100%",
            maxWidth: "100%",
            transform: "translateZ(0)", // GPU promotion
            willChange: "transform"
          }}
        />

        {/* Ambient glow accent behind the active speaker or magical clock */}
        {(isActive || (isClock && isTalking)) && (
          <div className={cn(
            "absolute inset-0 blur-[100px] rounded-full -z-10 opacity-20 pointer-events-none",
            isClock && isTalking ? "bg-yellow-400/20" : "bg-primary/5"
          )}></div>
        )}
      </motion.div>
    </motion.div>
  );
});
