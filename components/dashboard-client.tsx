"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TheatreViewer } from "./theatre/TheatreViewer";
import { UploadCloud, FileText, Clock, Film, PlusCircle } from "lucide-react";
import Image from "next/image";

export function DashboardClient() {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [showJson, setShowJson] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    setError(null);
    setResult(null);
    
    if (text && file) {
      setError("Please provide either text or a file, not both.");
      return;
    }

    if (!text.trim() && !file) {
      setError("Please provide text or upload a file.");
      return;
    }

    setLoading(true);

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
        throw new Error(`Server returned a non-JSON error: ${textRes.substring(0, 100)}...`);
      }

      if (!res.ok) {
        throw new Error(data?.error || "Failed to process.");
      }

      setResult(data.data);
      
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="fixed inset-0 z-[110] bg-background">
        <div className="absolute top-6 right-6 z-[120] flex gap-3" dir="ltr">
          <Button variant="outline" onClick={() => setShowJson(!showJson)} className="rounded-full bg-black/50 border-white/10 backdrop-blur hover:bg-white/10 text-white">
            {showJson ? "Hide JSON" : "Show JSON"}
          </Button>
          <Button onClick={() => setResult(null)} className="rounded-full bg-red-500/20 text-red-100 hover:bg-red-500/40 border border-red-500/30 backdrop-blur">
            Close Theatre
          </Button>
        </div>

        {showJson ? (
          <div className="p-6 bg-card border border-border/50 rounded-2xl shadow-sm h-full w-full max-w-5xl mx-auto overflow-auto pt-24">
            <h3 className="font-semibold text-lg mb-4 text-primary">Extraction Result:</h3>
            <pre className="text-sm whitespace-pre-wrap text-muted-foreground" dir="ltr">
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
    <div className="flex flex-col gap-10 w-full mx-auto max-w-5xl mt-24">
      <div className="flex flex-col gap-10 animate-in fade-in duration-700" dir="rtl">
        
        {/* Header & Stats */}
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">أهلاً بك مجدداً</h1>
            <p className="text-muted-foreground">إليك آخر مستجدات مسرحك الرقمي</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-card border border-border/50 rounded-2xl p-6 flex items-center justify-between shadow-sm">
              <div className="flex flex-col">
                <span className="text-3xl font-bold">24</span>
                <span className="text-sm text-muted-foreground">إجمالي العروض</span>
              </div>
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Film className="text-primary" size={24} />
              </div>
            </div>
            <div className="bg-card border border-border/50 rounded-2xl p-6 flex items-center justify-between shadow-sm">
              <div className="flex flex-col">
                <span className="text-3xl font-bold">42 ساعة</span>
                <span className="text-sm text-muted-foreground">وقت المعالجة</span>
              </div>
              <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center">
                <Clock className="text-muted-foreground" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Upload Area */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">ابدأ مشروعاً جديداً</h2>
          
          {error && <div className="text-destructive text-sm p-4 bg-destructive/10 rounded-xl border border-destructive/20">{error}</div>}
          
          <div className="bg-card border-2 border-dashed border-border hover:border-primary/50 transition-colors rounded-3xl p-10 flex flex-col items-center justify-center text-center gap-6 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center relative z-10">
              <UploadCloud className="text-primary" size={32} />
            </div>
            
            <div className="relative z-10">
              <h3 className="text-2xl font-bold mb-2">قم بتحميل السيناريو الخاص بك</h3>
              <p className="text-muted-foreground text-sm max-w-md mx-auto leading-relaxed">
                اسحب الملفات هنا أو اضغط للتصفح لبدء التحويل السينمائي. (PDF, Word, TXT)
              </p>
              {file && (
                <div className="mt-4 inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium border border-primary/20">
                  <FileText size={16} />
                  {file.name}
                </div>
              )}
            </div>

            <input 
              type="file" 
              ref={fileInputRef}
              accept=".txt,.pdf,.docx" 
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            
            <Button 
              size="lg"
              onClick={() => !file ? fileInputRef.current?.click() : handleGenerate()}
              disabled={loading}
              className="relative z-10 rounded-full px-10 text-primary-foreground font-semibold shadow-lg shadow-primary/25 hover:scale-105 transition-transform"
            >
              {loading ? "جاري المعالجة..." : file ? "توليد المسرحية" : "اختيار ملف"}
            </Button>
          </div>

          <div className="flex items-center gap-4 my-4 opacity-50">
            <div className="flex-1 h-px bg-border"></div>
            <span className="text-xs uppercase tracking-widest">أو أدخل النص يدوياً</span>
            <div className="flex-1 h-px bg-border"></div>
          </div>

          <div className="flex flex-col gap-3 relative group">
            <Textarea
              placeholder="ألصق نص المسرحية هنا..."
              className="min-h-[200px] text-base resize-y bg-card border-border/50 focus:border-primary/50 rounded-2xl p-6"
              value={text}
              onChange={(e) => setText(e.target.value)}
              dir="rtl"
            />
            <div className="absolute bottom-6 left-6">
               <Button
                onClick={handleGenerate}
                disabled={loading || (!text.trim() && !file)}
                size="sm"
                className="rounded-full shadow-md shadow-primary/20"
              >
                {loading ? "جاري المعالجة..." : "توليد"}
              </Button>
            </div>
          </div>
        </div>

        {/* Recent Projects Placeholder */}
        <div className="flex flex-col gap-6 mt-8 pb-16">
          <div className="flex justify-between items-end">
            <h2 className="text-xl font-bold">المشاريع الأخيرة</h2>
            <button className="text-sm text-primary hover:underline">عرض الكل</button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="group aspect-video rounded-2xl border border-border/50 bg-card flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-primary/50 transition-colors hover:bg-secondary/50">
              <PlusCircle size={32} className="text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="font-medium">مشروع جديد</span>
            </div>
            
            <div className="aspect-video rounded-2xl border border-border/50 overflow-hidden relative group cursor-pointer">
              <Image src="/assets/backgrounds/streat.jpg" alt="Project" fill className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
              <div className="absolute bottom-4 right-4 text-right">
                <h3 className="font-bold text-white mb-1">سراب النيون</h3>
                <p className="text-xs text-white/60">تم التعديل يوم أمس</p>
              </div>
            </div>
            
            <div className="aspect-video rounded-2xl border border-border/50 overflow-hidden relative group cursor-pointer">
              <Image src="/assets/backgrounds/class.jpg" alt="Project" fill className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
              <div className="absolute bottom-4 right-4 text-right">
                <h3 className="font-bold text-white mb-1">وردة الصحراء</h3>
                <p className="text-xs text-white/60">تم التعديل منذ ساعتين</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

