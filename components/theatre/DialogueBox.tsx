"use client";

import React, { useState, useEffect, useRef } from "react";
import { DialogueLine } from "@/types/play";
import { motion, AnimatePresence } from "framer-motion";
import { THEATRE_CONFIG } from "@/lib/theatre/theatre-config";

interface DialogueBoxProps {
  line?: DialogueLine;
  onNext: () => void;
  onTypingStateChange?: (isTyping: boolean) => void;
  skipTrigger?: number;
  isPlaying?: boolean; // Controls whether dynamic typist runs
}

export const DialogueBox = React.memo(function DialogueBox({
  line,
  onNext,
  onTypingStateChange,
  skipTrigger = 0,
  isPlaying = false,
}: DialogueBoxProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Dynamic typing loop with support for dynamic speeds and play-state constraints
  useEffect(() => {
    if (!line) return;

    // 1. Play state constraint: If play is NOT active (i.e. stopped/paused), render full text instantly
    if (!isPlaying) {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
      setDisplayedText(line.text);
      setIsTyping(false);
      onTypingStateChange?.(false);
      return;
    }

    // 2. Otherwise (isPlaying is true), run the typewriter effect
    setDisplayedText("");
    setIsTyping(true);
    onTypingStateChange?.(true);

    if (typingTimerRef.current) clearInterval(typingTimerRef.current);

    let i = 0;
    const fullText = line.text;
    
    // Dynamic typing speeds: shorter text types almost instantly, longer text types very fast
    let speed = THEATRE_CONFIG.dialogue.typingSpeedMs; // default 20ms
    if (fullText.length < 30) {
      speed = 3;  // Ultra fast (almost instant)
    } else if (fullText.length < 75) {
      speed = 6;  // Very fast
    } else {
      speed = 9;  // Moderately fast, highly legible
    }

    typingTimerRef.current = setInterval(() => {
      setDisplayedText(fullText.slice(0, i + 1));
      i++;
      if (i >= fullText.length) {
        if (typingTimerRef.current) clearInterval(typingTimerRef.current);
        setIsTyping(false);
        onTypingStateChange?.(false);
      }
    }, speed);

    return () => {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    };
  }, [line, isPlaying, onTypingStateChange]);

  // Handle skip trigger increments from parent to immediately complete text
  useEffect(() => {
    if (skipTrigger && skipTrigger > 0 && isTyping && line) {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
      setDisplayedText(line.text);
      setIsTyping(false);
      onTypingStateChange?.(false);
    }
  }, [skipTrigger]);

  if (!line) return <div className="h-44"></div>;

  // Handle click on dialogue box to skip typing or proceed to next
  const handleBoxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isTyping) {
      // Force instant complete
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
      setDisplayedText(line.text);
      setIsTyping(false);
      onTypingStateChange?.(false);
    } else {
      onNext();
    }
  };

  return (
    <div
      onClick={handleBoxClick}
      className="w-full max-w-5xl bg-black/70 border-t border-b border-white/5 p-8 md:p-10 flex flex-col justify-between cursor-pointer relative select-none transition-all duration-300 hover:bg-black/80 shadow-[0_20px_50px_rgba(0,0,0,0.6)] rounded-2xl"
      style={{ 
        zIndex: THEATRE_CONFIG.layering.dialogueBoxZIndex,
        willChange: "transform, opacity"
      }}
    >
      {/* 1. Name TagBadge (RTL Aligned) */}
      <div className="flex justify-end w-full mb-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={line.character}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="text-primary font-black text-2xl tracking-wide border-b border-primary/20 pb-1"
            dir="rtl"
          >
            {line.character || "الراوي"}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 2. Dialogue Content Area */}
      <div className="min-h-[90px] flex items-center justify-end w-full px-2" dir="rtl">
        <p className="text-2xl md:text-3xl text-slate-100 leading-[1.65] font-semibold text-right w-full select-none antialiased">
          {displayedText}
        </p>
      </div>

      {/* 3. Stage Directions */}
      <AnimatePresence>
        {(line.action || line.mood) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            className="mt-4 flex justify-end gap-3 w-full"
            dir="rtl"
          >
            {line.action && (
              <span className="text-[15px] text-primary/70 font-medium italic">
                ( {line.action} )
              </span>
            )}
            {line.mood && !line.action && (
              <span className="text-[15px] text-primary/60 font-medium italic">
                [ {line.mood} ]
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Click Indicator (RTL Optimal) */}
      {!isTyping && (
        <motion.div
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-6 left-8 flex items-center gap-1.5 text-xs text-primary/50 font-bold"
        >
          <span>اضغط للمتابعة</span>
          <span className="w-2 h-2 rounded-full bg-primary/60 shadow-[0_0_6px_rgba(212,175,55,0.4)]"></span>
        </motion.div>
      )}
    </div>
  );
});
