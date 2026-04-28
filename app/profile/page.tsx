import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { Navbar } from "@/components/navbar";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="flex-1 w-full flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 flex flex-col gap-6 px-4 max-w-2xl mx-auto w-full pt-10">
        <h1 className="font-bold text-3xl mb-8">Profile</h1>
        
        <div className="flex flex-col gap-8">
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold border-b pb-2">Account Info</h2>
            <div className="flex flex-col gap-1">
              <span className="text-sm text-foreground/60">Email</span>
              <span className="font-medium">{user.email}</span>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold border-b pb-2">Actions</h2>
            <div>
              <LogoutButton />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
