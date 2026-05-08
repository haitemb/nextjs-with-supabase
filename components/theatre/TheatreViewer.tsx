"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PlayStructure } from "@/types/play";
import { normalizePlay } from "@/lib/play-normalizer";
import { StageScene } from "./StageScene";
import { SceneControls } from "./SceneControls";
import { DialogueBox } from "./DialogueBox";

export function TheatreViewer({ playData }: { playData: PlayStructure }) {
  const [play] = useState(() => normalizePlay(playData));
  const [sceneIndex, setSceneIndex] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentScene = play.scenes[sceneIndex];
  const currentLine = currentScene?.dialogue_lines[lineIndex];

  const goNextLine = useCallback(() => {
    if (!currentScene) return;

    if (lineIndex < currentScene.dialogue_lines.length - 1) {
      setLineIndex((prev) => prev + 1);
    } else if (sceneIndex < play.scenes.length - 1) {
      setSceneIndex((prev) => prev + 1);
      setLineIndex(0);
    } else {
      setIsPlaying(false);
    }
  }, [currentScene, lineIndex, sceneIndex, play.scenes.length]);

  const goPrevLine = useCallback(() => {
    if (lineIndex > 0) {
      setLineIndex((prev) => prev - 1);
    } else if (sceneIndex > 0) {
      setSceneIndex((prev) => prev - 1);
      const prevScene = play.scenes[sceneIndex - 1];
      setLineIndex(prevScene.dialogue_lines.length - 1);
    }
  }, [lineIndex, sceneIndex, play.scenes]);

  const goNextScene = useCallback(() => {
    if (sceneIndex < play.scenes.length - 1) {
      setSceneIndex((prev) => prev + 1);
      setLineIndex(0);
    }
  }, [sceneIndex, play.scenes.length]);

  const goPrevScene = useCallback(() => {
    if (sceneIndex > 0) {
      setSceneIndex((prev) => prev - 1);
      setLineIndex(0);
    }
  }, [sceneIndex]);

  const replayScene = useCallback(() => {
    setLineIndex(0);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  // Autoplay effect
  useEffect(() => {
    if (!isPlaying) return;

    const textLength = currentLine?.text.length || 0;
    const baseDelay = 1500;
    const timePerChar = 50;
    const delay = Math.max(2000, Math.min(8000, baseDelay + textLength * timePerChar));

    const timer = setTimeout(() => {
      goNextLine();
    }, delay);

    return () => clearTimeout(timer);
  }, [isPlaying, currentLine, goNextLine]);

  // Asset Preloading Effect
  useEffect(() => {
    if (sceneIndex < play.scenes.length - 1) {
      const nextScene = play.scenes[sceneIndex + 1];
      // Preload background hint
      if (nextScene.background_hint) {
        // This is a bit complex since matching happens in StageScene, 
        // but we can at least preload the most likely ones or just the characters
      }
      
      // Preload characters
      const participants = Array.from(new Set(nextScene.dialogue_lines.map(l => l.character)));
      participants.forEach(charName => {
        const char = play.characters.find(c => c.name === charName);
        if (char) {
          // We can't easily get the avatar URL here without the matcher, 
          // but we can at least preload the avatars that we KNOW exist.
        }
      });
    }
  }, [sceneIndex, play.scenes, play.characters]);

  if (!currentScene) {
    return <div className="h-full w-full flex items-center justify-center text-foreground bg-background">لا توجد مشاهد لعرضها.</div>;
  }

  const progressPercentage = ((lineIndex + 1) / currentScene.dialogue_lines.length) * 100;

  return (
    <div className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-[#0a0e17] text-foreground">
      
      {/* Background Ambient Glows */}
      <div className="fixed -bottom-64 -left-64 w-[600px] h-[600px] bg-primary/10 blur-[150px] rounded-full z-0 pointer-events-none"></div>
      <div className="fixed -top-64 -right-64 w-[600px] h-[600px] bg-blue-500/10 blur-[150px] rounded-full z-0 pointer-events-none"></div>

      <StageScene
        scene={currentScene}
        currentLine={currentLine}
        playCharacters={play.characters}
      />

      {/* Top Progress Indicator */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 w-1/3 z-30 pointer-events-none hidden md:block">
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary shadow-[0_0_10px_#d4af37] transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
        <div className="flex justify-between mt-2 font-mono uppercase tracking-widest text-xs">
          <span className="text-slate-400">ACT I, SCENE {sceneIndex + 1}</span>
          <span className="text-primary">{lineIndex + 1} / {currentScene.dialogue_lines.length}</span>
        </div>
      </div>

      {/* Dialogue & Controls */}
      <div className="absolute bottom-0 w-full z-40 px-4 md:px-12 pb-8 md:pb-12 flex flex-col items-center gap-6">
        <DialogueBox line={currentLine} />

        <SceneControls
          onNextLine={goNextLine}
          onPrevLine={goPrevLine}
          onNextScene={goNextScene}
          onPrevScene={goPrevScene}
          onReplayScene={replayScene}
          onTogglePlay={togglePlay}
          isPlaying={isPlaying}
          hasNextLine={lineIndex < currentScene.dialogue_lines.length - 1 || sceneIndex < play.scenes.length - 1}
          hasPrevLine={lineIndex > 0 || sceneIndex > 0}
          sceneProgress={{ current: lineIndex + 1, total: currentScene.dialogue_lines.length }}
        />
      </div>
    </div>
  );
}
