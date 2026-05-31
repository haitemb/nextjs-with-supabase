"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { videoScenes, VideoScene } from "@/lib/special-play";
import { SceneControls } from "./SceneControls";
import { SceneListPanel } from "./SceneListPanel";
import { assets } from "@/lib/assets";
import { motion } from "framer-motion";
import { THEATRE_CONFIG } from "@/lib/theatre/theatre-config";

export function VideoPlayViewer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const timeTextRef = useRef<HTMLSpanElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [isSceneListOpen, setIsSceneListOpen] = useState(false);

  // Format seconds to mm:ss
  const formatTime = (seconds: number): string => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Determine active scene based on current time
  const getActiveSceneIndex = useCallback((time: number): number => {
    let index = 0;
    for (let i = 0; i < videoScenes.length; i++) {
      if (time >= videoScenes[i].time) {
        index = i;
      }
    }
    return index;
  }, []);

  // Sync play/pause state from HTML5 video events
  const handlePlay = () => setIsPlaying(true);
  const handlePause = () => setIsPlaying(false);

  // Time update handler - updates DOM directly to prevent React re-renders on every frame
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const curTime = video.currentTime;
    const dur = video.duration || 1;

    // 1. Direct DOM manipulation for progress bar width
    if (progressBarRef.current) {
      const pct = (curTime / dur) * 100;
      progressBarRef.current.style.width = `${pct}%`;
    }

    // 2. Direct DOM manipulation for time text
    if (timeTextRef.current) {
      timeTextRef.current.textContent = `${formatTime(curTime)} / ${formatTime(dur)}`;
    }

    // 3. Update active scene index in state only when it changes
    const nextActiveIndex = getActiveSceneIndex(curTime);
    if (nextActiveIndex !== activeSceneIndex) {
      setActiveSceneIndex(nextActiveIndex);
    }
  };

  // When video loads metadata, set initial time label
  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (video && timeTextRef.current) {
      timeTextRef.current.textContent = `0:00 / ${formatTime(video.duration)}`;
    }
  };

  // Controls implementations
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(err => console.error("Play failed:", err));
    } else {
      video.pause();
    }
  }, []);

  const restartVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(err => console.error("Play on restart failed:", err));
    setIsPlaying(true);
  }, []);

  const goNextScene = useCallback(() => {
    const nextIndex = activeSceneIndex + 1;
    if (nextIndex < videoScenes.length) {
      const video = videoRef.current;
      if (video) {
        video.currentTime = videoScenes[nextIndex].time;
        if (isPlaying) {
          video.play().catch(() => {});
        }
      }
    }
  }, [activeSceneIndex, isPlaying]);

  const goPrevScene = useCallback(() => {
    const prevIndex = activeSceneIndex - 1;
    if (prevIndex >= 0) {
      const video = videoRef.current;
      if (video) {
        video.currentTime = videoScenes[prevIndex].time;
        if (isPlaying) {
          video.play().catch(() => {});
        }
      }
    }
  }, [activeSceneIndex, isPlaying]);

  const jumpToScene = useCallback((idx: number) => {
    if (idx >= 0 && idx < videoScenes.length) {
      const video = videoRef.current;
      if (video) {
        video.currentTime = videoScenes[idx].time;
        if (isPlaying) {
          video.play().catch(() => {});
        }
      }
    }
  }, [isPlaying]);

  // Map videoScenes to match expected PlayScene structure for SceneListPanel
  const mappedScenes = useMemo(() => {
    return videoScenes.map((scene) => ({
      scene_number: scene.id,
      scene_title: scene.title,
      setting: `بداية من ثانية ${scene.time}`,
      dialogue_lines: [] as any
    })) as any;
  }, []);

  return (
    <div className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-black text-foreground">
      
      {/* 1. Ambient Cinematic Vignette / Letterbox overlays */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -bottom-64 -left-64 w-[800px] h-[800px] bg-primary/5 blur-[200px] rounded-full opacity-20 pointer-events-none"></div>
        <div className="absolute -top-64 -right-64 w-[800px] h-[800px] bg-blue-500/5 blur-[200px] rounded-full opacity-10 pointer-events-none"></div>
      </div>

      {/* 2. Video Player Container */}
      <div className="absolute inset-0 z-10 w-full h-full flex items-center justify-center overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={assets.videos.play}
          preload="metadata"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={handlePlay}
          onPause={handlePause}
          className="w-full h-full object-contain max-h-[80vh] md:max-h-[85vh] select-none pointer-events-auto"
          onClick={togglePlay}
        />
      </div>

      {/* 3. Global HUD overlays (Progress indicators) */}
      <div 
        className="absolute top-28 left-1/2 -translate-x-1/2 w-1/3 pointer-events-none hidden md:block z-[40]"
      >
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
          <div 
            ref={progressBarRef}
            className="h-full bg-gradient-to-r from-primary/50 to-primary shadow-[0_0_15px_rgba(212,175,55,0.5)] w-0"
          ></div>
        </div>
        <div className="flex justify-between mt-2.5 font-bold uppercase tracking-[0.15em] text-[9px] text-primary/60" dir="rtl">
          <span>المشهد {activeSceneIndex + 1} / {videoScenes.length}</span>
          <span ref={timeTextRef}>0:00 / 0:00</span>
        </div>
      </div>

      {/* 4. Controls Overlay Panel */}
      <div className="absolute bottom-0 w-full px-4 md:px-12 pb-8 md:pb-12 flex flex-col items-center gap-6 md:gap-8 z-50">
        <SceneControls
          onNextLine={goNextScene}
          onPrevLine={goPrevScene}
          onNextScene={goNextScene}
          onPrevScene={goPrevScene}
          onReplayScene={restartVideo}
          onTogglePlay={togglePlay}
          onToggleSceneList={() => setIsSceneListOpen((prev) => !prev)}
          isPlaying={isPlaying}
          hasNextLine={activeSceneIndex < videoScenes.length - 1}
          hasPrevLine={activeSceneIndex > 0}
          sceneProgress={{ current: activeSceneIndex + 1, total: videoScenes.length }}
        />
      </div>

      {/* 5. Collapsible Side Panel for Scene Navigation */}
      <SceneListPanel
        isOpen={isSceneListOpen}
        onClose={() => setIsSceneListOpen(false)}
        scenes={mappedScenes}
        currentSceneIndex={activeSceneIndex}
        onJumpToScene={jumpToScene}
      />

      {/* 6. Minimal Vignette shading overlay */}
      <div 
        className="absolute inset-0 pointer-events-none shadow-[inset_0_0_100px_rgba(0,0,0,0.65)] z-[30]"
      ></div>
    </div>
  );
}
