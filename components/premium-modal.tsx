"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, Clock, ArrowRight, X, Gem } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UsageLimits } from "@/lib/supabase/db";
import Link from "next/link";
import { Cairo } from "next/font/google";

const cairo = Cairo({ subsets: ["arabic"], weight: ["400", "700", "900"] });

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  limits: UsageLimits | null;
}

export function PremiumModal({ isOpen, onClose, limits }: PremiumModalProps) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    if (!isOpen || !limits) return;

    const calculateTimeLeft = () => {
      const lastRecharge = new Date(limits.last_recharge_at).getTime();
      const intervalMs = limits.recharge_interval_hours * 60 * 60 * 1000;
      const nextRecharge = lastRecharge + intervalMs;
      const now = new Date().getTime();
      
      const diff = nextRecharge - now;

      if (diff <= 0) {
        setTimeLeft("قريباً جداً");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      if (hours > 0) {
        setTimeLeft(`${hours} ساعة و ${minutes} دقيقة`);
      } else {
        setTimeLeft(`${minutes} دقيقة`);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000); // Update every minute

    return () => clearInterval(timer);
  }, [isOpen, limits]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-background/80 backdrop-blur-xl animate-in fade-in duration-500" dir="rtl">
      <div 
        className={`glass-morphism rounded-[3rem] p-10 md:p-14 w-full max-w-2xl shadow-[0_30px_100px_rgba(0,0,0,0.5)] relative overflow-hidden border-primary/20 animate-in zoom-in-95 slide-in-from-bottom-10 duration-700 ${cairo.className}`}
      >
        {/* Background Glow */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 blur-[100px] rounded-full pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none"></div>

        <button 
          onClick={onClose} 
          className="absolute top-10 left-10 text-muted-foreground hover:text-foreground transition-all hover:rotate-90 duration-300"
        >
          <X size={32} />
        </button>

        <div className="flex flex-col items-center text-center gap-10">
          <div className="h-28 w-28 bg-primary/20 rounded-[2.5rem] flex items-center justify-center border-2 border-primary/30 shadow-[0_0_50px_rgba(212,175,55,0.2)] animate-pulse">
            <Gem size={56} className="text-primary" />
          </div>

          <div className="space-y-4">
            <h2 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-tight">لقد استنفدت المحاولات المجانية</h2>
            <p className="text-xl text-muted-foreground max-w-lg mx-auto leading-relaxed font-medium">
              يمكنك الانتظار حتى إعادة شحن المحاولات المجانية أو الترقية إلى الخطة الاحترافية للحصول على استخدام غير محدود وتجربة أسرع.
            </p>
          </div>

          {/* Status Card */}
          <div className="w-full bg-secondary/40 border border-border/40 rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-around gap-8 relative group">
            <div className="flex flex-col items-center gap-3">
              <span className="text-muted-foreground font-bold text-sm uppercase tracking-widest">المحاولات المتبقية</span>
              <span className="text-4xl font-black text-foreground">0</span>
            </div>
            
            <div className="hidden md:block w-px h-12 bg-border/40"></div>

            <div className="flex flex-col items-center gap-3">
              <span className="text-muted-foreground font-bold text-sm uppercase tracking-widest flex items-center gap-2">
                <Clock size={16} className="text-primary" />
                إعادة الشحن بعد
              </span>
              <span className="text-2xl font-black text-primary">{timeLeft || "جاري الحساب..."}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-5 w-full pt-4">
            <Link href="/pricing" className="flex-[2]" onClick={onClose}>
              <Button className="w-full h-18 text-xl font-black rounded-3xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_15px_40px_rgba(212,175,55,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98]">
                الترقية للخطة الاحترافية
                <Gem size={24} className="mr-3" />
              </Button>
            </Link>
            <Button 
              variant="outline" 
              onClick={onClose}
              className="flex-1 h-18 text-xl font-bold rounded-3xl border-border bg-secondary/30 hover:bg-secondary/60 transition-all"
            >
              إغلاق
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground/60 font-medium italic">استمتع بتجربة إخراج سينمائية بلا حدود مع المشتركين المحترفين</p>
        </div>
      </div>
    </div>
  );
}
