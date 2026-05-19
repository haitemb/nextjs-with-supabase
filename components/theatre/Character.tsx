"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { THEATRE_CONFIG } from "@/lib/theatre/theatre-config";
import { getCharacterSprite } from "@/lib/theatre/asset-manager";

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

  // Position alignment coordinates mapping from central config
  const xPos = THEATRE_CONFIG.positions[position] || THEATRE_CONFIG.positions.center;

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
      className="absolute bottom-0 -translate-x-1/2 w-[70vh] h-[90vh] flex items-end justify-center pointer-events-none transition-all duration-500"
      style={{ 
        left: xPos,
        zIndex: zIndexVal,
        ...filterStyle,
        transform: "translateX(-50%) translateZ(0)", // GPU promotion
        willChange: "transform, opacity"
      }}
    >
      {/* Slow, subtle breathing vertical ease curve */}
      <motion.div
        animate={{
          y: [0, -2, 0], // Extremely subtle translateY(-2px)
        }}
        transition={{
          y: {
            duration: 6,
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
          className="w-full h-full object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.55)]"
          style={{
            imageRendering: "crisp-edges",
            maxHeight: "100%",
            maxWidth: "100%",
            transform: "translateZ(0)", // GPU promotion
            willChange: "transform"
          }}
        />

        {/* Ambient glow accent behind the active speaker */}
        {isActive && (
          <div className="absolute inset-0 bg-primary/5 blur-[100px] rounded-full -z-10 opacity-20 pointer-events-none"></div>
        )}
      </motion.div>
    </motion.div>
  );
});
