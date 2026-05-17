"use client";

import React, { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";

interface CharacterProps {
  name: string;
  emotion?: string;
  isTalking?: boolean;
  position?: "left" | "center" | "right";
  isActive?: boolean;
}

export function Character({ 
  name, 
  emotion = "neutral", 
  isTalking = false, 
  position = "center", 
  isActive = true 
}: CharacterProps) {
  const [isBlinking, setIsBlinking] = useState(false);

  // Random blinking logic
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      if (Math.random() > 0.8) {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 150);
      }
    }, 3000);
    return () => clearInterval(blinkInterval);
  }, []);

  const spritePath = useMemo(() => {
    const base = "/assets/characters/blond-girl/";
    
    // Map character names to our main "blond-girl" assets
    // This is the "Orchestration" layer for assets
    const isMainGirl = name.includes("girl") || name === "روان" || name === "الفتاة" || name === "Blond Girl";
    
    if (isMainGirl) {
      if (isBlinking && !isTalking) return `${base}blink.png`;
      
      const isSad = emotion.toLowerCase().includes("sad") || emotion.toLowerCase().includes("حزين");
      
      if (isTalking) {
        return isSad ? `${base}sad_talking.png` : `${base}talking.png`;
      }
      return isSad ? `${base}sad.png` : `${base}neutral.png`;
    }

    // Default fallback
    return `${base}neutral.png`;
  }, [name, emotion, isTalking, isBlinking]);

  // Position mapping
  const xPos = {
    left: "25%",
    center: "50%",
    right: "75%",
  }[position] || "50%";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 50 }}
      animate={{ 
        opacity: 1, 
        scale: isActive ? 1.05 : 0.95, 
        y: 0,
        filter: isActive ? "brightness(1) blur(0px)" : "brightness(0.6) blur(2px)",
        zIndex: isActive ? 20 : 10
      }}
      transition={{ 
        type: "spring", 
        stiffness: 60, 
        damping: 15,
        opacity: { duration: 0.5 }
      }}
      className="absolute bottom-0 -translate-x-1/2 w-[70vh] h-[90vh] flex items-end justify-center pointer-events-none transition-all duration-700"
      style={{ left: xPos }}
    >
      {/* Idle Breathing Animation */}
      <motion.div
        animate={{ 
          y: [0, -8, 0],
          scale: isTalking ? [1, 1.01, 1] : 1
        }}
        transition={{ 
          y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
          scale: { duration: 0.2, repeat: isTalking ? Infinity : 0 }
        }}
        className="w-full h-full relative flex items-end justify-center"
      >
        <img
          src={spritePath}
          alt={name}
          className="w-full h-full object-contain drop-shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
          style={{ 
            imageRendering: 'crisp-edges',
            maxHeight: '100%',
            maxWidth: '100%'
          }}
        />
        
        {/* Subtle Glow for Active Speaker */}
        {isActive && (
          <div className="absolute inset-0 bg-primary/5 blur-[100px] rounded-full -z-10 opacity-30 animate-pulse"></div>
        )}
      </motion.div>
    </motion.div>
  );
}
