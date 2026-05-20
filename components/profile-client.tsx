"use client";

import { useState, useEffect, useRef } from "react";
import { User, Sun, Moon, Monitor, Camera, Shield, Settings, AlertTriangle, X, Check, Loader2 } from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import { useTheme } from "next-themes";
import { Cairo } from "next/font/google";
import { Button } from "@/components/ui/button";
import { updateProfileName, updateProfileAvatar } from "@/lib/supabase/db";
import { createClient } from "@/lib/supabase/client";
import { getAvatarDisplayUrl } from "@/lib/avatar-utils";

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
  const [email] = useState(initialUser.email || "");
  const [avatarUrl, setAvatarUrl] = useState(getAvatarDisplayUrl(initialAvatar || null) || null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [editForm, setEditForm] = useState({ name: initialName, email: initialUser.email || "" });
  const [passwordForm, setPasswordForm] = useState({ new: "", confirm: "" });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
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
      const filePath = `${initialUser.id}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { 
          upsert: true,
          cacheControl: '0'
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      if (data?.publicUrl) {
        // Cache bust the URL to ensure the browser fetches the new image even if the path is identical
        const displayUrl = `${data.publicUrl}?t=${Date.now()}`;
        setAvatarUrl(displayUrl);
        await updateProfileAvatar(filePath);
        
        // Notify other components (like Navbar) to refresh the profile
        window.dispatchEvent(new Event("profile-updated"));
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
      // Notify other components to refresh
      window.dispatchEvent(new Event("profile-updated"));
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

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch("/api/delete-account", {
        method: "POST",
      });
      
      const data = await res.json();
      
      if (res.ok) {
        window.location.href = "/";
      } else {
        alert(data.error || "فشل حذف الحساب.");
      }
    } catch (err) {
      console.error("Delete account error:", err);
      alert("حدث خطأ غير متوقع أثناء محاولة حذف الحساب.");
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className={`flex flex-col gap-14 w-full max-w-5xl mx-auto pb-20 ${cairo.className}`}>

      {/* Header */}
      <div className="flex flex-col gap-3 relative">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/5 blur-[80px] rounded-full pointer-events-none"></div>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight">إعدادات الحساب</h1>
        <p className="text-lg text-muted-foreground font-medium">إدارة ملفك الشخصي، الأمان، وتفضيلات المظهر</p>
      </div>

      <div className="flex flex-col gap-10">

        {/* معلومات المستخدم */}
        <section className="glass-morphism rounded-[2.5rem] p-10 shadow-2xl flex flex-col md:flex-row items-center md:items-start gap-10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] rounded-full pointer-events-none group-hover:bg-primary/10 transition-colors duration-700"></div>
          
          <input 
            ref={avatarInputRef}
            type="file" 
            accept="image/png, image/jpeg, image/webp" 
            className="hidden" 
            onChange={handleAvatarUpload}
            disabled={isUploadingAvatar}
          />
          <div 
            className="relative group cursor-pointer shrink-0" 
            onClick={(e) => {
              e.stopPropagation();
              avatarInputRef.current?.click();
            }}
          >
            <div className="h-32 w-32 rounded-3xl bg-secondary border-2 border-border overflow-hidden flex items-center justify-center relative shadow-2xl transition-transform duration-500 group-hover:scale-105 group-hover:rotate-2">
              {isUploadingAvatar ? (
                <Loader2 className="animate-spin text-primary" size={32} />
              ) : avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User size={56} className="text-muted-foreground/40" />
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="text-white" size={24} />
              </div>
            </div>
            <div className="absolute -bottom-2 -left-2 bg-primary text-primary-foreground h-11 w-11 rounded-2xl flex items-center justify-center border-4 border-background shadow-xl cursor-pointer hover:scale-110 transition-transform">
              <Camera size={20} />
            </div>
          </div>

          <div className="flex-1 text-center md:text-right w-full space-y-4 pt-2">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-1">{name}</h2>
              <p className="text-lg text-muted-foreground font-medium" dir="ltr">{email}</p>
            </div>

            <div className="flex justify-center md:justify-start gap-4 pt-2">
              <Button
                onClick={() => setIsEditModalOpen(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-10 h-12 rounded-2xl font-bold transition-all shadow-[0_10px_30px_rgba(212,175,55,0.2)] hover:translate-y-[-2px]"
              >
                تعديل المعلومات
              </Button>
            </div>
          </div>
        </section>

        {/* الأمان */}
        <section className="glass-morphism rounded-[2.5rem] p-10 shadow-2xl flex flex-col gap-8">
          <div className="flex items-center gap-4">
            <div className="text-primary bg-primary/10 p-3 rounded-2xl border border-primary/20 shadow-inner"><Shield size={26} /></div>
            <h2 className="text-2xl font-bold text-foreground">الأمان والخصوصية</h2>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-secondary/50 border border-border/40 rounded-[2rem] p-8 hover:bg-secondary/70 transition-colors">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-foreground">كلمة المرور</h3>
              <p className="text-[15px] text-muted-foreground font-medium">حافظ على أمان حسابك بتحديث كلمة المرور بانتظام.</p>
            </div>
            <Button
              variant="outline"
              onClick={() => setIsPasswordModalOpen(true)}
              className="border-border/60 hover:bg-primary hover:text-primary-foreground hover:border-primary px-8 h-12 rounded-2xl font-bold transition-all bg-background/50 shadow-sm"
            >
              تغيير كلمة المرور
            </Button>
          </div>
        </section>

        {/* الإعدادات */}
        <section className="glass-morphism rounded-[2.5rem] p-10 shadow-2xl flex flex-col gap-8">
          <div className="flex items-center gap-4">
            <div className="text-primary bg-primary/10 p-3 rounded-2xl border border-primary/20 shadow-inner"><Settings size={26} /></div>
            <h2 className="text-2xl font-bold text-foreground">التخصيص</h2>
          </div>

          <div className="flex flex-col gap-6">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-foreground">المظهر العام</h3>
              <p className="text-[15px] text-muted-foreground font-medium">اختر نمط الألوان الذي يريح عينيك أثناء الإبداع.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-2">
              {[
                { id: "dark", label: "داكن", icon: Moon },
                { id: "light", label: "فاتح", icon: Sun },
                { id: "system", label: "تلقائي", icon: Monitor }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTheme(item.id)}
                  className={`flex flex-col items-center justify-center gap-4 border-2 rounded-[2rem] p-8 transition-all duration-300 group ${theme === item.id
                      ? "border-primary bg-primary/5 shadow-[0_10px_30px_rgba(212,175,55,0.1)]"
                      : "border-border/60 hover:border-primary/30 hover:bg-secondary bg-secondary/30"
                    }`}
                >
                  <item.icon size={32} className={`transition-transform duration-500 group-hover:scale-110 ${theme === item.id ? "text-primary" : "text-muted-foreground/60"}`} />
                  <span className={`text-lg font-bold ${theme === item.id ? "text-primary" : "text-muted-foreground"}`}>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* منطقة الخطر */}
        <section className="glass-morphism rounded-[2.5rem] p-10 shadow-2xl border-destructive/20 flex flex-col sm:flex-row items-center justify-between gap-8 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-64 h-64 bg-destructive/5 blur-[100px] rounded-full pointer-events-none group-hover:bg-destructive/10 transition-colors duration-700"></div>
          <div className="flex items-start gap-5 relative z-10">
            <div className="text-destructive bg-destructive/10 p-3 rounded-2xl border border-destructive/20 shadow-inner mt-1"><AlertTriangle size={28} /></div>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-destructive">منطقة الخطر</h2>
              <p className="text-[15px] text-muted-foreground font-medium max-w-md leading-relaxed">حذف الحساب سيؤدي إلى مسح جميع أعمالك وبياناتك نهائياً ولا يمكن التراجع عن هذا القرار.</p>
            </div>
          </div>
          <Button
            onClick={() => setIsDeleteModalOpen(true)}
            variant="destructive"
            className="bg-destructive/10 hover:bg-destructive text-destructive hover:text-destructive-foreground border border-destructive/30 px-10 h-14 rounded-2xl font-black transition-all w-full sm:w-auto shadow-sm"
          >
            حذف الحساب نهائياً
          </Button>
        </section>

        <div className="mt-8 flex justify-center pt-6">
          <LogoutButton />
        </div>

      </div>

      {/* Edit Info Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-background/80 backdrop-blur-md animate-in fade-in duration-300" dir="rtl">
          <div className="glass-morphism border-border rounded-[2.5rem] p-10 w-full max-w-md shadow-2xl relative animate-in zoom-in-95 slide-in-from-bottom-4 duration-500">
            <button onClick={() => setIsEditModalOpen(false)} className="absolute top-8 left-8 text-muted-foreground hover:text-foreground transition-all hover:rotate-90 duration-300">
              <X size={28} />
            </button>
            <h2 className="text-3xl font-bold text-foreground mb-8">تعديل المعلومات</h2>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[15px] font-bold text-foreground mr-1">الاسم الكامل</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full bg-secondary/50 border border-border/60 rounded-2xl px-5 py-4 text-foreground font-medium focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all text-lg"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[15px] font-bold text-foreground mr-1">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={editForm.email}
                  disabled
                  className="w-full bg-secondary/30 border border-border/40 rounded-2xl px-5 py-4 text-muted-foreground font-medium opacity-70 cursor-not-allowed text-lg text-left"
                  dir="ltr"
                />
                <p className="text-[11px] text-muted-foreground mr-1">لا يمكن تغيير البريد الإلكتروني المرتبط بالحساب.</p>
              </div>
            </div>

            {saveError && (
              <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-2xl text-destructive text-sm font-bold animate-in shake-1">
                {saveError}
              </div>
            )}

            <div className="mt-10">
              <Button onClick={handleSaveInfo} disabled={isSaving} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black rounded-2xl h-16 text-xl shadow-[0_10px_30px_rgba(212,175,55,0.3)] transition-all disabled:opacity-50">
                {isSaving ? <Loader2 className="animate-spin" size={24} /> : "حفظ التغييرات"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-background/80 backdrop-blur-md animate-in fade-in duration-300" dir="rtl">
          <div className="glass-morphism border-border rounded-[2.5rem] p-10 w-full max-w-md shadow-2xl relative animate-in zoom-in-95 slide-in-from-bottom-4 duration-500">
            <button onClick={() => setIsPasswordModalOpen(false)} className="absolute top-8 left-8 text-muted-foreground hover:text-foreground transition-all hover:rotate-90 duration-300">
              <X size={28} />
            </button>
            <h2 className="text-3xl font-bold text-foreground mb-8">تغيير كلمة المرور</h2>

            {passwordError && (
              <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-2xl text-destructive text-sm font-bold animate-in shake-1">
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-2xl text-green-500 text-sm font-bold flex items-center gap-3">
                <Check size={20} className="shrink-0" /> {passwordSuccess}
              </div>
            )}

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[15px] font-bold text-foreground mr-1">كلمة المرور الجديدة</label>
                <input
                  type="password"
                  value={passwordForm.new}
                  onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })}
                  className="w-full bg-secondary/50 border border-border/60 rounded-2xl px-5 py-4 text-foreground focus:outline-none focus:border-primary/50 transition-all text-lg text-left"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[15px] font-bold text-foreground mr-1">تأكيد كلمة المرور</label>
                <input
                  type="password"
                  value={passwordForm.confirm}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                  className="w-full bg-secondary/50 border border-border/60 rounded-2xl px-5 py-4 text-foreground focus:outline-none focus:border-primary/50 transition-all text-lg text-left"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="mt-10">
              <Button onClick={handleSavePassword} disabled={isPasswordSaving} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black rounded-2xl h-16 text-xl shadow-[0_10px_30px_rgba(212,175,55,0.3)] transition-all disabled:opacity-50">
                {isPasswordSaving ? <Loader2 className="animate-spin" size={24} /> : "تحديث كلمة المرور"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-background/80 backdrop-blur-md animate-in fade-in duration-300" dir="rtl">
          <div className="glass-morphism border-destructive/20 rounded-[3rem] p-12 w-full max-w-lg shadow-[0_20px_60px_rgba(239,68,68,0.2)] relative animate-in zoom-in-95 duration-500">
            <button onClick={() => setIsDeleteModalOpen(false)} className="absolute top-10 left-10 text-muted-foreground hover:text-foreground transition-all">
              <X size={28} />
            </button>
            <div className="flex flex-col items-center text-center gap-6 pt-4">
              <div className="h-24 w-24 bg-destructive/10 rounded-full flex items-center justify-center border-2 border-destructive/20 text-destructive shadow-inner">
                <AlertTriangle size={48} className="animate-pulse" />
              </div>
              <div className="space-y-3">
                <h2 className="text-3xl font-black text-foreground uppercase tracking-tight">هل أنت متأكد تماماً؟</h2>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-sm">سيؤدي هذا الإجراء إلى حذف جميع مشاريعك ومسرحياتك نهائياً من سيرفراتنا. لا يمكن التراجع عن هذا القرار.</p>
              </div>
            </div>

            <div className="mt-12 flex flex-col sm:flex-row gap-4">
              <Button 
                onClick={handleDeleteAccount} 
                disabled={isDeleting}
                variant="destructive"
                className="flex-[2] h-16 text-xl font-black rounded-2xl shadow-lg shadow-destructive/30 hover:shadow-destructive/50 transition-all duration-300 disabled:opacity-50"
              >
                {isDeleting ? <Loader2 className="animate-spin" size={24} /> : "نعم، احذف حسابي"}
              </Button>
              <Button onClick={() => setIsDeleteModalOpen(false)} disabled={isDeleting} variant="outline" className="flex-1 border-border bg-secondary/50 h-16 text-xl font-bold rounded-2xl hover:bg-background transition-all">إلغاء</Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
