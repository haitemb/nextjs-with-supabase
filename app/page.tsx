import { AuthButton } from "@/components/auth-button";
import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

async function HomeContent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen flex flex-col items-center bg-background text-foreground relative overflow-hidden">
      
      {/* Background elegant glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none -z-10"></div>
      
      <div className="flex-1 w-full flex flex-col items-center relative z-10">
        <nav className="w-full flex justify-center border-b border-border h-20 bg-background/50 backdrop-blur-md">
          <div className="w-full max-w-7xl flex justify-between items-center px-6">
            <Link href={"/"} className="font-bold text-2xl tracking-widest text-primary">
              AL-MASRAH AI
            </Link>
            <Suspense>
              <AuthButton />
            </Suspense>
          </div>
        </nav>
        
        <div className="flex-1 flex flex-col justify-center items-center gap-8 max-w-4xl p-5 text-center mt-20">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground leading-tight">
            The Future of <span className="text-primary">Theatre</span> is Here.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Transform your Arabic scripts into cinematic, interactive presentations in seconds using advanced AI extraction and dynamic staging.
          </p>
          
          <div className="flex items-center gap-4 mt-8">
            <Link 
              href="/auth/login" 
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-4 rounded-full font-bold text-lg shadow-[0_0_40px_rgba(250,204,21,0.3)] hover:scale-105 transition-all"
            >
              Get Started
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
