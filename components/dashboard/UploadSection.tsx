import { UploadCloud, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import React from "react";

interface UploadSectionProps {
  text: string;
  setText: (text: string) => void;
  file: File | null;
  setFile: (file: File | null) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

export const UploadSection = React.memo(function UploadSection({
  text,
  setText,
  file,
  setFile,
  fileInputRef,
}: UploadSectionProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* File Upload Area */}
      <div className="flex flex-col gap-4">
        <h3 className="text-xl font-bold text-foreground px-1">رفع ملف</h3>
        <div 
          className="bg-card/60 backdrop-blur-sm border-2 border-dashed border-border hover:border-[#D4AF37]/50 transition-all duration-300 rounded-3xl p-10 flex flex-col items-center justify-center text-center gap-6 relative cursor-pointer group h-[300px]" 
          onClick={() => !file && fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            accept=".txt,.pdf,.docx" 
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="hidden"
          />
          
          <div className="h-20 w-20 rounded-full bg-slate-800/80 group-hover:bg-[#D4AF37]/10 flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(212,175,55,0.2)]">
            <UploadCloud className="text-slate-400 group-hover:text-[#D4AF37] transition-colors duration-500" size={32} />
          </div>
          
          <div className="space-y-2">
            <p className="text-base text-slate-300 font-medium">اسحب الملف هنا أو اضغط للاختيار</p>
            <p className="text-sm text-slate-500">(PDF, Word, TXT)</p>
          </div>

          {file ? (
            <div className="mt-2 flex items-center gap-3 bg-[#D4AF37]/10 text-[#D4AF37] px-5 py-2.5 rounded-full text-sm font-bold border border-[#D4AF37]/30 shadow-lg" onClick={(e) => e.stopPropagation()}>
              <FileText size={18} />
              <span className="max-w-[150px] truncate">{file.name}</span>
              <button onClick={() => setFile(null)} className="hover:text-foreground transition-colors ml-2"><X size={18}/></button>
            </div>
          ) : (
            <Button 
              variant="outline" 
              className="mt-2 rounded-full border-border hover:bg-white/5 hover:text-foreground px-8 text-slate-300"
              onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
            >
              اختيار ملف
            </Button>
          )}
        </div>
      </div>

      {/* Text Input Area */}
      <div className="flex flex-col gap-4">
        <h3 className="text-xl font-bold text-foreground px-1">إدخال نص يدوي</h3>
        <div className="relative group h-[300px]">
          <Textarea
            placeholder="ألصق نص المسرحية هنا للبدء..."
            className="h-full resize-none bg-card/60 backdrop-blur-sm border-border focus:border-[#D4AF37]/50 rounded-3xl p-6 text-foreground placeholder:text-slate-600 shadow-inner scrollbar-thin scrollbar-thumb-white/10 text-base leading-relaxed transition-colors duration-300"
            value={text}
            onChange={(e) => setText(e.target.value)}
            dir="rtl"
          />
          {text && (
             <button 
              onClick={() => setText("")} 
              className="absolute top-4 left-4 p-2 text-slate-500 hover:text-foreground bg-background rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"
            >
               <X size={16} />
             </button>
          )}
        </div>
      </div>
    </div>
  );
});
