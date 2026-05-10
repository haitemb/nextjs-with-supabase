"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, X, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { Cairo } from "next/font/google";
import { getAvatarDisplayUrl } from "@/lib/avatar-utils";

const cairo = Cairo({ subsets: ["arabic"], weight: ["400", "600", "700"] });

export function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const { fetchProfile } = await import('@/lib/supabase/db');
        const profile = await fetchProfile();
        if (profile?.avatar_url) {
          setAvatarUrl(getAvatarDisplayUrl(profile.avatar_url));
        }
      } catch (e) {
        console.error(e);
      }
    }
    
    loadProfile();

    // Listen for profile updates from other components
    window.addEventListener("profile-updated", loadProfile);
    return () => window.removeEventListener("profile-updated", loadProfile);
  }, []);

  const navLinks = [
    { name: "الرئيسية", href: "/dashboard" },
    { name: "الأسعار", href: "/pricing" },
    { name: "الملف الشخصي", href: "/profile", mobileOnly: true },
  ];

  return (
    <header 
      dir="rtl" 
      className={`fixed top-0 w-full z-[100] glass-morphism border-b border-white/5 px-8 md:px-16 h-24 flex items-center justify-between shadow-2xl transition-all duration-500 ${cairo.className}`}
    >
      {/* Right side: Logo */}
      <div className="flex items-center gap-4">
        <Link href={"/"} className="group flex items-center gap-3">
          <div className="h-12 w-12 bg-primary rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.4)] transition-transform group-hover:rotate-12 group-hover:scale-110">
             <span className="text-background font-black text-2xl">M</span>
          </div>
          <span className="text-2xl md:text-3xl font-black tracking-tight text-foreground antialiased transition-all group-hover:text-primary">
            المسرح <span className="text-primary group-hover:text-foreground">AI</span>
          </span>
        </Link>
      </div>

      {/* Center: Desktop Navigation */}
      <nav className="hidden md:flex items-center gap-12">
        {navLinks.filter(link => !link.mobileOnly).map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link 
              key={link.href}
              href={link.href} 
              className={`text-[17px] font-bold transition-all duration-300 relative py-2 group/nav ${
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {link.name}
              <span className={`absolute -bottom-1 left-0 h-[3px] bg-primary rounded-full transition-all duration-300 ${
                isActive ? "w-full shadow-[0_0_15px_rgba(212,175,55,0.6)]" : "w-0 group-hover/nav:w-1/2"
              }`} />
            </Link>
          );
        })}
      </nav>

      {/* Left side: Icons (Desktop) */}
      <div className="hidden md:flex items-center gap-8">
        <button className="text-muted-foreground hover:text-primary transition-all relative group p-3 rounded-2xl hover:bg-primary/10">
          <Bell size={24} className="transition-transform group-hover:scale-110" />
          <span className="absolute top-3 right-3 w-3 h-3 bg-red-500 rounded-full border-4 border-background"></span>
        </button>
        
        <Link 
          href="/profile" 
          className={`h-14 w-14 rounded-2xl border-2 overflow-hidden flex items-center justify-center transition-all relative group shadow-lg ${
            pathname === "/profile" 
              ? "border-primary ring-4 ring-primary/20" 
              : "border-border hover:border-primary/50"
          }`}
        >
           {avatarUrl ? (
             <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
           ) : (
             <div className="w-full h-full bg-secondary flex items-center justify-center text-muted-foreground">
               <Menu size={20} />
             </div>
           )}
           <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </Link>
      </div>

      {/* Mobile Menu Button */}
      <div className="md:hidden flex items-center gap-4">
        <button className="text-primary p-3 rounded-2xl hover:bg-primary/10 relative">
          <Bell size={26} />
          <span className="absolute top-3 right-3 w-3 h-3 bg-red-500 rounded-full border-4 border-background"></span>
        </button>
        <button 
          className="text-primary p-3 rounded-2xl hover:bg-primary/10 transition-all active:scale-90"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={32} /> : <Menu size={32} />}
        </button>
      </div>

      {/* Mobile Navigation Menu */}
      <div className={`absolute top-28 right-6 left-6 glass-morphism rounded-[2.5rem] flex flex-col md:hidden py-8 px-8 gap-4 shadow-2xl transition-all duration-500 origin-top border border-white/5 ${
        isMobileMenuOpen ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 -translate-y-10 pointer-events-none"
      }`}>
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link 
              key={link.href}
              href={link.href} 
              onClick={() => setIsMobileMenuOpen(false)}
              className={`text-xl font-bold py-5 px-8 rounded-3xl transition-all flex items-center justify-between group ${
                isActive 
                  ? "text-primary bg-primary/10 shadow-inner" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              }`}
            >
              {link.name}
              <ArrowLeft size={20} className={`transition-transform ${isActive ? "translate-x-0" : "-translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`} />
            </Link>
          );
        })}
      </div>
    </header>
  );
}
