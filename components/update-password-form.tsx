"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Cairo } from "next/font/google";
import { CheckCircle2 } from "lucide-react";

const cairo = Cairo({ subsets: ["arabic"], weight: ["400", "500", "600", "700"] });

export function UpdatePasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const router = useRouter();

  const handleUpdatePassword = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("كلمات المرور غير متطابقة");
      return;
    }

    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      setIsSuccess(true);
    } catch (error: any) {
      setError(error.message || "حدث خطأ أثناء تحديث كلمة المرور");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn(`flex flex-col gap-8 w-full mx-auto ${cairo.className}`, className)} {...props} dir="rtl">
      <div className="flex flex-col items-center text-center mb-2">
        <img 
          src="/logo.png" 
          alt="مسرحيتي" 
          className="h-24 w-auto object-contain rounded-2xl mb-4 shadow-xl border border-white/5" 
        />
        <h1 className="font-bold text-4xl tracking-widest text-[#D4AF37] mb-3">مسرحيتي</h1>
        <p className="text-slate-400 text-base">منصة لتحويل النصوص المسرحية إلى تجربة تفاعلية</p>
      </div>

      <div className="bg-card/80 backdrop-blur-xl border border-border shadow-[0_0_40px_rgba(0,0,0,0.5)] rounded-[2rem] p-8 sm:p-12 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent"></div>

        {!isSuccess ? (
          <>
            <div className="mb-8 text-center sm:text-right">
              <h2 className="text-3xl font-bold text-foreground">إعادة تعيين كلمة المرور</h2>
              <p className="text-slate-400 text-base mt-2">
                أدخل كلمة المرور الجديدة لحسابك
              </p>
            </div>

            <form onSubmit={handleUpdatePassword}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="password" className="text-foreground dark:text-slate-300 text-sm font-semibold">كلمة المرور الجديدة</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-background dark:bg-[#1a212d] border-border focus-visible:border-[#D4AF37] focus-visible:ring-1 focus-visible:ring-[#D4AF37] h-14 rounded-xl text-foreground text-left px-4 placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-all"
                    dir="ltr"
                  />
                </div>

                <div className="grid gap-3">
                  <Label htmlFor="confirm-password" className="text-foreground dark:text-slate-300 text-sm font-semibold">تأكيد كلمة المرور</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="••••••••"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-background dark:bg-[#1a212d] border-border focus-visible:border-[#D4AF37] focus-visible:ring-1 focus-visible:ring-[#D4AF37] h-14 rounded-xl text-foreground text-left px-4 placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-all"
                    dir="ltr"
                  />
                </div>

                {error && <p className="text-sm text-red-400 bg-red-500/10 p-4 rounded-xl border border-red-500/20 font-medium">{error}</p>}

                <Button type="submit" className="w-full h-14 rounded-xl bg-[#D4AF37] hover:bg-[#B8860B] text-black font-bold text-lg shadow-[0_0_20px_rgba(212,175,55,0.2)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:scale-[1.02] transition-all mt-4" disabled={isLoading}>
                  {isLoading ? "جاري التحديث..." : "تحديث كلمة المرور"}
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-center gap-6 py-6">
            <div className="h-20 w-20 rounded-full bg-green-500/10 flex items-center justify-center border border-green-500/20">
              <CheckCircle2 size={40} className="text-green-400" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">تم التحديث بنجاح!</h2>
              <p className="text-slate-400 text-base">
                تم تغيير كلمة المرور الخاصة بك بنجاح. يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة.
              </p>
            </div>

            <Button
              onClick={() => router.push('/auth/login')}
              className="w-full h-14 rounded-xl bg-[#D4AF37] hover:bg-[#B8860B] text-black font-bold text-lg shadow-lg mt-4"
            >
              الذهاب لتسجيل الدخول
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
