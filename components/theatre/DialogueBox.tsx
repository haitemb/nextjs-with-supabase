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
  isPlaying?: boolean;
}

// ---------------------------------------------------------------------------
// Web Speech API TTS — Arabic voice helper
// ---------------------------------------------------------------------------

let ttsEnabled = true; // global mute toggle (persisted in memory)

function speakArabic(text: string, onEnd?: () => void) {
  if (!ttsEnabled) return;
  if (typeof window === "undefined" || !window.speechSynthesis) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ar-SA";
  utterance.rate = 0.92;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;
  if (onEnd) utterance.onend = onEnd;

  // Voices may not be loaded yet on first call — handle both cases
  const trySpeak = () => {
    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find(
      (v) => v.lang.startsWith("ar") || v.name.toLowerCase().includes("arab")
    );
    if (arabicVoice) {
      utterance.voice = arabicVoice;
    } else {
      // No Arabic voice installed — remove the lang constraint so the
      // browser uses its default voice rather than staying silent
      utterance.lang = "";
      console.warn("[TTS] No Arabic voice found. Install an Arabic voice in Windows Settings → Speech for proper Arabic pronunciation. Using default voice as fallback.");
    }
    window.speechSynthesis.speak(utterance);
  };

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    trySpeak();
  } else {
    // Voices not loaded yet — wait for the voiceschanged event
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.onvoiceschanged = null;
      trySpeak();
    };
    // Fallback: speak anyway after 300ms even if event never fires
    setTimeout(() => {
      if (window.speechSynthesis.speaking) return;
      window.speechSynthesis.speak(utterance);
    }, 300);
  }
}

function stopSpeaking() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const DialogueBox = React.memo(function DialogueBox({
  line,
  onNext,
  onTypingStateChange,
  skipTrigger = 0,
  isPlaying = false,
}: DialogueBoxProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync mute toggle with global flag
  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    ttsEnabled = !ttsEnabled;
    setIsMuted(!ttsEnabled);
    if (!ttsEnabled) stopSpeaking();
  };

  // Typing effect
  useEffect(() => {
    if (!line) return;

    stopSpeaking();

    if (!isPlaying) {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
      setDisplayedText(line.text);
      setIsTyping(false);
      onTypingStateChange?.(false);
      return;
    }

    setDisplayedText("");
    setIsTyping(true);
    onTypingStateChange?.(true);

    if (typingTimerRef.current) clearInterval(typingTimerRef.current);

    let i = 0;
    const fullText = line.text;

    let speed = THEATRE_CONFIG.dialogue.typingSpeedMs;
    if (fullText.length < 30)      speed = 3;
    else if (fullText.length < 75) speed = 6;
    else                           speed = 9;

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

  // TTS — speak every line whenever it changes, regardless of autoplay state
  // Runs in a separate effect so typing and speaking are fully independent
  useEffect(() => {
    if (!line?.text) return;
    // Small delay so browser has time to load voices on first render
    const t = setTimeout(() => speakArabic(line.text), 120);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
  }, [line]);

  // Skip trigger — complete text instantly and stop TTS
  useEffect(() => {
    if (skipTrigger && skipTrigger > 0 && isTyping && line) {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
      setDisplayedText(line.text);
      setIsTyping(false);
      onTypingStateChange?.(false);
      stopSpeaking();
    }
  }, [skipTrigger]);

  if (!line) return <div className="h-44"></div>;

  const handleBoxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isTyping) {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
      setDisplayedText(line.text);
      setIsTyping(false);
      onTypingStateChange?.(false);
      stopSpeaking();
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
        willChange: "transform, opacity",
      }}
    >
      {/* Mute / Unmute Button */}
      <button
        onClick={toggleMute}
        title={isMuted ? "تفعيل الصوت" : "كتم الصوت"}
        className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/50 hover:text-white/80 transition-all"
      >
        {isMuted ? (
          // Speaker off icon
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
            <line x1="23" y1="9" x2="17" y2="15"/>
            <line x1="17" y1="9" x2="23" y2="15"/>
          </svg>
        ) : (
          // Speaker on icon
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
          </svg>
        )}
      </button>

      {/* 1. Character name */}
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

      {/* 2. Dialogue text */}
      <div className="min-h-[90px] flex items-center justify-end w-full px-2" dir="rtl">
        <p className="text-2xl md:text-3xl text-slate-100 leading-[1.65] font-semibold text-right w-full select-none antialiased">
          {displayedText}
        </p>
      </div>

      {/* 3. Stage directions */}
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

      {/* 4. Click indicator */}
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