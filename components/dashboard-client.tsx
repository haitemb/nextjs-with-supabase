"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TheatreViewer } from "./theatre/TheatreViewer";
import { UploadCloud, FileText, Clock, Film, Sparkles, X } from "lucide-react";
import { Cairo } from "next/font/google";
import { savePlay, fetchRecentPlays, fetchPlayCount, fetchUsageLimits, decrementUsageLimit, Play } from "@/lib/supabase/db";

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
  const [remainingGenerations, setRemainingGenerations] = useState<number | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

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

    if (remainingGenerations !== null && remainingGenerations <= 0) {
      setError("لقد استهلكت جميع المحاولات المجانية");
      return;
    }

    setLoading(true);
    setProgress(10);
    setProgressText("تحليل النص...");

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

      const generatedJson = data.data;
      setResult(generatedJson);

      // Save play to Supabase
      const title = generatedJson?.title || "مشروع بدون عنوان";
      const originalContent = text || file?.name || "";
      
      const saveResult = await savePlay({
        title,
        content: originalContent,
        generatedJson,
      });

      if (saveResult.success) {
        console.log("[Dashboard] Play saved successfully:", saveResult.play?.id);
        
        // Decrement usage limits
        const decrementResult = await decrementUsageLimit();
        if (decrementResult.success && decrementResult.remaining !== undefined) {
          setRemainingGenerations(decrementResult.remaining);
        }

        // Refresh stats
        const [plays, count] = await Promise.all([
          fetchRecentPlays(6),
          fetchPlayCount(),
        ]);
        setRecentPlays(plays);
        setPlayCount(count);
      } else {
        console.error("[Dashboard] Failed to save play:", saveResult.error);
      }
      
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

  // Helper: format relative time in Arabic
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
    return date.toLocaleDateString("ar-SA");
  };

  if (result) {
    return (
      <div className={`fixed inset-0 z-[110] bg-background ${cairo.className}`} dir="rtl">
        <div className="absolute top-6 left-6 z-[120] flex gap-3">
          <Button variant="outline" onClick={() => setShowJson(!showJson)} className="rounded-full bg-black/50 border-border backdrop-blur hover:bg-white/10 text-foreground">
            {showJson ? "إخفاء JSON" : "عرض JSON"}
          </Button>
          <Button onClick={() => setResult(null)} className="rounded-full bg-red-500/20 text-red-100 hover:bg-red-500/40 border border-red-500/30 backdrop-blur">
            إغلاق المسرح
          </Button>
        </div>

        {showJson ? (
          <div className="p-6 bg-[#1a212d] border border-border rounded-2xl shadow-sm h-full w-full max-w-5xl mx-auto overflow-auto pt-24" dir="ltr">
            <h3 className="font-semibold text-lg mb-4 text-[#D4AF37] text-right" dir="rtl">نتيجة الاستخراج:</h3>
            <pre className="text-sm whitespace-pre-wrap text-slate-300">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        ) : (
          <TheatreViewer playData={result} />
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-14 w-full ${cairo.className}`}>
      
      {/* Welcome Section */}
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold text-foreground tracking-tight">ابدأ مشروعك الجديد</h1>
        <p className="text-lg text-slate-400">قم بتحويل نص مسرحي إلى تجربة تفاعلية</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-3xl p-6 flex items-center justify-between shadow-xl hover:border-[#D4AF37]/30 transition-all duration-300">
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-bold text-foreground tracking-tight">
              {dataLoading ? "..." : playCount}
            </span>
            <span className="text-sm font-medium text-slate-400">إجمالي العروض</span>
          </div>
          <div className="h-14 w-14 rounded-2xl bg-[#D4AF37]/10 flex items-center justify-center border border-[#D4AF37]/20 shadow-inner">
            <Film className="text-[#D4AF37]" size={26} />
          </div>
        </div>

        <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-3xl p-6 flex items-center justify-between shadow-xl hover:border-[#D4AF37]/30 transition-all duration-300">
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-bold text-foreground tracking-tight">
              {dataLoading ? "..." : (recentPlays.length > 0 ? formatRelativeTime(recentPlays[0].created_at) : "لا يوجد")}
            </span>
            <span className="text-sm font-medium text-slate-400">آخر مشروع</span>
          </div>
          <div className="h-14 w-14 rounded-2xl bg-slate-800 flex items-center justify-center border border-border shadow-inner">
            <Clock className="text-slate-300" size={26} />
          </div>
        </div>

        <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-3xl p-6 flex items-center justify-between shadow-xl hover:border-blue-500/30 transition-all duration-300">
          <div className="flex flex-col gap-1">
            <span className="text-2xl font-bold text-foreground tracking-tight" dir="rtl">
              {dataLoading ? "..." : (remainingGenerations !== null ? `${remainingGenerations} محاولة` : "غير محدود")}
            </span>
            <span className="text-sm font-medium text-slate-400">عدد المحاولات المتبقية</span>
          </div>
          <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-inner">
            <Sparkles className="text-blue-400" size={26} />
          </div>
        </div>
      </div>

      {error && (
        <div className="text-red-400 text-sm p-4 bg-red-500/10 rounded-2xl border border-red-500/20 flex items-center gap-3">
          <span className="font-semibold">خطأ:</span> {error}
        </div>
      )}

      {/* Upload + Text Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* File Upload Area */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xl font-bold text-foreground px-1">رفع ملف</h3>
          <div 
            className="bg-card/60 backdrop-blur-sm border-2 border-dashed border-border hover:border-[#D4AF37]/50 transition-all duration-300 rounded-3xl p-10 flex flex-col items-center justify-center text-center gap-6 relative cursor-pointer group h-[300px]" 
            onClick={() => !file && fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef}
              accept=".txt,.pdf,.docx" 
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            
            <div className="h-20 w-20 rounded-full bg-slate-800/80 group-hover:bg-[#D4AF37]/10 flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(212,175,55,0.2)]">
              <UploadCloud className="text-slate-400 group-hover:text-[#D4AF37] transition-colors duration-500" size={32} />
            </div>
            
            <div className="space-y-2">
              <p className="text-base text-slate-300 font-medium">اسحب الملف هنا أو اضغط للاختيار</p>
              <p className="text-sm text-slate-500">(PDF, Word, TXT)</p>
            </div>

            {file ? (
              <div className="mt-2 flex items-center gap-3 bg-[#D4AF37]/10 text-[#D4AF37] px-5 py-2.5 rounded-full text-sm font-bold border border-[#D4AF37]/30 shadow-lg" onClick={(e) => e.stopPropagation()}>
                <FileText size={18} />
                <span className="max-w-[150px] truncate">{file.name}</span>
                <button onClick={() => setFile(null)} className="hover:text-foreground transition-colors ml-2"><X size={18}/></button>
              </div>
            ) : (
              <Button 
                variant="outline" 
                className="mt-2 rounded-full border-border hover:bg-white/5 hover:text-foreground px-8 text-slate-300"
                onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
              >
                اختيار ملف
              </Button>
            )}
          </div>
        </div>

        {/* Text Input Area */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xl font-bold text-foreground px-1">إدخال نص يدوي</h3>
          <div className="relative group h-[300px]">
            <Textarea
              placeholder="ألصق نص المسرحية هنا للبدء..."
              className="h-full resize-none bg-card/60 backdrop-blur-sm border-border focus:border-[#D4AF37]/50 rounded-3xl p-6 text-foreground placeholder:text-slate-600 shadow-inner scrollbar-thin scrollbar-thumb-white/10 text-base leading-relaxed transition-colors duration-300"
              value={text}
              onChange={(e) => setText(e.target.value)}
              dir="rtl"
            />
            {text && (
               <button 
                onClick={() => setText("")} 
                className="absolute top-4 left-4 p-2 text-slate-500 hover:text-foreground bg-background rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"
              >
                 <X size={16} />
               </button>
            )}
          </div>
        </div>

      </div>

      {/* Generate Button / Progress Bar */}
      <div className="flex justify-center mt-4 w-full max-w-2xl mx-auto">
        {loading ? (
          <div className="w-full flex flex-col gap-4 items-center bg-card/80 backdrop-blur-sm border border-[#D4AF37]/30 rounded-3xl p-6 shadow-[0_0_30px_rgba(212,175,55,0.15)]">
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-sm font-semibold text-[#D4AF37]">{progressText}</span>
              <span className="text-sm font-bold text-foreground">{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-3 bg-black/50 rounded-full overflow-hidden border border-border/50 relative">
              <div 
                className="h-full bg-gradient-to-r from-[#B8860B] to-[#D4AF37] transition-all duration-300 ease-out rounded-full relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              </div>
            </div>
          </div>
        ) : (
          <Button
            onClick={handleGenerate}
            disabled={loading || (!text.trim() && !file) || (remainingGenerations !== null && remainingGenerations <= 0)}
            size="lg"
            className="relative overflow-hidden group rounded-full px-12 py-7 text-lg font-bold bg-gradient-to-r from-[#B8860B] to-[#D4AF37] text-black shadow-[0_0_30px_rgba(212,175,55,0.25)] hover:shadow-[0_0_40px_rgba(212,175,55,0.4)] hover:scale-105 transition-all duration-500 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
            <span className="relative z-10 flex items-center gap-3">
              توليد المشهد التفاعلي
              <Sparkles size={22} className="animate-pulse" />
            </span>
          </Button>
        )}
      </div>

      {/* Recent Projects Section */}
      <div className="flex flex-col gap-8 mt-16 pb-8 border-t border-border/50 pt-12">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-2xl font-bold text-foreground tracking-tight">المشاريع الأخيرة</h2>
          {recentPlays.length > 0 && (
            <Button variant="ghost" className="text-[#D4AF37] hover:text-[#D4AF37] hover:bg-[#D4AF37]/10 rounded-full px-6 font-semibold transition-colors">
              عرض الكل
            </Button>
          )}
        </div>
        
        {dataLoading ? (
          <div className="flex justify-center py-16">
            <div className="flex flex-col items-center gap-4">
              <div className="h-10 w-10 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-400 text-sm">جاري تحميل المشاريع...</p>
            </div>
          </div>
        ) : recentPlays.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="h-20 w-20 rounded-full bg-card border border-border/50 flex items-center justify-center">
              <Film className="text-slate-600" size={32} />
            </div>
            <p className="text-slate-400 text-lg font-medium">لا توجد مشاريع بعد</p>
            <p className="text-slate-500 text-sm">ابدأ بتحويل نص مسرحي لإنشاء أول مشروع لك</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentPlays.map((play) => (
              <div 
                key={play.id}
                className="rounded-3xl border border-border/50 overflow-hidden relative group cursor-pointer shadow-xl hover:border-[#D4AF37]/40 transition-all duration-500 bg-card/80"
              >
                <div className="p-6 flex flex-col gap-3 min-h-[140px] justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-foreground mb-2 group-hover:text-[#D4AF37] transition-colors line-clamp-2">
                      {play.title}
                    </h3>
                    {play.content && (
                      <p className="text-sm text-slate-500 line-clamp-2">{play.content.substring(0, 80)}...</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs font-medium text-slate-400">{formatRelativeTime(play.created_at)}</p>
                    <div className="h-8 w-8 rounded-lg bg-[#D4AF37]/10 flex items-center justify-center border border-[#D4AF37]/20">
                      <Film className="text-[#D4AF37]" size={14} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
