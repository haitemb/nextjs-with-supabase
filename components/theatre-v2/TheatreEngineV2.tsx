"use client";

import React, { useState, useCallback } from "react";
import { LayeredCharacter, EmotionType } from "./LayeredCharacter";

export function TheatreEngineV2() {
  const [emotion, setEmotion] = useState<EmotionType>("neutral");
  const [isTyping, setIsTyping] = useState(false);
  const [currentText, setCurrentText] = useState("");
  const [showDebug, setShowDebug] = useState(false);

  const playSequence = useCallback(() => {
    // Sequence: روان تفكر → تنظر للأسفل → تتكلم → تبتسم → ترمش
    
    // 1. روان تفكر (Thinking)
    setEmotion("thinking");
    setCurrentText("هممم... كيف يمكنني حل هذه المشكلة؟");
    setIsTyping(false);

    // 2. تنظر للأسفل (Looking down) - after 2.5s
    setTimeout(() => {
      setEmotion("looking-down");
      setCurrentText("ربما إذا نظرت إلى الكود عن قرب...");
    }, 2500);

    // 3. تتكلم (Talking) - after 4.5s
    setTimeout(() => {
      setEmotion("neutral");
      setIsTyping(true);
      setCurrentText("أعتقد أنني وجدتها! سأقوم بتجربة هذا الحل الجديد.");
    }, 4500);

    // Stop talking after text "finishes"
    setTimeout(() => {
      setIsTyping(false);
    }, 7500);

    // 4. تبتسم (Smiling) - after 8s
    setTimeout(() => {
      setEmotion("happy");
      setCurrentText("لقد نجح الأمر! المحرك الجديد يعمل بشكل ممتاز.");
    }, 8000);

    // 5. ترمش (Blinking) happens automatically due to framer-motion loop in LayeredCharacter.
    
    // Reset after 12s
    setTimeout(() => {
      setEmotion("neutral");
      setCurrentText("...");
    }, 12000);
  }, []);

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-zinc-950 text-white overflow-hidden">
      {/* Viewport Area */}
      <div className="flex-1 relative flex items-center justify-center bg-zinc-900 border-r border-zinc-800">
        <LayeredCharacter emotion={emotion} isTyping={isTyping} showDebugReference={showDebug} />
        
        {/* Minimal Dialogue Box */}
        {currentText && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[80%] max-w-2xl bg-black/80 border border-white/10 p-6 rounded-xl backdrop-blur-md shadow-2xl z-50">
            <p className="text-xl font-bold text-center" dir="rtl">{currentText}</p>
          </div>
        )}
      </div>

      {/* Controls Area */}
      <div className="w-full md:w-[350px] p-6 flex flex-col gap-8 overflow-y-auto bg-zinc-950">
        <div>
          <h2 className="text-2xl font-black mb-1 tracking-tight">Theatre V2</h2>
          <p className="text-zinc-400 text-sm">Experimental Rendering Engine</p>
        </div>

        <div className="flex flex-col gap-4">
          <button 
            onClick={playSequence}
            className="w-full py-4 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          >
            ▶ Play Full Sequence
          </button>
        </div>

        <div className="flex flex-col gap-6 mt-4">
          {/* Emotion Controls */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Emotions</h3>
            <div className="grid grid-cols-2 gap-2">
              {(["neutral", "happy", "sad", "thinking", "looking-down"] as EmotionType[]).map((e) => (
                <button
                  key={e}
                  onClick={() => setEmotion(e)}
                  className={`py-2 px-3 text-sm rounded-md transition-colors border ${
                    emotion === e 
                      ? "bg-primary/20 border-primary text-primary" 
                      : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Action Controls */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Actions</h3>
            <button
              onClick={() => setIsTyping(!isTyping)}
              className={`w-full py-3 text-sm font-bold rounded-md transition-colors border ${
                isTyping 
                  ? "bg-green-500/20 border-green-500 text-green-400" 
                  : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800"
              }`}
            >
              {isTyping ? "Stop Talking" : "Start Talking"}
            </button>
            <button
              onClick={() => setShowDebug(!showDebug)}
              className={`w-full py-3 text-sm font-bold rounded-md transition-colors border mt-2 ${
                showDebug 
                  ? "bg-purple-500/20 border-purple-500 text-purple-400" 
                  : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800"
              }`}
            >
              {showDebug ? "Hide Reference Overlay" : "Show Reference Overlay"}
            </button>
            <p className="text-xs text-zinc-500 mt-2">
              Note: Blinking and Idle motion are running autonomously via CSS transforms.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
