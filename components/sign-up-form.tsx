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

export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    if (password !== repeatPassword) {
      setError("كلمات المرور غير متطابقة");
      setIsLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name,
          }
        },
      });
      if (error) throw error;
      router.push(`/auth/verify?email=${encodeURIComponent(email)}&type=signup`);
    } catch (error: any) {
      setError(error.message || "حدث خطأ أثناء إنشاء الحساب");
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
          <h2 className="text-3xl font-bold text-foreground">إنشاء حساب</h2>
          <p className="text-slate-400 text-base mt-2">
            قم بإنشاء حسابك لبدء بناء مسرحك
          </p>
        </div>

        <form onSubmit={handleSignUp}>
          <div className="flex flex-col gap-5">
            <div className="grid gap-3">
              <Label htmlFor="name" className="text-foreground dark:text-slate-300 text-sm font-semibold">الاسم</Label>
              <Input
                id="name"
                type="text"
                placeholder="أحمد محمد"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-background dark:bg-[#1a212d] border-border focus-visible:border-[#D4AF37] focus-visible:ring-1 focus-visible:ring-[#D4AF37] h-14 rounded-xl text-foreground text-right px-4 placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-all"
              />
            </div>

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
              <Label htmlFor="password" className="text-foreground dark:text-slate-300 text-sm font-semibold">كلمة المرور</Label>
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
              <Label htmlFor="repeat-password" className="text-foreground dark:text-slate-300 text-sm font-semibold">تأكيد كلمة المرور</Label>
              <Input
                id="repeat-password"
                type="password"
                placeholder="••••••••"
                required
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
                className="bg-background dark:bg-[#1a212d] border-border focus-visible:border-[#D4AF37] focus-visible:ring-1 focus-visible:ring-[#D4AF37] h-14 rounded-xl text-foreground text-left px-4 placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-all"
                dir="ltr"
              />
            </div>

            {error && <p className="text-sm text-red-400 bg-red-500/10 p-4 rounded-xl border border-red-500/20 font-medium">{error}</p>}

            <Button type="submit" className="w-full h-14 rounded-xl bg-[#D4AF37] hover:bg-[#B8860B] text-black font-bold text-lg shadow-[0_0_20px_rgba(212,175,55,0.2)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:scale-[1.02] transition-all mt-4" disabled={isLoading}>
              {isLoading ? "جاري إنشاء الحساب..." : "إنشاء حساب"}
            </Button>
          </div>

          <div className="mt-8 text-center text-base text-slate-400">
            لديك حساب بالفعل؟{" "}
            <Link
              href="/auth/login"
              className="text-[#D4AF37] hover:text-[#B8860B] font-bold transition-colors"
            >
              تسجيل الدخول
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
