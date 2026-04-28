import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/dashboard-client";
import { Navbar } from "@/components/navbar";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="flex-1 w-full flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 flex flex-col gap-6 px-4 max-w-5xl mx-auto w-full pt-10">
        <h1 className="font-bold text-3xl mb-4 text-center sm:text-left">Dashboard</h1>
        <DashboardClient />
      </main>
    </div>
  );
}
