import Link from "next/link";
import { Bell, Settings } from "lucide-react";
import Image from "next/image";

export function Navbar() {
  return (
    <header className="fixed top-0 w-full z-[100] border-b border-white/10 bg-[#141923]/60 backdrop-blur-xl flex justify-between items-center px-8 py-4 shadow-2xl shadow-black/50 transition-all">
      <div className="flex items-center gap-12">
        <Link href={"/"} className="text-2xl font-bold tracking-widest text-[#D4AF37] uppercase font-['Inter'] antialiased">
          Al-Masrah AI
        </Link>
        
        <nav className="hidden md:flex items-center gap-8">
          <Link href="/dashboard" className="text-[#D4AF37] border-b-2 border-[#D4AF37] pb-1 font-['Inter'] antialiased text-sm font-semibold hover:text-white hover:bg-white/5 transition-all duration-300">
            Theatre
          </Link>
          <Link href="#" className="text-slate-400 font-medium font-['Inter'] antialiased text-sm hover:text-white hover:bg-white/5 transition-all duration-300">
            Library
          </Link>
          <Link href="#" className="text-slate-400 font-medium font-['Inter'] antialiased text-sm hover:text-white hover:bg-white/5 transition-all duration-300">
            Scripts
          </Link>
        </nav>
      </div>

      <div className="flex items-center gap-6">
        <button className="text-[#D4AF37] hover:text-white transition-colors">
          <Bell size={24} />
        </button>
        <button className="text-[#D4AF37] hover:text-white transition-colors">
          <Settings size={24} />
        </button>
        
        <Link href="/profile" className="w-10 h-10 rounded-full border border-[#D4AF37]/30 overflow-hidden bg-slate-800 flex items-center justify-center hover:border-[#D4AF37] transition-all">
           {/* Fallback avatar matching stitch style */}
           <div className="w-full h-full bg-slate-700"></div>
        </Link>
      </div>
    </header>
  );
}
