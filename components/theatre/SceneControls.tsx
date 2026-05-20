"use client";

import React from "react";
import { 
  Play, Pause, SkipForward, SkipBack, RotateCcw, ListVideo
} from "lucide-react";

interface SceneControlsProps {
  onNextLine: () => void;
  onPrevLine: () => void;
  onNextScene: () => void;
  onPrevScene: () => void;
  onReplayScene: () => void;
  onTogglePlay: () => void;
  onToggleSceneList?: () => void;
  isPlaying: boolean;
  hasNextLine: boolean;
  hasPrevLine: boolean;
  sceneProgress: { current: number; total: number };
}

export function SceneControls({
  onNextLine,
  onPrevLine,
  onNextScene,
  onPrevScene,
  onReplayScene,
  onTogglePlay,
  onToggleSceneList,
  isPlaying,
  hasNextLine,
  hasPrevLine,
  sceneProgress
}: SceneControlsProps) {
  return (
    <div className="flex items-center gap-4 relative z-50">
      
      <button 
        onClick={onReplayScene}
        className="w-14 h-14 rounded-full bg-card/60 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-white/10 transition-all active:scale-90 shadow-lg"
        title="Replay Scene"
      >
        <RotateCcw size={24} />
      </button>

      <div className="flex items-center gap-2 bg-card/60 backdrop-blur-xl p-2 rounded-full border border-border/50 shadow-2xl">
        <button 
          onClick={onPrevLine}
          disabled={!hasPrevLine}
          className="w-14 h-14 rounded-full flex items-center justify-center text-foreground hover:text-[#D4AF37] disabled:opacity-30 transition-colors"
          title="Previous Line"
        >
          <SkipBack size={24} fill="currentColor" className="opacity-80" />
        </button>

        <button 
          onClick={onTogglePlay}
          className="w-20 h-20 rounded-full bg-[#D4AF37] flex items-center justify-center text-[#3c2f00] shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:shadow-[0_0_50px_rgba(212,175,55,0.6)] hover:scale-105 transition-all active:scale-95"
        >
          {isPlaying ? <Pause size={36} fill="currentColor" /> : <Play size={36} fill="currentColor" className="ml-1" />}
        </button>

        <button 
          onClick={onNextLine}
          disabled={!hasNextLine}
          className="w-14 h-14 rounded-full flex items-center justify-center text-foreground hover:text-[#D4AF37] disabled:opacity-30 transition-colors"
          title="Next Line"
        >
          <SkipForward size={24} fill="currentColor" className="opacity-80" />
        </button>
      </div>

      <button 
        onClick={onToggleSceneList}
        className="w-14 h-14 rounded-full bg-card/60 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-white/10 transition-all active:scale-90 shadow-lg"
        title="Scenes List"
      >
        <ListVideo size={24} />
      </button>

    </div>
  );
}
