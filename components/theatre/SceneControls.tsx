"use client";

import React from "react";
import { 
  Play, Pause, SkipForward, SkipBack, 
  ChevronRight, ChevronLeft, RotateCcw 
} from "lucide-react";

interface SceneControlsProps {
  onNextLine: () => void;
  onPrevLine: () => void;
  onNextScene: () => void;
  onPrevScene: () => void;
  onReplayScene: () => void;
  onTogglePlay: () => void;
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
  isPlaying,
  hasNextLine,
  hasPrevLine,
  sceneProgress
}: SceneControlsProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 px-4 max-w-4xl mx-auto w-full" dir="ltr">
      
      {/* Progress & Quick navigation */}
      <div className="flex items-center gap-2 text-white/60 text-sm">
        <button 
          onClick={onPrevScene}
          className="p-2 rounded-full hover:bg-white/10 transition"
          title="Previous Scene"
        >
          <SkipBack size={18} />
        </button>
        
        <div className="px-3 py-1 bg-white/5 rounded-full whitespace-nowrap min-w-[80px] text-center">
          {sceneProgress.current} / {sceneProgress.total}
        </div>
        
        <button 
          onClick={onNextScene}
          className="p-2 rounded-full hover:bg-white/10 transition"
          title="Next Scene"
        >
          <SkipForward size={18} />
        </button>
      </div>

      {/* Main Playback Controls */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onPrevLine}
          disabled={!hasPrevLine}
          className="p-3 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10 transition"
          title="Previous Line"
        >
          <ChevronLeft size={24} />
        </button>

        <button 
          onClick={onTogglePlay}
          className="p-4 rounded-full bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/20 transition scale-110"
          title={isPlaying ? "Pause Auto-play" : "Start Auto-play"}
        >
          {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
        </button>

        <button 
          onClick={onNextLine}
          disabled={!hasNextLine}
          className="p-3 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10 transition"
          title="Next Line"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* Replay */}
      <div>
        <button 
          onClick={onReplayScene}
          className="p-2 rounded-full hover:bg-white/10 text-white/60 hover:text-white transition flex items-center gap-2 text-sm"
          title="Replay Scene"
        >
          <RotateCcw size={18} />
          <span className="hidden sm:inline">Replay</span>
        </button>
      </div>
      
    </div>
  );
}
