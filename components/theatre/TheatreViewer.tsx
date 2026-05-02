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

  if (!currentScene) {
    return <div className="text-center p-10 text-white">لا توجد مشاهد لعرضها.</div>;
  }

  return (
    <div className="w-full max-w-5xl mx-auto rounded-xl overflow-hidden shadow-2xl bg-black flex flex-col h-[80vh] min-h-[600px] border border-gray-800 text-white relative">
      <StageScene
        scene={currentScene}
        currentLine={currentLine}
        playCharacters={play.characters}
      />

      <div className="absolute bottom-0 w-full z-30 p-4 bg-gradient-to-t from-black/95 via-black/80 to-transparent pt-32">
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
