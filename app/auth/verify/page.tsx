"use client";

import { useState, Suspense } from "react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Cairo } from "next/font/google";
import { CheckCircle2 } from "lucide-react";

const cairo = Cairo({ subsets: ["arabic"], weight: ["400", "500", "600", "700"] });

function VerifyForm() {
  const [step, setStep] = useState<1 | 2>(1); // 1 = OTP, 2 = Success
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const router = useRouter();

  const email = searchParams.get("email") || "";
  const type = searchParams.get("type") as "signup" | "recovery" | null;

  const handleVerifyOtp = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email) {
      setError("البريد الإلكتروني غير متوفر");
      return;
    }

    setIsLoading(true);
    setError(null);

    const supabase = createClient();

    // type parameter mapping for verifyOtp
    const otpType = type === "recovery" ? "recovery" : "email";

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: otpType,
      });

      if (error) throw error;

      if (type === "recovery") {
        router.push("/auth/reset-password"); // Redirect to the correct reset password path
      } else {
        // signup success
        setStep(2);
      }
    } catch (error: any) {
      setError(error.message || "الرمز غير صالح");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full mx-auto">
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

        {step === 1 && (
          <>
            <div className="mb-8 text-center sm:text-right">
              <h2 className="text-3xl font-bold text-foreground">أدخل رمز التحقق</h2>
              <p className="text-slate-400 text-base mt-2">
                تم إرسال رمز إلى <span className="text-foreground font-medium" dir="ltr">{email}</span>
              </p>
            </div>

            <form onSubmit={handleVerifyOtp}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="otp" className="text-slate-300 text-sm font-semibold">رمز التحقق</Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="••••••••"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="bg-[#1a212d] border-border focus-visible:border-[#D4AF37] focus-visible:ring-1 focus-visible:ring-[#D4AF37] h-14 rounded-xl text-foreground text-center text-2xl tracking-widest px-4 placeholder:text-slate-600 transition-all font-mono"
                    dir="ltr"
                    maxLength={8}
                  />
                </div>

                {error && <p className="text-sm text-red-400 bg-red-500/10 p-4 rounded-xl border border-red-500/20 font-medium">{error}</p>}

                <Button type="submit" className="w-full h-14 rounded-xl bg-[#D4AF37] hover:bg-[#B8860B] text-black font-bold text-lg shadow-[0_0_20px_rgba(212,175,55,0.2)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:scale-[1.02] transition-all mt-4" disabled={isLoading}>
                  {isLoading ? "جاري التحقق..." : "تأكيد"}
                </Button>

                <Link href={type === "recovery" ? "/auth/forgot-password" : "/auth/sign-up"} className="w-full">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-14 rounded-xl border-border hover:bg-white/5 text-slate-300 font-bold text-lg transition-all"
                    disabled={isLoading}
                  >
                    تعديل البريد الإلكتروني
                  </Button>
                </Link>
              </div>
            </form>
          </>
        )}

        {step === 2 && (
          <div className="flex flex-col items-center justify-center text-center gap-6 py-6">
            <div className="h-20 w-20 rounded-full bg-green-500/10 flex items-center justify-center border border-green-500/20">
              <CheckCircle2 size={40} className="text-green-400" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">تم التحقق بنجاح!</h2>
              <p className="text-slate-400 text-base">
                تم تأكيد حسابك بنجاح. يمكنك الآن المتابعة إلى المنصة.
              </p>
            </div>

            <Button
              onClick={() => { window.location.href = "/dashboard"; }}
              className="w-full h-14 rounded-xl bg-[#D4AF37] hover:bg-[#B8860B] text-black font-bold text-lg shadow-lg mt-4"
            >
              الذهاب إلى المنصة
            </Button>
          </div>
        )}

      </div>
    </div>
  );
}

export default function Page() {
  return (
    <div className={cn(`flex min-h-screen w-full items-center justify-center p-4 sm:p-8 bg-background ${cairo.className}`)} dir="rtl">
      <div className="w-full max-w-lg">
        <Suspense fallback={
          <div className="flex justify-center items-center py-32">
            <div className="h-10 w-10 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin"></div>
          </div>
        }>
          <VerifyForm />
        </Suspense>
      </div>
    </div>
  );
}
