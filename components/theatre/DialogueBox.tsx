"use client";

import React, { useState, useEffect } from "react";
import { DialogueLine } from "@/types/play";
import { motion, AnimatePresence } from "framer-motion";

export function DialogueBox({ line }: { line?: DialogueLine }) {
  const [displayedText, setDisplayedText] = useState("");
  
  // Typing Effect
  useEffect(() => {
    if (!line) return;
    
    setDisplayedText("");
    let i = 0;
    const fullText = line.text;
    const speed = 25; // Speed of typing
    
    const timer = setInterval(() => {
      setDisplayedText(fullText.slice(0, i + 1));
      i++;
      if (i >= fullText.length) clearInterval(timer);
    }, speed);
    
    return () => clearInterval(timer);
  }, [line]);

  if (!line) return <div className="h-40"></div>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full max-w-6xl glass-morphism rounded-[3rem] p-10 md:p-14 flex flex-col items-center text-center shadow-[0_40px_120px_rgba(0,0,0,0.7)] relative z-50 border border-white/5"
    >
      {/* Character Name Badge */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={line.character}
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -10 }}
          transition={{ duration: 0.3 }}
          className="absolute -top-7 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-14 py-3.5 rounded-full font-black text-2xl tracking-wide shadow-[0_12px_40px_rgba(212,175,55,0.4)] border-2 border-background/20 z-10"
        >
           {line.character || "راوي"}
        </motion.div>
      </AnimatePresence>
      
      {/* Dialogue Text Container */}
      <div className="min-h-[120px] flex items-center justify-center w-full px-4">
        <h2 className="text-3xl md:text-5xl text-foreground leading-[1.7] tracking-wide font-bold drop-shadow-sm select-none antialiased" dir="rtl">
          "{displayedText}"
        </h2>
      </div>
      
      {/* Stage Direction / Action */}
      <AnimatePresence>
        {(line.action || line.mood) && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 flex gap-6 items-center justify-center"
          >
            {line.action && (
              <p className="text-xl md:text-2xl text-primary/70 italic font-medium px-6 py-2 bg-primary/5 rounded-2xl border border-primary/10">
                ( {line.action} )
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Bottom Visual Accent */}
      <div className="absolute bottom-6 w-32 h-[3px] bg-gradient-to-r from-transparent via-primary/30 to-transparent rounded-full"></div>
      
      {/* Waiting for Click Indicator */}
      <motion.div 
        animate={{ opacity: [0.3, 0.8, 0.3], y: [0, 4, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 right-12 w-5 h-5 rounded-full bg-primary/40 shadow-[0_0_15px_rgba(212,175,55,0.4)]"
      />
    </motion.div>
  );
}
