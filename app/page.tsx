import { AuthButton } from "@/components/auth-button";
import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Cairo } from "next/font/google";

const cairo = Cairo({ subsets: ["arabic"], weight: ["400", "500", "600", "700"] });

async function HomeContent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className={`min-h-screen flex flex-col items-center bg-background text-foreground relative overflow-hidden ${cairo.className}`} dir="rtl">
      
      {/* Background elegant glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none -z-10"></div>
      
      <div className="flex-1 w-full flex flex-col items-center relative z-10">
        <nav className="w-full flex justify-center border-b border-border h-20 bg-background/50 backdrop-blur-md">
          <div className="w-full max-w-7xl flex justify-between items-center px-6">
            <Link href={"/"} className="flex items-center gap-3 font-bold text-2xl text-primary">
              <img src="/logo.png" alt="مسرحيتي" className="h-12 w-auto object-contain rounded-xl shadow-[0_0_15px_rgba(212,175,55,0.2)]" />
              <span>مسرحيتي</span>
            </Link>
            <Suspense>
              <AuthButton />
            </Suspense>
          </div>
        </nav>
        
        <div className="flex-1 flex flex-col justify-center items-center gap-8 max-w-4xl p-5 text-center mt-20">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground leading-tight">
            مستقبل <span className="text-primary">مسرحيتي</span> يبدأ من هنا.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
            حوّل نصوصك المسرحية العربية إلى عروض سينمائية تفاعلية في ثوانٍ باستخدام استخراج الذكاء الاصطناعي المتقدم والإخراج الديناميكي في تطبيق مسرحيتي.
          </p>
          
          <div className="flex items-center gap-4 mt-8">
            <Link 
              href="/auth/login" 
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-10 py-4 rounded-full font-bold text-xl shadow-[0_0_40px_rgba(250,204,21,0.3)] hover:scale-105 transition-all"
            >
              ابدأ الآن
            </Link>
          </div>
        </div>

      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-10 w-10 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}
