import { Film, Clock, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import React from "react";

interface StatsGridProps {
  playCount: number;
  lastProjectDate: string | null;
  remainingGenerations: number | null;
  dataLoading: boolean;
  formatRelativeTime: (dateStr: string) => string;
}

export const StatsGrid = React.memo(function StatsGrid({
  playCount,
  lastProjectDate,
  remainingGenerations,
  dataLoading,
  formatRelativeTime,
}: StatsGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {dataLoading ? (
        <>
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-28 rounded-3xl" />
        </>
      ) : (
        <>
          <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-3xl p-6 flex items-center justify-between shadow-xl hover:border-[#D4AF37]/30 transition-all duration-300">
            <div className="flex flex-col gap-1">
              <span className="text-3xl font-bold text-foreground tracking-tight">
                {playCount}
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
                {lastProjectDate ? formatRelativeTime(lastProjectDate) : "لا يوجد"}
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
                {remainingGenerations !== null ? `${remainingGenerations} محاولة` : "غير محدود"}
              </span>
              <span className="text-sm font-medium text-slate-400">عدد المحاولات المتبقية</span>
            </div>
            <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-inner">
              <Sparkles className="text-blue-400" size={26} />
            </div>
          </div>
        </>
      )}
    </div>
  );
});
