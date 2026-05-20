import { Film } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Play } from "@/lib/supabase/db";
import React from "react";

interface RecentPlaysListProps {
  recentPlays: Play[];
  dataLoading: boolean;
  formatRelativeTime: (dateStr: string) => string;
}

export const RecentPlaysList = React.memo(function RecentPlaysList({
  recentPlays,
  dataLoading,
  formatRelativeTime,
}: RecentPlaysListProps) {
  return (
    <div className="flex flex-col gap-8 mt-16 pb-8 border-t border-border/50 pt-12">
      <div className="flex justify-between items-center px-2">
        <h2 className="text-2xl font-bold text-foreground tracking-tight">المشاريع الأخيرة</h2>
        {recentPlays.length > 0 && (
          <Link href="/plays">
            <Button variant="ghost" className="text-[#D4AF37] hover:text-[#D4AF37] hover:bg-[#D4AF37]/10 rounded-full px-6 font-semibold transition-colors">
              عرض الكل
            </Button>
          </Link>
        )}
      </div>
      
      {dataLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-[140px] rounded-3xl" />
          <Skeleton className="h-[140px] rounded-3xl" />
          <Skeleton className="h-[140px] rounded-3xl" />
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
  );
});
