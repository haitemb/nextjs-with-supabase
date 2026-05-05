"use client";

import React from "react";
import { DialogueLine } from "@/types/play";

export function DialogueBox({ line }: { line?: DialogueLine }) {
  if (!line) return <div className="h-40"></div>;

  return (
    <div 
      className="w-full max-w-5xl bg-[#141923]/60 backdrop-blur-xl border border-white/10 rounded-2xl p-10 flex flex-col items-center text-center shadow-2xl relative animate-in fade-in zoom-in-95 duration-500"
    >
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#D4AF37] text-[#3c2f00] px-6 py-1 rounded-full font-bold text-sm tracking-widest uppercase shadow-lg">
         Now Speaking
      </div>
      
      <h2 className="text-3xl md:text-4xl text-white mb-4 leading-relaxed font-arabic tracking-wide font-medium drop-shadow-md" dir="rtl">
        "{line.text}"
      </h2>
      
      {line.action && (
        <p className="text-lg md:text-xl text-slate-300 italic">
          {line.action}
        </p>
      )}
    </div>
  );
}
