"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { 
  Search, SlidersHorizontal, Heart, Play, Trash2, Film, 
  Calendar, Clock, AlertTriangle, Loader2, ArrowLeft, X 
} from "lucide-react";
import { Cairo } from "next/font/google";
import { Button } from "@/components/ui/button";
import { fetchPlays, togglePlayFavorite, deletePlay, Play as PlayType } from "@/lib/supabase/db";
import { TheatreViewer } from "./theatre/TheatreViewer";
import { VideoPlayViewer } from "./theatre/VideoPlayViewer";
import { motion, AnimatePresence } from "framer-motion";

const cairo = Cairo({ subsets: ["arabic"], weight: ["400", "500", "600", "700"] });

export function PlaysClient() {
  const [plays, setPlays] = useState<PlayType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"newest" | "oldest" | "favorites" | "recently_viewed">("newest");
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Play History (Recently Viewed) stored in localStorage
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);

  // Active Theatre play
  const [activePlayJson, setActivePlayJson] = useState<any | null>(null);

  // Delete modal state
  const [deletingPlayId, setDeletingPlayId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load plays from Supabase
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchPlays();
      setPlays(data);
      
      // Load recently viewed IDs from localStorage
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("recently_viewed_plays");
        if (stored) {
          try {
            setRecentlyViewedIds(JSON.parse(stored));
          } catch (_) {}
        }
      }
    } catch (err: any) {
      console.error("Error loading plays:", err);
      setError("حدث خطأ أثناء تحميل مكتبة مسرحياتك. يرجى المحاولة لاحقاً.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Favorite Toggle (Optimistic Update)
  const handleToggleFavorite = async (e: React.MouseEvent, playId: string, currentFav: boolean) => {
    e.stopPropagation();
    
    // Optimistic state update
    setPlays((prevPlays) =>
      prevPlays.map((p) => (p.id === playId ? { ...p, is_favorite: !currentFav } : p))
    );

    const success = await togglePlayFavorite(playId, !currentFav);
    if (!success) {
      // Revert if API failed
      setPlays((prevPlays) =>
        prevPlays.map((p) => (p.id === playId ? { ...p, is_favorite: currentFav } : p))
      );
      alert("فشل تحديث قائمة المفضلة. يرجى المحاولة مرة أخرى.");
    }
  };

  // Handle Play Replay
  const handleReplayPlay = (play: PlayType) => {
    if (!play.generated_json) {
      alert("عذراً، هذا المشروع لا يحتوي على ملف تشغيل صالح.");
      return;
    }
    
    setActivePlayJson(play.generated_json);

    // Track recently viewed
    if (typeof window !== "undefined") {
      const updated = [play.id, ...recentlyViewedIds.filter(id => id !== play.id)].slice(0, 10);
      setRecentlyViewedIds(updated);
      localStorage.setItem("recently_viewed_plays", JSON.stringify(updated));
    }
  };

  // Handle Delete Confirmation
  const confirmDeletePlay = async () => {
    if (!deletingPlayId) return;

    setIsDeleting(true);
    // Optimistically remove from UI
    const targetPlayId = deletingPlayId;
    const originalPlays = [...plays];
    
    setPlays((prevPlays) => prevPlays.filter((p) => p.id !== targetPlayId));
    setDeletingPlayId(null);

    const success = await deletePlay(targetPlayId);
    if (!success) {
      // Revert if delete failed
      setPlays(originalPlays);
      alert("فشل حذف المشروع. يرجى المحاولة مرة أخرى.");
    }
    
    setIsDeleting(false);
  };

  // Format date helper
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${year}/${month}/${day}`;
  };

  // Search & Filter Memoized Output
  const filteredPlays = useMemo(() => {
    let result = [...plays];

    // 1. Query Search Filter (Title & Content)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (play) =>
          play.title.toLowerCase().includes(query) ||
          (play.content && play.content.toLowerCase().includes(query))
      );
    }

    // 2. Active Dropdown / Tab Filters
    switch (activeFilter) {
      case "oldest":
        result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case "favorites":
        result = result.filter((p) => p.is_favorite);
        break;
      case "recently_viewed":
        // Sort according to order inside recentlyViewedIds array
        result = result.filter((p) => recentlyViewedIds.includes(p.id));
        result.sort((a, b) => {
          const idxA = recentlyViewedIds.indexOf(a.id);
          const idxB = recentlyViewedIds.indexOf(b.id);
          return idxA - idxB;
        });
        break;
      case "newest":
      default:
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
    }

    return result;
  }, [plays, searchQuery, activeFilter, recentlyViewedIds]);

  // UI rendering when theatre is open
  if (activePlayJson) {
    return (
      <div className={`fixed inset-0 z-[110] bg-background ${cairo.className}`} dir="rtl">
        <div className="absolute top-6 left-6 z-[120]">
          <Button 
            onClick={() => setActivePlayJson(null)} 
            className="rounded-full bg-red-500/20 text-red-100 hover:bg-red-500/40 border border-red-500/30 backdrop-blur-md px-6 py-2 shadow-lg transition-all active:scale-95 flex items-center gap-2 font-bold"
          >
            <ArrowLeft size={16} />
            إغلاق المسرح
          </Button>
        </div>
        {activePlayJson.type === "video" ? (
          <VideoPlayViewer />
        ) : (
          <TheatreViewer playData={activePlayJson} />
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-10 w-full ${cairo.className}`} dir="rtl">
      
      {/* Title Header */}
      <div className="flex flex-col gap-3 relative">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/5 blur-[80px] rounded-full pointer-events-none"></div>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight">مكتبة مسرحياتي</h1>
        <p className="text-lg text-muted-foreground font-medium">استعرض، شغل، وقم بإدارة جميع عروضك السينمائية التي صممتها بالذكاء الاصطناعي</p>
      </div>

      {/* Control Area (Search & Filters) */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-secondary/20 p-4 rounded-3xl border border-border/40 backdrop-blur-sm">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/60 h-5 w-5" />
          <input
            type="text"
            placeholder="ابحث باسم المسرحية أو المحتوى..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-secondary/60 border border-border/60 rounded-2xl pr-12 pl-4 py-3.5 text-foreground placeholder-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all font-medium"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-foreground transition-colors"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Filters Selectors (Desktop Grid & Collapsible Mobile Drawer) */}
        <div className="flex items-center gap-2">
          {/* Mobile Filter Toggle */}
          <Button
            variant="outline"
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className="md:hidden border-border/60 hover:bg-secondary flex items-center gap-2 rounded-2xl h-[52px] px-5"
          >
            <SlidersHorizontal size={18} />
            <span>تصفية</span>
          </Button>

          {/* Desktop Filter Tabs */}
          <div className="hidden md:flex items-center gap-1.5 bg-secondary/40 p-1.5 border border-border/40 rounded-2xl">
            {[
              { id: "newest", label: "الأحدث" },
              { id: "oldest", label: "الأقدم" },
              { id: "favorites", label: "المفضلة" },
              { id: "recently_viewed", label: "شوهد مؤخراً" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id as any)}
                className={`px-5 py-2.5 rounded-xl text-[14px] font-bold transition-all duration-300 ${
                  activeFilter === tab.id
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/15"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Filter Expandable Panel */}
      <AnimatePresence>
        {showFiltersMobile && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden flex flex-wrap gap-2 bg-secondary/10 p-3 rounded-2xl border border-border/20 overflow-hidden"
          >
            {[
              { id: "newest", label: "المسرحيات الأحدث" },
              { id: "oldest", label: "المسرحيات الأقدم" },
              { id: "favorites", label: "المشاريع المفضلة" },
              { id: "recently_viewed", label: "شوهد مؤخراً" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveFilter(tab.id as any);
                  setShowFiltersMobile(false);
                }}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex-1 text-center min-w-[120px] ${
                  activeFilter === tab.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Plays Catalog Grid */}
      {loading ? (
        // Grid Loading Skeleton state
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 rounded-3xl shimmer border border-border/40" />
          ))}
        </div>
      ) : error ? (
        // Error state
        <div className="flex flex-col items-center justify-center p-12 bg-destructive/5 rounded-3xl border border-destructive/20 gap-4 text-center max-w-2xl mx-auto">
          <AlertTriangle className="text-destructive h-12 w-12" />
          <h3 className="text-xl font-bold text-foreground">فشل تحميل المكتبة</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{error}</p>
          <Button onClick={loadData} className="bg-primary text-primary-foreground font-bold rounded-xl px-6">
            إعادة المحاولة
          </Button>
        </div>
      ) : filteredPlays.length === 0 ? (
        // Empty State card
        <div className="flex flex-col items-center justify-center py-28 gap-6 glass-morphism rounded-[3rem] border-dashed border-border/50 text-center max-w-xl mx-auto w-full">
          <div className="h-24 w-24 rounded-full bg-secondary/80 flex items-center justify-center border border-border/50">
            <Film className="text-muted-foreground/40 animate-pulse" size={40} />
          </div>
          <div className="space-y-2 px-6">
            <h3 className="text-2xl font-bold text-foreground">مكتبتك فارغة</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {searchQuery 
                ? "لم نجد أي مسرحيات تطابق معايير البحث الحالية." 
                : "لم تقم بإنشاء أي مسرحيات بعد، أو لم تفضل أي مسرحية."}
            </p>
          </div>
          {searchQuery && (
            <Button 
              onClick={() => { setSearchQuery(""); setActiveFilter("newest"); }}
              className="bg-secondary text-foreground hover:bg-secondary/80 rounded-xl px-6 font-bold"
            >
              إلغاء التصفية
            </Button>
          )}
        </div>
      ) : (
        // Grid cards layout (Netflix aesthetic)
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {filteredPlays.map((play) => (
              <motion.div
                key={play.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35 }}
                className="group relative rounded-[2rem] border border-border/40 bg-card/45 backdrop-blur-md overflow-hidden hover:border-primary/40 shadow-xl hover:shadow-[0_15px_40px_rgba(212,175,55,0.05)] transition-all duration-500 flex flex-col justify-between"
              >
                {/* Visual Glassmorphism Shading Background */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                {/* Top Card Section (Metadata & Favorite Button) */}
                <div className="p-6 pb-2">
                  <div className="flex justify-between items-start gap-4">
                    {/* Scene counts or metadata banner if available */}
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4AF37] bg-[#D4AF37]/10 px-3 py-1 rounded-full border border-[#D4AF37]/20 flex items-center gap-1.5">
                      <Film size={10} />
                      {play.generated_json?.scenes?.length || 0} مشاهد
                    </span>
                    
                    {/* Favorite Heart Trigger */}
                    <button
                      onClick={(e) => handleToggleFavorite(e, play.id, play.is_favorite)}
                      className={`p-2 rounded-full border border-border/40 backdrop-blur-sm transition-all active:scale-90 ${
                        play.is_favorite
                          ? "bg-red-500/10 border-red-500/20 text-red-500"
                          : "bg-secondary/40 text-muted-foreground hover:text-red-400"
                      }`}
                      title={play.is_favorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                    >
                      <Heart size={16} fill={play.is_favorite ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <h3 className="font-bold text-xl text-foreground mt-4 line-clamp-2 group-hover:text-primary transition-colors duration-300">
                    {play.title}
                  </h3>

                  {play.content && (
                    <p className="text-sm text-muted-foreground/80 mt-2 line-clamp-3 leading-relaxed">
                      {play.content}
                    </p>
                  )}
                </div>

                {/* Bottom Card Controls Section */}
                <div className="p-6 pt-4 border-t border-border/30 bg-secondary/10 flex flex-col gap-4">
                  {/* Date & Icons info */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground/60 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={13} />
                      {formatDate(play.created_at)}
                    </span>
                    
                    {/* Est Duration check (arbitrary average helper) */}
                    <span className="flex items-center gap-1.5">
                      <Clock size={13} />
                      ~ {Math.max(1, Math.round((play.content?.length || 500) / 180))} دقيقة
                    </span>
                  </div>

                  {/* Operational triggers */}
                  <div className="flex gap-2">
                    {/* Replay play action */}
                    <Button
                      onClick={() => handleReplayPlay(play)}
                      className="flex-1 bg-primary hover:bg-primary/95 text-primary-foreground font-bold rounded-2xl h-11 transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-primary/10"
                    >
                      <Play size={15} fill="currentColor" />
                      تشغيل العرض
                    </Button>

                    {/* Delete action */}
                    <Button
                      variant="outline"
                      onClick={() => setDeletingPlayId(play.id)}
                      className="border-border/60 hover:border-red-500/40 hover:bg-red-500/10 text-muted-foreground hover:text-red-400 rounded-2xl w-11 h-11 p-0 transition-all active:scale-95"
                      title="حذف المشروع"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Beautiful Animated Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingPlayId && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-background/80 backdrop-blur-md animate-in fade-in duration-300" dir="rtl">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-morphism border-destructive/20 rounded-[3rem] p-10 w-full max-w-md shadow-2xl relative"
            >
              <button 
                onClick={() => setDeletingPlayId(null)} 
                className="absolute top-8 left-8 text-muted-foreground hover:text-foreground transition-all hover:rotate-90 duration-300"
              >
                <X size={24} />
              </button>

              <div className="flex flex-col items-center text-center gap-6 pt-4">
                <div className="h-20 w-20 bg-destructive/10 rounded-full flex items-center justify-center border border-destructive/20 text-destructive shadow-inner">
                  <AlertTriangle size={36} className="animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-black text-foreground">هل أنت متأكد من الحذف؟</h2>
                  <p className="text-[15px] text-muted-foreground leading-relaxed">
                    سيتم مسح هذا المشروع نهائياً من حسابك. لا يمكن التراجع عن هذا الإجراء لاحقاً.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                <Button 
                  onClick={confirmDeletePlay} 
                  disabled={isDeleting}
                  variant="destructive"
                  className="flex-[2] h-12 text-base font-bold rounded-2xl transition-all duration-300"
                >
                  {isDeleting ? <Loader2 className="animate-spin" size={20} /> : "تأكيد الحذف"}
                </Button>
                <Button 
                  onClick={() => setDeletingPlayId(null)} 
                  disabled={isDeleting}
                  variant="outline" 
                  className="flex-1 border-border bg-secondary/50 h-12 text-base font-bold rounded-2xl hover:bg-background transition-all"
                >
                  إلغاء
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}