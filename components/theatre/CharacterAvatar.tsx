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
    <div className={`group flex flex-col items-center transition-all duration-700 ease-out ${isSpeaking ? "scale-100 opacity-100 z-20 drop-shadow-[0_0_20px_rgba(250,204,21,0.2)]" : "scale-90 opacity-40 z-10"}`}>
      
      <div className={`relative h-72 w-56 lg:h-[32rem] lg:w-96 rounded-2xl overflow-hidden border transition-colors duration-500 ${isSpeaking ? "border-primary/50" : "border-white/5"}`}>
        <Image
          src={avatarSrc}
          alt={name}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e17]/80 via-transparent to-transparent"></div>
      </div>
      
      <div className={`mt-4 px-6 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-500 ${isSpeaking ? "bg-primary text-primary-foreground shadow-lg" : "bg-[#141923]/60 backdrop-blur-xl border border-white/10 text-primary"}`}>
        {name}
      </div>
      
    </div>
  );
}
