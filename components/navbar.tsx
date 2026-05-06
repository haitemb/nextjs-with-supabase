"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Cairo } from "next/font/google";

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
          setAvatarUrl(profile.avatar_url);
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadProfile();
  }, []);

  const navLinks = [
    { name: "الرئيسية", href: "/dashboard" },
    { name: "الملف الشخصي", href: "/profile", mobileOnly: true },
  ];

  return (
    <header 
      dir="rtl" 
      className={`fixed top-0 w-full z-[100] border-b border-border bg-card/80 backdrop-blur-xl grid grid-cols-2 md:grid-cols-3 items-center px-6 md:px-8 py-4 shadow-2xl shadow-black/50 transition-all ${cairo.className}`}
    >
      {/* Right side: Logo */}
      <div className="flex items-center justify-start">
        <Link href={"/"} className="text-2xl font-bold tracking-widest text-[#D4AF37] antialiased">
          المسرح AI
        </Link>
      </div>

      {/* Center: Desktop Navigation */}
      <nav className="hidden md:flex items-center justify-center gap-8">
        {navLinks.filter(link => !link.mobileOnly).map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link 
              key={link.href}
              href={link.href} 
              className={`text-base font-semibold transition-all duration-300 relative ${
                isActive 
                  ? "text-[#D4AF37]" 
                  : "text-slate-400 hover:text-foreground"
              }`}
            >
              {link.name}
              {isActive && (
                <span className="absolute -bottom-5 left-0 right-0 h-[2px] bg-[#D4AF37] shadow-[0_0_8px_#D4AF37]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Left side: Icons (Desktop) */}
      <div className="hidden md:flex items-center justify-end gap-6">
        <button className="text-[#D4AF37] hover:text-foreground transition-colors relative group">
          <Bell size={22} />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-[#141923]"></span>
        </button>
        
        <Link 
          href="/profile" 
          className={`w-10 h-10 rounded-full border overflow-hidden flex items-center justify-center transition-all relative ${
            pathname === "/profile" 
              ? "border-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.3)]" 
              : "border-[#D4AF37]/30 hover:border-[#D4AF37]"
          }`}
        >
           {avatarUrl ? (
             <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
           ) : (
             <div className="w-full h-full bg-slate-800 hover:bg-slate-700 transition-colors"></div>
           )}
        </Link>
      </div>

      {/* Mobile Menu Button */}
      <div className="md:hidden flex items-center justify-end gap-5">
        <button className="text-[#D4AF37] hover:text-foreground transition-colors relative">
          <Bell size={22} />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-[#141923]"></span>
        </button>
        <button 
          className="text-[#D4AF37] hover:text-foreground transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="absolute top-full right-0 w-full bg-card/95 backdrop-blur-xl border-b border-border flex flex-col md:hidden py-4 px-6 gap-2 shadow-xl">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link 
                key={link.href}
                href={link.href} 
                onClick={() => setIsMobileMenuOpen(false)}
                className={`text-base font-semibold py-3 px-4 rounded-lg transition-all ${
                  isActive 
                    ? "text-[#D4AF37] bg-[#D4AF37]/10" 
                    : "text-slate-400 hover:text-foreground hover:bg-white/5"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
