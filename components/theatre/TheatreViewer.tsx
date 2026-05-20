"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { PlayStructure } from "@/types/play";
import { StageScene } from "./StageScene";
import { SceneControls } from "./SceneControls";
import { DialogueBox } from "./DialogueBox";
import { SceneListPanel } from "./SceneListPanel";
import { motion, AnimatePresence } from "framer-motion";
import { buildTimeline } from "@/lib/theatre/timeline-executor";
import { THEATRE_CONFIG } from "@/lib/theatre/theatre-config";

export function TheatreViewer({ playData }: { playData: PlayStructure }) {
  // 1. Flatten play script into a clean visual step timeline
  const timeline = useMemo(() => buildTimeline(playData), [playData]);
  
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [skipTrigger, setSkipTrigger] = useState(0); // Instantly skip typing to complete text
  const [isSceneListOpen, setIsSceneListOpen] = useState(false);

  const currentStep = timeline.steps[stepIndex];

  // Dynamic next step handler: instantly completes typing if active, otherwise goes next
  const goNextStep = useCallback(() => {
    if (isTyping && isPlaying) {
      setSkipTrigger((prev) => prev + 1);
    } else {
      if (stepIndex < timeline.steps.length - 1) {
        setStepIndex((prev) => prev + 1);
      } else {
        setIsPlaying(false);
      }
    }
  }, [isTyping, isPlaying, stepIndex, timeline.steps.length]);

  const goPrevStep = useCallback(() => {
    if (stepIndex > 0) {
      setStepIndex((prev) => prev - 1);
    }
  }, [stepIndex]);

  const goNextScene = useCallback(() => {
    if (!currentStep) return;
    const nextSceneStep = timeline.steps.find(
      (s) => s.sceneIndex === currentStep.sceneIndex + 1 && s.lineIndex === 0
    );
    if (nextSceneStep) {
      setStepIndex(nextSceneStep.stepIndex);
    }
  }, [currentStep, timeline.steps]);

  const goPrevScene = useCallback(() => {
    if (!currentStep) return;
    const prevSceneStep = timeline.steps.find(
      (s) => s.sceneIndex === currentStep.sceneIndex - 1 && s.lineIndex === 0
    );
    if (prevSceneStep) {
      setStepIndex(prevSceneStep.stepIndex);
    }
  }, [currentStep, timeline.steps]);

  // Jump to specific scene (resets typing timers and states cleanly)
  const jumpToScene = useCallback((sceneIdx: number) => {
    const targetStep = timeline.steps.find(
      (s) => s.sceneIndex === sceneIdx && s.lineIndex === 0
    );
    if (targetStep) {
      setStepIndex(targetStep.stepIndex);
      setIsTyping(false);
      setSkipTrigger(0);
      setIsPlaying(false); // Let the client pause and explore the newly loaded scene
    }
  }, [timeline.steps]);

  // Robust play-wide Reset Action (stops playback, resets typing, and rewinds index)
  const resetPlay = useCallback(() => {
    setStepIndex(0);
    setIsPlaying(false);
    setIsTyping(false);
    setSkipTrigger(0);
  }, []);

  // Robust Play/Start button toggle
  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      // If we are at the very end of the timeline, reset back to step 0 before playing
      if (!prev && stepIndex === timeline.steps.length - 1) {
        setStepIndex(0);
      }
      return !prev;
    });
  }, [stepIndex, timeline.steps.length]);

  // Autoplay timing loop (only runs after dialogue typewriter finishes)
  useEffect(() => {
    if (!isPlaying || isTyping || !currentStep) return;

    const textLength = currentStep.text.length;
    const baseDelay = THEATRE_CONFIG.dialogue.skipDelayMs;
    const timePerChar = THEATRE_CONFIG.dialogue.charDelayMultiplierMs;
    const delay = Math.max(
      THEATRE_CONFIG.dialogue.minDelayMs,
      Math.min(THEATRE_CONFIG.dialogue.maxDelayMs, baseDelay + textLength * timePerChar)
    );

    const timer = setTimeout(() => {
      goNextStep();
    }, delay);

    return () => clearTimeout(timer);
  }, [isPlaying, isTyping, currentStep, goNextStep]);

  if (!currentStep) {
    return (
      <div className="h-full w-full flex items-center justify-center text-foreground bg-background font-bold">
        لا توجد مشاهد لعرضها.
      </div>
    );
  }

  // Resolve current active visual scene parameters
  const currentScene = playData.scenes[currentStep.sceneIndex];
  const nextScene = playData.scenes[currentStep.sceneIndex + 1];

  // Memoize active visual scene structure to avoid redundant renders of StageScene
  const activeScene = useMemo(() => {
    if (!currentScene) return null;
    return {
      ...currentScene,
      characters: currentStep.characters.map((c) => ({
        name: c.name,
        sprite: c.emotion,
        position: c.position,
        animation: c.animation,
      })),
    };
  }, [currentScene, currentStep.characters]);

  // Memoize active dialogue line structure
  const currentLineForStage = useMemo(() => {
    return {
      character: currentStep.speaker,
      text: currentStep.text,
      emotion: currentStep.emotion,
      action: currentStep.action,
      cameraEffect: currentStep.cameraEffect,
      dreamEffect: currentStep.dreamEffect,
      music: currentStep.music,
      sfx: currentStep.sfx,
      ambience: currentStep.ambience,
    };
  }, [
    currentStep.speaker,
    currentStep.text,
    currentStep.emotion,
    currentStep.action,
    currentStep.cameraEffect,
    currentStep.dreamEffect,
    currentStep.music,
    currentStep.sfx,
    currentStep.ambience
  ]);

  // Progress relative to current scene
  const sceneSteps = useMemo(() => {
    return timeline.steps.filter((s) => s.sceneIndex === currentStep.sceneIndex);
  }, [timeline.steps, currentStep.sceneIndex]);

  const currentSceneStepIndex = useMemo(() => {
    return sceneSteps.findIndex((s) => s.stepIndex === currentStep.stepIndex);
  }, [sceneSteps, currentStep.stepIndex]);

  const progressPercentage = useMemo(() => {
    if (sceneSteps.length === 0) return 0;
    return ((currentSceneStepIndex + 1) / sceneSteps.length) * 100;
  }, [currentSceneStepIndex, sceneSteps.length]);

  return (
    <div className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-black text-foreground">
      
      {/* 1. Ambient Cinematic Vignette / Letterbox overlays */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -bottom-64 -left-64 w-[800px] h-[800px] bg-primary/5 blur-[200px] rounded-full opacity-20 pointer-events-none"></div>
        <div className="absolute -top-64 -right-64 w-[800px] h-[800px] bg-blue-500/5 blur-[200px] rounded-full opacity-10 pointer-events-none"></div>
      </div>

      {/* 2. Orchestrated Staging Render Module */}
      {activeScene && (
        <StageScene
          scene={activeScene}
          currentLine={currentLineForStage}
          playCharacters={timeline.characters}
          nextScene={nextScene}
        />
      )}

      {/* 3. Global HUD overlays (Progress indicators) */}
      <div 
        className="absolute top-28 left-1/2 -translate-x-1/2 w-1/3 pointer-events-none hidden md:block"
        style={{ zIndex: THEATRE_CONFIG.layering.progressZIndex }}
      >
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
          <motion.div 
            className="h-full bg-gradient-to-r from-primary/50 to-primary shadow-[0_0_15px_rgba(212,175,55,0.5)]"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          ></motion.div>
        </div>
        <div className="flex justify-between mt-2.5 font-bold uppercase tracking-[0.15em] text-[9px] text-primary/60" dir="rtl">
          <span>المشهد {currentStep.sceneIndex + 1} / {playData.scenes.length}</span>
          <span>السطر {currentSceneStepIndex + 1} / {sceneSteps.length}</span>
        </div>
      </div>

      {/* 4. Letterbox Dialogue & Staging Control Panels */}
      <div className="absolute bottom-0 w-full px-4 md:px-12 pb-8 md:pb-12 flex flex-col items-center gap-6 md:gap-8 z-50">
        <DialogueBox 
          line={currentLineForStage} 
          onNext={goNextStep}
          onTypingStateChange={setIsTyping}
          skipTrigger={skipTrigger}
          isPlaying={isPlaying} // Prop limits typing only when playing
        />

        <SceneControls
          onNextLine={goNextStep}
          onPrevLine={goPrevStep}
          onNextScene={goNextScene}
          onPrevScene={goPrevScene}
          onReplayScene={resetPlay} // Full Reset action rewind
          onTogglePlay={togglePlay}
          onToggleSceneList={() => setIsSceneListOpen((prev) => !prev)}
          isPlaying={isPlaying}
          hasNextLine={stepIndex < timeline.steps.length - 1}
          hasPrevLine={stepIndex > 0}
          sceneProgress={{ current: currentSceneStepIndex + 1, total: sceneSteps.length }}
        />
      </div>
      
      {/* 5. Collapsible Side Panel for Scene Navigation */}
      <SceneListPanel
        isOpen={isSceneListOpen}
        onClose={() => setIsSceneListOpen(false)}
        scenes={playData.scenes}
        currentSceneIndex={currentStep.sceneIndex}
        onJumpToScene={jumpToScene}
      />
      
      {/* 6. Minimal Vignette shading overlay */}
      <div 
        className="absolute inset-0 pointer-events-none shadow-[inset_0_0_100px_rgba(0,0,0,0.65)]"
        style={{ zIndex: THEATRE_CONFIG.layering.vignetteZIndex }}
      ></div>
    </div>
  );
}
