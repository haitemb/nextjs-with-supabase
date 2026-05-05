import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { Navbar } from "@/components/navbar";
import { User, Sun, Moon, Monitor, Camera } from "lucide-react";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Get name from email or metadata (mocking it if not available)
  const name = user.email?.split('@')[0] || "User";

  return (
    <div className="flex-1 w-full flex flex-col min-h-screen bg-background">
      <Navbar />
      <main className="flex-1 flex flex-col gap-8 px-6 max-w-4xl mx-auto w-full pt-10 pb-20">
        
        <div>
          <h1 className="font-bold text-3xl mb-1 text-primary">User Settings</h1>
          <p className="text-muted-foreground">Manage your account and app preferences.</p>
        </div>
        
        <div className="flex flex-col gap-6">
          
          {/* Account Info Card */}
          <section className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="relative group cursor-pointer">
              <div className="h-24 w-24 rounded-full bg-secondary border-2 border-border overflow-hidden flex items-center justify-center relative">
                <User size={40} className="text-muted-foreground" />
              </div>
              <div className="absolute bottom-0 right-0 bg-primary text-primary-foreground h-8 w-8 rounded-full flex items-center justify-center border-2 border-card shadow-sm cursor-pointer hover:scale-110 transition-transform">
                <Camera size={14} />
              </div>
            </div>
            
            <div className="flex-1">
              <h2 className="text-xl font-bold capitalize">{name}</h2>
              <p className="text-muted-foreground mb-4">{user.email}</p>
              
              <div className="flex flex-wrap gap-3">
                <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2 rounded-xl text-sm font-semibold transition-colors shadow-sm">
                  Edit Account Info
                </button>
                <button className="bg-secondary hover:bg-secondary/80 text-foreground px-5 py-2 rounded-xl text-sm font-semibold transition-colors border border-border/50">
                  Change Password
                </button>
              </div>
            </div>
          </section>

          {/* Theme Preferences Card */}
          <section className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="text-primary"><Moon size={20} /></div>
              <h2 className="text-lg font-semibold">Theme Preferences</h2>
            </div>
            
            <p className="text-sm text-muted-foreground">Select Appearance</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button className="flex flex-col items-center justify-center gap-3 border border-border/50 rounded-xl p-6 hover:border-primary/50 hover:bg-secondary/20 transition-all opacity-50">
                <Sun size={24} className="text-muted-foreground" />
                <span className="text-sm font-medium">Light</span>
              </button>
              <button className="flex flex-col items-center justify-center gap-3 border-2 border-primary rounded-xl p-6 bg-secondary/10 shadow-sm shadow-primary/5 transition-all">
                <Moon size={24} className="text-primary" />
                <span className="text-sm font-medium text-primary">Dark</span>
              </button>
              <button className="flex flex-col items-center justify-center gap-3 border border-border/50 rounded-xl p-6 hover:border-primary/50 hover:bg-secondary/20 transition-all opacity-50">
                <Monitor size={24} className="text-muted-foreground" />
                <span className="text-sm font-medium">Auto</span>
              </button>
            </div>
            <p className="text-xs text-muted-foreground italic mt-2">Auto matches your system's appearance settings. Currently locked to Dark Mode for premium experience.</p>
          </section>

          {/* Danger Zone */}
          <section className="bg-card border border-destructive/20 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-red-400">Delete Account</h2>
              <p className="text-sm text-muted-foreground">Once you delete your account, there is no going back. Please be certain.</p>
            </div>
            <div>
              <button className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-6 py-3 rounded-xl text-sm font-bold transition-colors whitespace-nowrap">
                Delete Account
              </button>
            </div>
          </section>
          
          <div className="mt-8 flex justify-center">
             <LogoutButton />
          </div>

        </div>
      </main>
    </div>
  );
}
