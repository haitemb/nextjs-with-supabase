"use client";

import React from "react";
import { X, Play, Film } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { PlayScene } from "@/types/play";

interface SceneListPanelProps {
  isOpen: boolean;
  onClose: () => void;
  scenes: PlayScene[];
  currentSceneIndex: number;
  onJumpToScene: (index: number) => void;
}

export function SceneListPanel({
  isOpen,
  onClose,
  scenes,
  currentSceneIndex,
  onJumpToScene,
}: SceneListPanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay with blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[99]"
          />

          {/* Sidebar Drawer Container */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed top-0 right-0 h-full w-80 max-w-[85vw] bg-card/90 backdrop-blur-2xl border-l border-border/50 z-[100] shadow-2xl flex flex-col"
            dir="rtl"
          >
            {/* Header Area */}
            <div className="p-6 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Film className="text-primary h-5 w-5" />
                <h2 className="text-xl font-bold text-foreground">مشاهد المسرحية</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors active:scale-95"
                title="إغلاق القائمة"
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Scene List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {scenes.map((scene, idx) => {
                const isActive = idx === currentSceneIndex;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      onJumpToScene(idx);
                      onClose();
                    }}
                    className={`w-full text-right p-4 rounded-2xl border transition-all duration-300 flex flex-col gap-1 group relative overflow-hidden ${
                      isActive
                        ? "bg-primary/10 border-primary text-foreground shadow-[0_0_20px_rgba(212,175,55,0.1)]"
                        : "bg-secondary/40 border-border/40 hover:bg-secondary hover:border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {/* Active highlight glow backdrop */}
                    {isActive && (
                      <div className="absolute inset-0 bg-gradient-to-l from-primary/5 via-transparent to-transparent pointer-events-none" />
                    )}

                    <div className="flex items-center justify-between w-full">
                      <span className={`text-xs font-bold uppercase tracking-wider ${isActive ? "text-primary" : "text-muted-foreground/60"}`}>
                        المشهد {scene.scene_number || idx + 1}
                      </span>
                      {isActive && (
                        <span className="flex items-center gap-1 text-xs text-primary font-medium">
                          <Play size={10} fill="currentColor" />
                          يعرض الآن
                        </span>
                      )}
                    </div>

                    <span className="text-[15px] font-bold mt-1 line-clamp-1 group-hover:translate-x-[-2px] transition-transform">
                      {scene.scene_title || `المشهد ${scene.scene_number || idx + 1}`}
                    </span>

                    {scene.setting && (
                      <span className="text-xs text-muted-foreground/75 mt-0.5 line-clamp-1">
                        الموقع: {scene.setting}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Footer decoration */}
            <div className="p-6 border-t border-border/30 bg-secondary/20 text-center">
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground/50 font-medium">
                مسرحيتي • تجربة سينمائية
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
