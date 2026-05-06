import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { ProfileClient } from "@/components/profile-client";

async function ProfileContent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch profile from profiles table
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Use profile name, fall back to email prefix
  const name = profile?.name
    || user.email?.split('@')[0]
    || "مستخدم";
    
  const avatarUrl = profile?.avatar_url || null;

  return <ProfileClient initialUser={user} initialName={name} initialAvatar={avatarUrl} />;
}

export default function ProfilePage() {
  return (
    <div className="flex-1 w-full flex flex-col min-h-screen bg-background" dir="rtl">
      <Navbar />
      <main className="flex-1 flex flex-col px-4 sm:px-6 md:px-8 max-w-5xl mx-auto w-full pt-[120px] pb-16">
        <Suspense fallback={
          <div className="flex justify-center items-center py-32">
            <div className="h-10 w-10 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin"></div>
          </div>
        }>
          <ProfileContent />
        </Suspense>
      </main>
    </div>
  );
}
