"use client";

import { useState, useEffect, useRef } from "react";
import { User, Sun, Moon, Monitor, Camera, Shield, Settings, AlertTriangle, X, Check, Loader2 } from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import { useTheme } from "next-themes";
import { Cairo } from "next/font/google";
import { Button } from "@/components/ui/button";
import { updateProfileName, updateProfileAvatar } from "@/lib/supabase/db";
import { createClient } from "@/lib/supabase/client";

const cairo = Cairo({ subsets: ["arabic"], weight: ["400", "500", "600", "700"] });

export function ProfileClient({ initialUser, initialName, initialAvatar }: { initialUser: any, initialName: string, initialAvatar?: string | null }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Modals state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // User state
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialUser.email || "");
  const [avatarUrl, setAvatarUrl] = useState(initialAvatar || null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [editForm, setEditForm] = useState({ name: initialName, email: initialUser.email || "" });
  const [passwordForm, setPasswordForm] = useState({ new: "", confirm: "" });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!e.target.files || e.target.files.length === 0) return;
      
      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const validExts = ['jpg', 'jpeg', 'png', 'webp'];
      
      if (!fileExt || !validExts.includes(fileExt.toLowerCase())) {
        alert("يرجى اختيار صورة صالحة (jpg, png, webp)");
        return;
      }
      
      if (file.size > 2 * 1024 * 1024) {
        alert("حجم الصورة يجب أن لا يتجاوز 2 ميجابايت");
        return;
      }

      setIsUploadingAvatar(true);
      const supabase = createClient();
      const filePath = `${initialUser.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      if (data?.publicUrl) {
        setAvatarUrl(data.publicUrl);
        await updateProfileAvatar(data.publicUrl);
      }
    } catch (error) {
      console.error('Error uploading avatar:', error);
      alert('حدث خطأ أثناء رفع الصورة');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSaveInfo = async () => {
    setIsSaving(true);
    setSaveError(null);

    const result = await updateProfileName(editForm.name);

    if (result.success) {
      setName(editForm.name);
      setIsEditModalOpen(false);
    } else {
      setSaveError(result.error || "حدث خطأ أثناء حفظ المعلومات");
    }

    setIsSaving(false);
  };

  const handleSavePassword = async () => {
    setPasswordError("");
    setPasswordSuccess("");
    
    if (!passwordForm.new || !passwordForm.confirm) {
      setPasswordError("الرجاء تعبئة جميع الحقول.");
      return;
    }
    if (passwordForm.new.length < 6) {
      setPasswordError("يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.");
      return;
    }
    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordError("كلمة المرور الجديدة غير متطابقة.");
      return;
    }
    
    setIsPasswordSaving(true);
    const supabase = createClient();
    
    try {
      const { error } = await supabase.auth.updateUser({ password: passwordForm.new });
      if (error) throw error;
      
      setPasswordSuccess("تم تغيير كلمة المرور بنجاح.");
      setTimeout(() => {
        setIsPasswordModalOpen(false);
        setPasswordSuccess("");
        setPasswordForm({ new: "", confirm: "" });
      }, 2000);
    } catch (err: any) {
      setPasswordError(err.message || "حدث خطأ أثناء تغيير كلمة المرور.");
    } finally {
      setIsPasswordSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    setIsDeleteModalOpen(false);
    // Future: Call Supabase delete API
  };

  if (!mounted) return null;

  return (
    <div className={`flex flex-col gap-10 w-full ${cairo.className}`}>

      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold text-foreground tracking-tight">الملف الشخصي</h1>
        <p className="text-lg text-slate-400">إدارة حسابك وتفضيلات التطبيق الخاصة بك.</p>
      </div>

      <div className="flex flex-col gap-8">

        {/* معلومات المستخدم */}
        <section className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* Hidden file input placed OUTSIDE the clickable area to prevent bubbling */}
          <input 
            ref={avatarInputRef}
            type="file" 
            accept="image/png, image/jpeg, image/webp" 
            className="hidden" 
            onChange={handleAvatarUpload}
            disabled={isUploadingAvatar}
          />
          <div 
            className="relative group cursor-pointer" 
            onClick={(e) => {
              e.stopPropagation();
              avatarInputRef.current?.click();
            }}
          >
            <div className="h-28 w-28 rounded-full bg-[#1a212d] border border-border overflow-hidden flex items-center justify-center relative shadow-inner">
              {isUploadingAvatar ? (
                <Loader2 className="animate-spin text-[#D4AF37]" size={32} />
              ) : avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User size={48} className="text-slate-400" />
              )}
            </div>
            <div className="absolute bottom-0 left-0 bg-[#D4AF37] text-black h-10 w-10 rounded-full flex items-center justify-center border-4 border-[#0f131a] shadow-lg cursor-pointer hover:scale-110 transition-transform">
              <Camera size={18} />
            </div>
          </div>

          <div className="flex-1 text-center md:text-right w-full">
            <h2 className="text-2xl font-bold text-foreground mb-1">{name}</h2>
            <p className="text-slate-400 mb-6" dir="ltr">{email}</p>

            <div className="flex justify-center md:justify-start gap-4">
              <Button
                onClick={() => setIsEditModalOpen(true)}
                className="bg-[#D4AF37] hover:bg-[#B8860B] text-black px-6 rounded-xl font-bold transition-colors shadow-[0_0_15px_rgba(212,175,55,0.2)] hover:shadow-[0_0_20px_rgba(212,175,55,0.4)]"
              >
                تعديل المعلومات
              </Button>
            </div>
          </div>
        </section>

        {/* الأمان */}
        <section className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-3xl p-8 shadow-xl flex flex-col gap-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="text-[#D4AF37] bg-[#D4AF37]/10 p-2 rounded-lg"><Shield size={24} /></div>
            <h2 className="text-xl font-bold text-foreground">الأمان</h2>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#1a212d] border border-border/50 rounded-2xl p-6">
            <div>
              <h3 className="font-semibold text-foreground mb-1">كلمة المرور</h3>
              <p className="text-sm text-slate-400">حافظ على أمان حسابك بتحديث كلمة المرور بانتظام.</p>
            </div>
            <Button
              variant="outline"
              onClick={() => setIsPasswordModalOpen(true)}
              className="border-border hover:bg-white/5 hover:text-foreground px-6 rounded-xl font-semibold bg-card"
            >
              تغيير كلمة المرور
            </Button>
          </div>
        </section>

        {/* الإعدادات */}
        <section className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-3xl p-8 shadow-xl flex flex-col gap-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="text-[#D4AF37] bg-[#D4AF37]/10 p-2 rounded-lg"><Settings size={24} /></div>
            <h2 className="text-xl font-bold text-foreground">الإعدادات</h2>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="font-semibold text-foreground">المظهر</h3>
            <p className="text-sm text-slate-400">اختر مظهر التطبيق المفضل لك.</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
              <button
                onClick={() => setTheme("dark")}
                className={`flex flex-col items-center justify-center gap-3 border rounded-2xl p-6 transition-all ${theme === "dark"
                    ? "border-[#D4AF37] bg-[#D4AF37]/5 shadow-[0_0_15px_rgba(212,175,55,0.15)]"
                    : "border-border hover:border-white/30 hover:bg-white/5 bg-[#1a212d]"
                  }`}
              >
                <Moon size={28} className={theme === "dark" ? "text-[#D4AF37]" : "text-slate-400"} />
                <span className={`text-base font-medium ${theme === "dark" ? "text-[#D4AF37]" : "text-slate-300"}`}>داكن</span>
              </button>

              <button
                onClick={() => setTheme("light")}
                className={`flex flex-col items-center justify-center gap-3 border rounded-2xl p-6 transition-all ${theme === "light"
                    ? "border-[#D4AF37] bg-[#D4AF37]/5 shadow-[0_0_15px_rgba(212,175,55,0.15)]"
                    : "border-border hover:border-white/30 hover:bg-white/5 bg-[#1a212d]"
                  }`}
              >
                <Sun size={28} className={theme === "light" ? "text-[#D4AF37]" : "text-slate-400"} />
                <span className={`text-base font-medium ${theme === "light" ? "text-[#D4AF37]" : "text-slate-300"}`}>فاتح</span>
              </button>

              <button
                onClick={() => setTheme("system")}
                className={`flex flex-col items-center justify-center gap-3 border rounded-2xl p-6 transition-all ${theme === "system"
                    ? "border-[#D4AF37] bg-[#D4AF37]/5 shadow-[0_0_15px_rgba(212,175,55,0.15)]"
                    : "border-border hover:border-white/30 hover:bg-white/5 bg-[#1a212d]"
                  }`}
              >
                <Monitor size={28} className={theme === "system" ? "text-[#D4AF37]" : "text-slate-400"} />
                <span className={`text-base font-medium ${theme === "system" ? "text-[#D4AF37]" : "text-slate-300"}`}>تلقائي</span>
              </button>
            </div>
          </div>
        </section>

        {/* منطقة الخطر */}
        <section className="bg-card/60 backdrop-blur-sm border border-red-500/20 rounded-3xl p-8 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="text-red-400 bg-red-500/10 p-2 rounded-lg mt-1"><AlertTriangle size={24} /></div>
            <div>
              <h2 className="text-xl font-bold text-red-400 mb-1">منطقة الخطر</h2>
              <p className="text-sm text-slate-400 max-w-md">بمجرد حذف حسابك، لن تتمكن من استعادته. يرجى توخي الحذر.</p>
            </div>
          </div>
          <Button
            onClick={() => setIsDeleteModalOpen(true)}
            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-8 py-6 rounded-xl font-bold transition-colors w-full sm:w-auto whitespace-nowrap"
          >
            حذف الحساب
          </Button>
        </section>

        <div className="mt-4 flex justify-center mb-8">
          <LogoutButton />
        </div>

      </div>

      {/* Edit Info Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" dir="rtl">
          <div className="bg-background border border-border rounded-3xl p-8 w-full max-w-md shadow-2xl relative">
            <button onClick={() => setIsEditModalOpen(false)} className="absolute top-6 left-6 text-slate-400 hover:text-foreground transition-colors">
              <X size={24} />
            </button>
            <h2 className="text-2xl font-bold text-foreground mb-6">تعديل المعلومات</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">الاسم</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full bg-[#1a212d] border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-[#D4AF37]/50 focus:ring-1 focus:ring-[#D4AF37]/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full bg-[#1a212d] border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-[#D4AF37]/50 focus:ring-1 focus:ring-[#D4AF37]/50 transition-all text-left"
                  dir="ltr"
                />
              </div>
            </div>

            {saveError && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-medium">
                {saveError}
              </div>
            )}

            <div className="mt-8 flex gap-3">
              <Button onClick={handleSaveInfo} disabled={isSaving} className="flex-1 bg-[#D4AF37] hover:bg-[#B8860B] text-black font-bold rounded-xl py-6 text-lg disabled:opacity-50">
                {isSaving ? <><Loader2 className="animate-spin ml-2" size={20} /> جاري الحفظ...</> : "حفظ التغييرات"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" dir="rtl">
          <div className="bg-background border border-border rounded-3xl p-8 w-full max-w-md shadow-2xl relative">
            <button onClick={() => setIsPasswordModalOpen(false)} className="absolute top-6 left-6 text-slate-400 hover:text-foreground transition-colors">
              <X size={24} />
            </button>
            <h2 className="text-2xl font-bold text-foreground mb-6">تغيير كلمة المرور</h2>

            {passwordError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-medium">
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-sm font-medium flex items-center gap-2">
                <Check size={18} /> {passwordSuccess}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">كلمة المرور الجديدة</label>
                <input
                  type="password"
                  value={passwordForm.new}
                  onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })}
                  className="w-full bg-[#1a212d] border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-[#D4AF37]/50 transition-all text-left"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">تأكيد كلمة المرور</label>
                <input
                  type="password"
                  value={passwordForm.confirm}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                  className="w-full bg-[#1a212d] border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-[#D4AF37]/50 transition-all text-left"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <Button onClick={handleSavePassword} disabled={isPasswordSaving} className="flex-1 bg-[#D4AF37] hover:bg-[#B8860B] text-black font-bold rounded-xl py-6 text-lg disabled:opacity-50">
                {isPasswordSaving ? <><Loader2 className="animate-spin ml-2" size={20} /> جاري الحفظ...</> : "حفظ"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" dir="rtl">
          <div className="bg-background border border-red-500/20 rounded-3xl p-8 w-full max-w-md shadow-2xl relative">
            <button onClick={() => setIsDeleteModalOpen(false)} className="absolute top-6 left-6 text-slate-400 hover:text-foreground transition-colors">
              <X size={24} />
            </button>
            <div className="flex flex-col items-center text-center gap-4 pt-2">
              <div className="h-16 w-16 bg-red-500/10 rounded-full flex items-center justify-center border border-red-500/20 text-red-400">
                <AlertTriangle size={32} />
              </div>
              <h2 className="text-2xl font-bold text-foreground mt-2">هل أنت متأكد من حذف الحساب؟</h2>
              <p className="text-slate-400 leading-relaxed">لا يمكن التراجع عن هذه العملية وسيتم حذف جميع بياناتك نهائياً.</p>
            </div>

            <div className="mt-8 flex gap-3">
              <Button onClick={handleDeleteAccount} className="flex-1 bg-red-500 hover:bg-red-600 text-foreground font-bold rounded-xl py-6 shadow-lg shadow-red-500/20 text-lg">تأكيد الحذف</Button>
              <Button onClick={() => setIsDeleteModalOpen(false)} variant="outline" className="flex-1 border-border hover:bg-white/5 rounded-xl py-6 font-semibold bg-[#1a212d] text-lg">إلغاء</Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
