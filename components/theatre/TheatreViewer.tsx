"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { PlayStructure } from "@/types/play";
import { normalizePlay } from "@/lib/play-normalizer";
import { StageScene } from "./StageScene";
import { SceneControls } from "./SceneControls";
import { DialogueBox } from "./DialogueBox";
import { motion, AnimatePresence } from "framer-motion";

export function TheatreViewer({ playData }: { playData: PlayStructure }) {
  // Use useMemo to prevent unnecessary normalizations
  const play = useMemo(() => normalizePlay(playData), [playData]);
  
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
    const baseDelay = 1800;
    const timePerChar = 45;
    const delay = Math.max(2500, Math.min(8000, baseDelay + textLength * timePerChar));

    const timer = setTimeout(() => {
      goNextLine();
    }, delay);

    return () => clearTimeout(timer);
  }, [isPlaying, currentLine, goNextLine]);

  if (!currentScene) {
    return <div className="h-full w-full flex items-center justify-center text-foreground bg-background font-bold">لا توجد مشاهد لعرضها.</div>;
  }

  const progressPercentage = ((lineIndex + 1) / currentScene.dialogue_lines.length) * 100;

  return (
    <div className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-black text-foreground">
      
      {/* 1. Cinematic Ambient Layer */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -bottom-64 -left-64 w-[800px] h-[800px] bg-primary/10 blur-[200px] rounded-full opacity-40"></div>
        <div className="absolute -top-64 -right-64 w-[800px] h-[800px] bg-blue-500/10 blur-[200px] rounded-full opacity-20"></div>
      </div>

      {/* 2. Orchestrated Stage Layer */}
      <StageScene
        scene={currentScene}
        currentLine={currentLine}
        playCharacters={play.characters}
      />

      {/* 3. Global UI Overlays */}
      {/* Top Progress Indicator */}
      <div className="absolute top-28 left-1/2 -translate-x-1/2 w-1/3 z-50 pointer-events-none hidden md:block">
        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden backdrop-blur-md border border-white/5 shadow-inner">
          <motion.div 
            className="h-full bg-gradient-to-r from-primary/60 to-primary shadow-[0_0_20px_rgba(212,175,55,0.6)]"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          ></motion.div>
        </div>
        <div className="flex justify-between mt-3 font-black uppercase tracking-[0.2em] text-[10px] text-primary/60">
          <span>المشهد {sceneIndex + 1} / {play.scenes.length}</span>
          <span>{lineIndex + 1} / {currentScene.dialogue_lines.length}</span>
        </div>
      </div>

      {/* 4. Dialogue & Interaction Layer */}
      <div className="absolute bottom-0 w-full z-[100] px-4 md:px-12 pb-10 md:pb-16 flex flex-col items-center gap-10">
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
      
      {/* 5. Subtle Vignette Over all UI */}
      <div className="absolute inset-0 z-[60] pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,0.5)]"></div>
    </div>
  );
}
