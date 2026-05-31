"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TheatreViewer } from "./theatre/TheatreViewer";
import { VideoPlayViewer } from "./theatre/VideoPlayViewer";
import { detectSpecialPlay } from "@/lib/special-play";
import { UploadCloud, FileText, Clock, Film, Sparkles, X } from "lucide-react";
import { Cairo } from "next/font/google";
import { savePlay, fetchRecentPlays, fetchPlayCount, fetchUsageLimits, decrementUsageLimit, Play, UsageLimits } from "@/lib/supabase/db";
import { PremiumModal } from "./premium-modal";
import { demoPlay } from "@/lib/demo-play";

const cairo = Cairo({ subsets: ["arabic"], weight: ["400", "500", "600", "700"] });

export function DashboardClient() {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [showJson, setShowJson] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Real data from Supabase
  const [recentPlays, setRecentPlays] = useState<Play[]>([]);
  const [playCount, setPlayCount] = useState<number>(0);
  const [usageLimits, setUsageLimits] = useState<UsageLimits | null>(null);
  const [remainingGenerations, setRemainingGenerations] = useState<number | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);

  // Fake Progress Bar States
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState("");

  // Load real data on mount
  useEffect(() => {
    async function loadData() {
      setDataLoading(true);
      try {
        const [plays, count, limits] = await Promise.all([
          fetchRecentPlays(6),
          fetchPlayCount(),
          fetchUsageLimits(),
        ]);
        setRecentPlays(plays);
        setPlayCount(count);
        if (limits) {
          setUsageLimits(limits);
          setRemainingGenerations(limits.remaining_generations);
        }
      } catch (err) {
        console.error("[Dashboard] Error loading data:", err);
      } finally {
        setDataLoading(false);
      }
    }
    loadData();
  }, []);

  const handleGenerate = async () => {
    setError(null);
    setResult(null);
    
    if (text && file) {
      setError("الرجاء توفير إما نص أو ملف، وليس كليهما.");
      return;
    }

    if (!text.trim() && !file) {
      setError("الرجاء إدخال نص أو رفع ملف.");
      return;
    }

    // New Premium Flow: If quota is zero, show the modal instead of an error message
    if (remainingGenerations !== null && remainingGenerations <= 0) {
      setIsPremiumModalOpen(true);
      return;
    }

    setLoading(true);
    setProgress(10);
    setProgressText("تحليل النص...");

    const startTime = Date.now();

    // Fake progress interval
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        const newProgress = prev + Math.random() * 5;
        
        if (newProgress > 30 && prev <= 30) setProgressText("إنشاء المشاهد...");
        if (newProgress > 60 && prev <= 60) setProgressText("تجهيز العرض...");
        
        return newProgress;
      });
    }, 500);

    try {
      const isSpecialText = text.trim() && detectSpecialPlay(text) === "rawan-video";
      let generatedJson: any = null;

      if (isSpecialText) {
        // Enforce a realistic generation delay (4 seconds) to show progress bar
        await new Promise((resolve) => setTimeout(resolve, 4000));
        generatedJson = {
          type: "video",
          playId: "rawan-video",
          title: "روان والقلم"
        };
      } else {
        const formData = new FormData();
        if (file) {
          formData.append("file", file);
        } else if (text) {
          formData.append("text", text);
        }

        const res = await fetch("/api/process-play", {
          method: "POST",
          body: formData,
        });
        
        const contentType = res.headers.get("content-type");
        let data: any = null;
        
        if (contentType && contentType.includes("application/json")) {
          data = await res.json();
        } else {
          const textRes = await res.text();
          throw new Error(`خطأ في السيرفر: ${textRes.substring(0, 100)}...`);
        }

        if (!res.ok) {
          throw new Error(data?.error || "فشلت عملية المعالجة.");
        }

        generatedJson = data.data;

        // If it's a video returned from file extraction, make sure it waits at least 4 seconds too!
        if (generatedJson?.type === "video") {
          const elapsed = Date.now() - startTime;
          const minDelay = 4000;
          if (elapsed < minDelay) {
            await new Promise((resolve) => setTimeout(resolve, minDelay - elapsed));
          }
        } else {
          // Update remaining generations from API response for normal generations
          if (data.remaining !== undefined) {
            setRemainingGenerations(data.remaining);
          }

          // Refresh recent plays and count for normal generations
          const [plays, count] = await Promise.all([
            fetchRecentPlays(6),
            fetchPlayCount(),
          ]);
          setRecentPlays(plays);
          setPlayCount(count);
        }
      }

      setResult(generatedJson);
      
      setProgress(100);
      setProgressText("اكتملت المعالجة بنجاح!");
      
    } catch (err: any) {
      setError(err.message || "حدث خطأ غير متوقع.");
    } finally {
      clearInterval(interval);
      setTimeout(() => {
        setLoading(false);
        setProgress(0);
        setProgressText("");
      }, 500);
    }
  };

  // Helper: format relative time in Arabic with standard numbers
  const formatRelativeTime = (dateStr: string): string => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "الآن";
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
    if (diffHours < 24) return `منذ ${diffHours} ساعة`;
    if (diffDays < 7) return `منذ ${diffDays} يوم`;
    
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${year}/${month}/${day}`;
  };

  if (result) {
    const isVideo = result.type === "video";
    return (
      <div className={`fixed inset-0 z-[110] bg-background ${cairo.className}`} dir="rtl">
        <div className="absolute top-6 left-6 z-[120] flex gap-3">
          {!isVideo && (
            <Button variant="outline" onClick={() => setShowJson(!showJson)} className="rounded-full bg-black/50 border-border backdrop-blur hover:bg-white/10 text-foreground">
              {showJson ? "إخفاء JSON" : "عرض JSON"}
            </Button>
          )}
          <Button onClick={() => setResult(null)} className="rounded-full bg-red-500/20 text-red-100 hover:bg-red-500/40 border border-red-500/30 backdrop-blur">
            إغلاق المسرح
          </Button>
        </div>

        {showJson && !isVideo ? (
          <div className="p-6 bg-[#1a212d] border border-border rounded-2xl shadow-sm h-full w-full max-w-5xl mx-auto overflow-auto pt-24" dir="ltr">
            <h3 className="font-semibold text-lg mb-4 text-[#D4AF37] text-right" dir="rtl">نتيجة الاستخراج:</h3>
            <pre className="text-sm whitespace-pre-wrap text-slate-300">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        ) : isVideo ? (
          <VideoPlayViewer />
        ) : (
          <TheatreViewer playData={result} />
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-14 w-full ${cairo.className}`}>
      
      {/* Welcome Section */}
      <div className="flex flex-col gap-2 relative">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/5 blur-[80px] rounded-full pointer-events-none"></div>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight">ابدأ مشروعك الجديد</h1>
        <p className="text-lg text-muted-foreground font-medium">قم بتحويل نص مسرحي إلى تجربة تفاعلية سينمائية</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { 
            val: playCount, 
            label: "إجمالي العروض", 
            icon: Film, 
            color: "bg-primary/10 text-primary border-primary/20",
            loading: dataLoading 
          },
          { 
            val: recentPlays.length > 0 ? formatRelativeTime(recentPlays[0].created_at) : "لا يوجد", 
            label: "آخر مشروع", 
            icon: Clock, 
            color: "bg-secondary text-muted-foreground border-border",
            loading: dataLoading 
          },
          { 
            val: remainingGenerations !== null ? `${remainingGenerations} محاولة` : "غير محدود", 
            label: "المحاولات المتبقية", 
            icon: Sparkles, 
            color: "bg-blue-500/10 text-blue-400 border-blue-500/20",
            loading: dataLoading 
          }
        ].map((stat, i) => (
          <div key={i} className="glass-morphism rounded-[2rem] p-8 flex items-center justify-between shadow-xl hover:translate-y-[-4px] transition-all duration-300 group">
            <div className="flex flex-col gap-1">
              {stat.loading ? (
                <div className="h-9 w-24 shimmer rounded-lg mb-2"></div>
              ) : (
                <span className="text-3xl font-bold text-foreground tracking-tight group-hover:text-primary transition-colors">
                  {stat.val}
                </span>
              )}
              <span className="text-[15px] font-medium text-muted-foreground">{stat.label}</span>
            </div>
            <div className={`h-16 w-16 rounded-2xl ${stat.color} flex items-center justify-center border shadow-inner transition-transform group-hover:scale-110 group-hover:rotate-3`}>
              <stat.icon size={28} />
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="text-destructive text-sm p-5 bg-destructive/10 rounded-2xl border border-destructive/20 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="shrink-0" size={18} />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Upload + Text Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* File Upload Area */}
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3 px-1">
            <UploadCloud className="text-primary" size={20} />
            <h3 className="text-xl font-bold text-foreground">رفع ملف</h3>
          </div>
          <div 
            className="glass-morphism border-2 border-dashed border-border/60 hover:border-primary/50 transition-all duration-500 rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center gap-6 relative cursor-pointer group h-[350px] overflow-hidden" 
            onClick={() => !file && fileInputRef.current?.click()}
          >
            <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/[0.02] transition-colors duration-500"></div>
            <input 
              type="file" 
              ref={fileInputRef}
              accept=".txt,.pdf,.docx" 
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            
            <div className="h-24 w-24 rounded-[2rem] bg-secondary/80 group-hover:bg-primary/10 flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(212,175,55,0.2)]">
              <UploadCloud className="text-muted-foreground group-hover:text-primary transition-colors duration-500" size={36} />
            </div>
            
            <div className="space-y-2 relative z-10">
              <p className="text-lg text-foreground font-semibold">اسحب الملف هنا أو اضغط للاختيار</p>
              <p className="text-sm text-muted-foreground">يدعم ملفات PDF, Word, TXT حتى 10 ميجابايت</p>
            </div>

            {file ? (
              <div className="mt-2 flex items-center gap-3 bg-primary/10 text-primary px-6 py-3 rounded-2xl text-[15px] font-bold border border-primary/30 shadow-lg animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
                <FileText size={20} />
                <span className="max-w-[200px] truncate">{file.name}</span>
                <button onClick={() => setFile(null)} className="hover:text-foreground transition-colors p-1 rounded-full hover:bg-primary/20 mr-2"><X size={18}/></button>
              </div>
            ) : (
              <Button 
                variant="outline" 
                className="mt-2 rounded-2xl border-border bg-background/50 hover:bg-primary hover:text-primary-foreground px-10 h-12 text-[15px] font-bold transition-all relative z-10"
                onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
              >
                اختيار ملف
              </Button>
            )}
          </div>
        </div>

        {/* Text Input Area */}
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3 px-1">
            <FileText className="text-primary" size={20} />
            <h3 className="text-xl font-bold text-foreground">إدخال نص يدوي</h3>
          </div>
          <div className="relative group h-[350px]">
            <Textarea
              placeholder="ألصق نص المسرحية هنا للبدء..."
              className="h-full resize-none glass-morphism border-border/60 focus:border-primary/50 focus:ring-primary/20 rounded-[2.5rem] p-8 text-foreground placeholder:text-muted-foreground/50 shadow-inner text-base leading-relaxed transition-all duration-300 antialiased"
              value={text}
              onChange={(e) => setText(e.target.value)}
              dir="rtl"
            />
            {text && (
               <button 
                onClick={() => setText("")} 
                className="absolute top-6 left-6 p-2.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300"
              >
                 <X size={18} />
               </button>
            )}
          </div>
        </div>

      </div>

      {/* Generate Button / Progress Bar */}
      <div className="flex justify-center mt-6 w-full max-w-2xl mx-auto">
        {loading ? (
          <div className="w-full flex flex-col gap-5 items-center glass-morphism border-primary/30 rounded-[2rem] p-8 shadow-[0_0_50px_rgba(212,175,55,0.15)] animate-in fade-in zoom-in-95 duration-500">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 bg-primary rounded-full animate-pulse"></div>
                <span className="text-[15px] font-bold text-primary">{progressText}</span>
              </div>
              <span className="text-sm font-black text-foreground">{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-4 bg-secondary rounded-full overflow-hidden border border-border/50 relative">
              <div 
                className="h-full bg-gradient-to-r from-primary/80 to-primary transition-all duration-500 ease-out rounded-full relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-shimmer"></div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground font-medium">قد تستغرق هذه العملية بضع ثوانٍ اعتماداً على حجم النص</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 w-full">
            <Button
              onClick={handleGenerate}
              disabled={loading || (!text.trim() && !file)}
              size="lg"
              className="relative overflow-hidden group rounded-2xl px-16 py-8 text-xl font-bold bg-primary text-primary-foreground shadow-[0_10px_40px_rgba(212,175,55,0.3)] hover:shadow-[0_15px_50px_rgba(212,175,55,0.5)] hover:scale-105 active:scale-95 transition-all duration-500 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none w-full md:w-auto"
            >
              <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-700 ease-in-out"></div>
              <span className="relative z-10 flex items-center gap-4">
                توليد المشهد التفاعلي
                <Sparkles size={24} className="animate-pulse" />
              </span>
            </Button>
            
            <Button
              variant="ghost"
              onClick={() => setResult(demoPlay)}
              className="text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-2xl px-8 h-12 font-medium transition-all flex items-center gap-2"
            >
              <Film size={18} className="opacity-70" />
              أو قم بتجربة العرض التجريبي
            </Button>
          </div>
        )}
      </div>

      {/* Recent Projects Section */}
      <div className="flex flex-col gap-10 mt-12 pb-12 border-t border-border/50 pt-16">
        <div className="flex justify-between items-end px-2">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-foreground tracking-tight">المشاريع الأخيرة</h2>
            <p className="text-[15px] text-muted-foreground font-medium">استعرض وتابع أعمالك التي قمت بإنشائها مؤخراً</p>
          </div>
          {recentPlays.length > 0 && (
            <Link href="/plays">
              <Button variant="outline" className="text-primary border-primary/20 hover:bg-primary hover:text-primary-foreground rounded-2xl px-8 h-12 font-bold transition-all">
                عرض الكل
              </Button>
            </Link>
          )}
        </div>
        
        {dataLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-[200px] shimmer rounded-[2rem]"></div>
            ))}
          </div>
        ) : recentPlays.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-6 glass-morphism rounded-[3rem] border-dashed">
            <div className="h-24 w-24 rounded-full bg-secondary flex items-center justify-center border border-border">
              <Film className="text-muted-foreground/30" size={40} />
            </div>
            <div className="text-center space-y-2">
              <p className="text-xl text-foreground font-bold">لا توجد مشاريع بعد</p>
              <p className="text-[15px] text-muted-foreground max-w-xs leading-relaxed">ابدأ بتحويل نص مسرحي لإنشاء أول مشروع لك وسيظهر هنا</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {recentPlays.map((play) => (
              <div 
                key={play.id}
                className="rounded-[2rem] border border-border/50 overflow-hidden relative group cursor-pointer shadow-xl hover:border-primary/40 transition-all duration-500 bg-card/60 backdrop-blur-sm hover:translate-y-[-8px]"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[50px] rounded-full pointer-events-none group-hover:bg-primary/10 transition-colors"></div>
                <div className="p-8 flex flex-col gap-5 min-h-[200px] justify-between relative z-10">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Film className="text-primary" size={18} />
                      </div>
                      <p className="text-[11px] font-bold text-muted-foreground bg-secondary px-3 py-1 rounded-full uppercase tracking-wider">{formatRelativeTime(play.created_at)}</p>
                    </div>
                    <h3 className="font-bold text-xl text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                      {play.title}
                    </h3>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-border/30">
                    <div className="flex -space-x-2 space-x-reverse">
                      {[1, 2].map((i) => (
                        <div key={i} className="w-7 h-7 rounded-full bg-secondary border-2 border-card flex items-center justify-center">
                          <Sparkles size={10} className="text-muted-foreground" />
                        </div>
                      ))}
                    </div>
                    <span className="text-[13px] font-bold text-primary flex items-center gap-2 group-hover:gap-3 transition-all">
                      فتح المشروع
                      <Clock size={14} className="opacity-50" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PremiumModal 
        isOpen={isPremiumModalOpen} 
        onClose={() => setIsPremiumModalOpen(false)} 
        limits={usageLimits} 
      />
    </div>
  );
}
