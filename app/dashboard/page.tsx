import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/dashboard-client";
import { Navbar } from "@/components/navbar";

async function DashboardContent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return <DashboardClient />;
}

export default function DashboardPage() {
  return (
    <div className="flex-1 w-full flex flex-col min-h-screen bg-background" dir="rtl">
      <Navbar />
      <main className="flex-1 flex flex-col px-4 sm:px-6 md:px-8 max-w-6xl mx-auto w-full pt-[120px] pb-16">
        <Suspense fallback={
          <div className="flex justify-center items-center py-32">
            <div className="h-10 w-10 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin"></div>
          </div>
        }>
          <DashboardContent />
        </Suspense>
      </main>
    </div>
  );
}
