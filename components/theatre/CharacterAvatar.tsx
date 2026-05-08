"use client";

import React, { useMemo } from "react";
import { matchAvatar } from "@/lib/avatar-matcher";
import Image from "next/image";

interface CharacterAvatarProps {
  name: string;
  genderHint?: "male" | "female" | "unknown";
  isSpeaking?: boolean;
}

export function CharacterAvatar({ name, genderHint, isSpeaking }: CharacterAvatarProps) {
  const avatarSrc = useMemo(() => matchAvatar(name, genderHint), [name, genderHint]);

  return (
    <div className={`group flex flex-col items-center transition-all duration-1000 ease-out ${
      isSpeaking 
        ? "scale-105 opacity-100 z-20 drop-shadow-[0_20px_40px_rgba(212,175,55,0.25)] translate-y-[-10px]" 
        : "scale-95 opacity-40 z-10 grayscale-[40%] translate-y-0"
    }`}>
      
      {/* Sprite Container */}
      <div className={`relative h-[50vh] w-[35vh] lg:h-[65vh] lg:w-[48vh] rounded-[2rem] overflow-hidden border-2 transition-all duration-700 ${
        isSpeaking ? "border-primary shadow-[0_0_40px_rgba(212,175,55,0.4)]" : "border-transparent"
      }`}>
        <Image
          src={avatarSrc}
          alt={name}
          fill
          className={`object-cover transition-transform duration-[2000ms] ${
            isSpeaking ? "scale-110 rotate-1" : "scale-100 rotate-0"
          }`}
          priority={isSpeaking}
        />
        
        {/* Cinematic Overlays */}
        <div className={`absolute inset-0 transition-opacity duration-700 ${
          isSpeaking ? "bg-primary/5" : "bg-black/20"
        }`}></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
      </div>
      
      {/* Subtle Shadow on Floor */}
      <div className={`h-4 w-1/2 bg-black/40 blur-xl rounded-full transition-all duration-700 ${
        isSpeaking ? "scale-125 opacity-100" : "scale-100 opacity-50"
      }`}></div>
    </div>
  );
}
