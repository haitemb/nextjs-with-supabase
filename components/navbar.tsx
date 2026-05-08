"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, X } from "lucide-react";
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
    { name: "الملف الشخصي", href: "/profile", mobileOnly: true },
  ];

  return (
    <header 
      dir="rtl" 
      className={`fixed top-0 w-full z-[100] glass-morphism grid grid-cols-2 md:grid-cols-3 items-center px-6 md:px-10 h-20 shadow-lg shadow-black/20 transition-all ${cairo.className}`}
    >
      {/* Right side: Logo */}
      <div className="flex items-center justify-start">
        <Link href={"/"} className="group flex items-center gap-2">
          <span className="text-2xl font-bold tracking-tighter text-primary antialiased transition-all group-hover:drop-shadow-[0_0_8px_rgba(212,175,55,0.4)]">
            المسرح AI
          </span>
        </Link>
      </div>

      {/* Center: Desktop Navigation */}
      <nav className="hidden md:flex items-center justify-center gap-10">
        {navLinks.filter(link => !link.mobileOnly).map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link 
              key={link.href}
              href={link.href} 
              className={`text-[15px] font-medium transition-all duration-300 relative py-2 ${
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {link.name}
              {isActive && (
                <span className="absolute -bottom-1 left-0 right-0 h-[2px] bg-primary shadow-[0_0_10px_rgba(212,175,55,0.5)] rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Left side: Icons (Desktop) */}
      <div className="hidden md:flex items-center justify-end gap-6">
        <button className="text-primary hover:text-foreground transition-all relative group p-2 rounded-full hover:bg-primary/10">
          <Bell size={20} className="transition-transform group-hover:scale-110" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-background"></span>
        </button>
        
        <Link 
          href="/profile" 
          className={`w-10 h-10 rounded-full border-2 overflow-hidden flex items-center justify-center transition-all relative group ${
            pathname === "/profile" 
              ? "border-primary shadow-[0_0_15px_rgba(212,175,55,0.3)]" 
              : "border-border hover:border-primary/50"
          }`}
        >
           {avatarUrl ? (
             <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
           ) : (
             <div className="w-full h-full bg-secondary flex items-center justify-center text-muted-foreground">
               <Menu size={16} />
             </div>
           )}
        </Link>
      </div>

      {/* Mobile Menu Button */}
      <div className="md:hidden flex items-center justify-end gap-4">
        <button className="text-primary p-2 rounded-full hover:bg-primary/10 relative">
          <Bell size={22} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-background"></span>
        </button>
        <button 
          className="text-primary p-2 rounded-full hover:bg-primary/10 transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Navigation Menu */}
      <div className={`absolute top-full right-0 w-full glass-morphism border-t-0 flex flex-col md:hidden py-6 px-6 gap-3 shadow-2xl transition-all duration-300 origin-top ${
        isMobileMenuOpen ? "scale-y-100 opacity-100 visible" : "scale-y-95 opacity-0 invisible"
      }`}>
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link 
              key={link.href}
              href={link.href} 
              onClick={() => setIsMobileMenuOpen(false)}
              className={`text-base font-medium py-4 px-5 rounded-2xl transition-all ${
                isActive 
                  ? "text-primary bg-primary/10 shadow-inner" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              {link.name}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
