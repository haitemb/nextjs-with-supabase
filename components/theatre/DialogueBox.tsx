"use client";

import React from "react";
import { DialogueLine } from "@/types/play";

export function DialogueBox({ line }: { line?: DialogueLine }) {
  if (!line) return <div className="h-40"></div>;

  return (
    <div 
      className="w-full max-w-5xl glass-morphism rounded-[2.5rem] p-8 md:p-12 flex flex-col items-center text-center shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative animate-in fade-in slide-in-from-bottom-6 duration-700"
    >
      {/* Character Name Badge */}
      <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-10 py-2.5 rounded-full font-bold text-base tracking-wide shadow-[0_8px_20px_rgba(212,175,55,0.4)] border border-primary/20 transition-all z-10">
         {line.character || "راوي"}
      </div>
      
      {/* Dialogue Text */}
      <h2 className="text-3xl md:text-5xl text-foreground mb-6 leading-[1.6] tracking-wide font-medium drop-shadow-sm select-none antialiased" dir="rtl">
        "{line.text}"
      </h2>
      
      {/* Stage Direction / Action */}
      {line.action && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-1000">
          <p className="text-xl md:text-2xl text-primary/80 italic font-medium">
            ( {line.action} )
          </p>
        </div>
      )}
      
      {/* Subtle Bottom Accent */}
      <div className="absolute bottom-4 w-1/4 h-[2px] bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
    </div>
  );
}
