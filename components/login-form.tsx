"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Cairo } from "next/font/google";

const cairo = Cairo({ subsets: ["arabic"], weight: ["400", "500", "600", "700"] });

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      // Refresh server cache so profile/dashboard load fresh data for the new user
      router.refresh();
      router.push("/dashboard");
    } catch (error: any) {
      setError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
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

        <div className="mb-8 text-center sm:text-right">
          <h2 className="text-3xl font-bold text-foreground">مرحباً بعودتك</h2>
          <p className="text-slate-400 text-base mt-2">
            سجّل الدخول للمتابعة
          </p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="flex flex-col gap-6">
            <div className="grid gap-3">
              <Label htmlFor="email" className="text-foreground dark:text-slate-300 text-sm font-semibold">البريد الإلكتروني</Label>
              <Input
                id="email"
                type="email"
                placeholder="example@email.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-background dark:bg-[#1a212d] border-border focus-visible:border-[#D4AF37] focus-visible:ring-1 focus-visible:ring-[#D4AF37] h-14 rounded-xl text-foreground text-left px-4 placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-all"
                dir="ltr"
              />
            </div>

            <div className="grid gap-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-foreground dark:text-slate-300 text-sm font-semibold">كلمة المرور</Label>
                <Link
                  href="/auth/forgot-password"
                  className="text-sm text-[#D4AF37] hover:text-[#B8860B] transition-colors font-medium"
                >
                  هل نسيت كلمة المرور؟
                </Link>
              </div>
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

            {error && <p className="text-sm text-red-400 bg-red-500/10 p-4 rounded-xl border border-red-500/20 font-medium">{error}</p>}

            <Button type="submit" className="w-full h-14 rounded-xl bg-[#D4AF37] hover:bg-[#B8860B] text-black font-bold text-lg shadow-[0_0_20px_rgba(212,175,55,0.2)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:scale-[1.02] transition-all mt-4" disabled={isLoading}>
              {isLoading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
            </Button>
          </div>

          <div className="mt-8 text-center text-base text-slate-400">
            ليس لديك حساب؟{" "}
            <Link
              href="/auth/sign-up"
              className="text-[#D4AF37] hover:text-[#B8860B] font-bold transition-colors"
            >
              إنشاء حساب
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
