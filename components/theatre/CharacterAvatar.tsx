"use client";

import React, { useMemo } from "react";
import { matchAvatar } from "@/lib/avatar-matcher";
import Image from "next/image";

interface CharacterAvatarProps {
  name: string;
  genderHint?: "male" | "female" | "unknown";
}

export function CharacterAvatar({ name, genderHint }: CharacterAvatarProps) {
  const avatarSrc = useMemo(() => matchAvatar(name, genderHint), [name, genderHint]);

  return (
    <div className="relative h-96 w-48 sm:h-[400px] sm:w-[200px]">
      <Image
        src={avatarSrc}
        alt={name}
        fill
        className="object-contain object-bottom drop-shadow-2xl"
      />
    </div>
  );
}
