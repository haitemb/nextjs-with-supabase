"use client";

import React from "react";
import { DialogueLine } from "@/types/play";

export function DialogueBox({ line }: { line?: DialogueLine }) {
  if (!line) return <div className="h-24"></div>;

  return (
    <div 
      className="bg-black/70 backdrop-blur-md border-t-2 border-r-2 border-l-2 border-white/20 rounded-t-2xl p-6 mx-auto max-w-3xl shadow-2xl relative"
      dir="rtl"
    >
      <div className="flex items-center gap-3 mb-2">
        <h3 className="text-2xl font-bold text-amber-400 drop-shadow-md">
          {line.character}
        </h3>
        {line.mood && (
          <span className="text-sm px-2 py-0.5 rounded-full bg-white/10 text-white/70">
            ({line.mood})
          </span>
        )}
      </div>
      
      <p className="text-xl md:text-2xl text-white leading-relaxed font-arabic tracking-wide min-h-[60px] animate-in fade-in slide-in-from-bottom-2 duration-300">
        {line.text}
      </p>
      
      {line.action && (
        <p className="text-sm text-amber-200/50 mt-3 italic">
          *{line.action}*
        </p>
      )}
    </div>
  );
}
