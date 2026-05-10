"use client";

import React from "react";
import { Check, Gem, Zap, Sparkles, Star, ShieldCheck, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Cairo } from "next/font/google";

const cairo = Cairo({ subsets: ["arabic"], weight: ["400", "500", "700", "900"] });

export function PricingClient() {
  const plans = [
    {
      name: "الخطة المجانية",
      price: "٠",
      period: "للأبد",
      description: "مثالية للمبدعين الجدد لاستكشاف عالم المسرح الرقمي",
      features: [
        "عدد محدود من المشاهد يومياً",
        "إعادة شحن تلقائي للمحاولات",
        "جودة معالجة قياسية",
        "دعم فني عبر البريد",
        "الوصول للميزات الأساسية"
      ],
      buttonText: "خطتك الحالية",
      featured: false,
      icon: Zap
    },
    {
      name: "الخطة الاحترافية",
      price: "٩.٩٩",
      period: "شهرياً",
      description: "للمحترفين الذين يبحثون عن إمكانيات غير محدودة",
      features: [
        "مشاهد ومسرحيات غير محدودة",
        "أولوية قصوى في معالجة الذكاء الاصطناعي",
        "جودة سينمائية فائقة للمشاهد",
        "إمكانية تصدير المشاهد مستقبلاً",
        "دعم فني ذو أولوية",
        "الوصول المبكر للميزات الجديدة"
      ],
      buttonText: "قريباً",
      featured: true,
      icon: Gem
    }
  ];

  return (
    <div className={`flex flex-col gap-20 pb-20 max-w-7xl mx-auto w-full px-6 ${cairo.className}`} dir="rtl">
      
      {/* Hero Section */}
      <div className="flex flex-col items-center text-center gap-6 mt-10 relative">
        <div className="absolute -top-20 w-full h-64 bg-primary/5 blur-[120px] rounded-full -z-10"></div>
        
        <Link href="/dashboard" className="group flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors font-bold mb-4">
          <ArrowLeft size={20} className="transition-transform group-hover:translate-x-2" />
          العودة للوحة التحكم
        </Link>
        
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-5 py-2 rounded-full text-sm font-black border border-primary/20 shadow-sm mb-2">
          <Sparkles size={16} />
          اختر باقتك الإبداعية
        </div>
        
        <h1 className="text-5xl md:text-7xl font-black text-foreground tracking-tight leading-[1.2]">
          أطلق العنان <span className="text-primary drop-shadow-[0_0_15px_rgba(212,175,55,0.3)]">لإبداعك</span> المسرحي
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl leading-relaxed font-medium">
          خطط بسيطة وشفافة لتناسب احتياجاتك الإخراجية، سواء كنت هاوياً أو محترفاً في عالم المسرح.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-5xl mx-auto w-full px-4">
        {plans.map((plan, i) => (
          <div 
            key={i}
            className={`glass-morphism rounded-[3.5rem] p-10 md:p-14 flex flex-col gap-10 transition-all duration-500 relative group border-2 ${
              plan.featured 
                ? "border-primary shadow-[0_30px_80px_rgba(212,175,55,0.15)] scale-105" 
                : "border-border/40 hover:border-border/80 shadow-2xl"
            }`}
          >
            {plan.featured && (
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-8 py-2 rounded-full font-black text-sm uppercase tracking-widest shadow-xl border-4 border-background">
                الأكثر اختياراً
              </div>
            )}

            <div className="flex flex-col gap-6">
              <div className={`h-20 w-20 rounded-[2rem] flex items-center justify-center border shadow-inner transition-transform duration-500 group-hover:rotate-6 ${
                plan.featured ? "bg-primary/20 border-primary/30 text-primary" : "bg-secondary border-border text-muted-foreground"
              }`}>
                <plan.icon size={40} />
              </div>
              
              <div>
                <h2 className="text-3xl font-black text-foreground mb-2">{plan.name}</h2>
                <p className="text-muted-foreground font-medium leading-relaxed">{plan.description}</p>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-6xl font-black text-foreground" dir="ltr">{plan.price}</span>
                <span className="text-2xl font-bold text-muted-foreground">$/{plan.period}</span>
              </div>
            </div>

            <div className="space-y-6 flex-1">
              <p className="text-foreground font-bold flex items-center gap-2">
                <Star size={18} className="text-primary fill-primary" />
                الميزات المشمولة:
              </p>
              <ul className="space-y-4">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-start gap-4 group/item">
                    <div className={`mt-1 p-0.5 rounded-full ${plan.featured ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"}`}>
                      <Check size={16} />
                    </div>
                    <span className="text-[17px] text-muted-foreground font-medium group-hover/item:text-foreground transition-colors">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button 
              disabled={plan.featured || plan.buttonText === "خطتك الحالية"}
              className={`w-full h-18 text-xl font-black rounded-3xl transition-all duration-300 ${
                plan.featured 
                  ? "bg-primary/20 text-primary border-2 border-primary/40 cursor-not-allowed" 
                  : plan.buttonText === "خطتك الحالية"
                    ? "bg-secondary text-muted-foreground border-border cursor-not-allowed"
                    : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:translate-y-[-2px] active:scale-[0.98]"
              }`}
            >
              {plan.buttonText}
              {plan.featured && <span className="text-xs mr-2 opacity-60 font-medium">(سيتم توفير الدفع لاحقاً)</span>}
            </Button>
          </div>
        ))}
      </div>

      {/* Trust Section */}
      <div className="flex flex-col items-center gap-10 mt-10">
        <h3 className="text-2xl font-bold text-foreground">لماذا تختار "المسرح AI"؟</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
          {[
            { title: "أمان البيانات", desc: "جميع نصوصك وإبداعاتك مشفرة ومحفوظة بأمان تام.", icon: ShieldCheck },
            { title: "سرعة مذهلة", desc: "معالجة فورية باستخدام أحدث تقنيات الذكاء الاصطناعي.", icon: Zap },
            { title: "جودة سينمائية", desc: "إخراج فني يحاكي أرقى المسارح العالمية.", icon: Sparkles }
          ].map((item, i) => (
            <div key={i} className="glass-morphism rounded-[2.5rem] p-8 text-center flex flex-col items-center gap-4 hover:bg-secondary/40 transition-all border-border/30">
              <div className="text-primary bg-primary/10 p-4 rounded-2xl mb-2">
                <item.icon size={32} />
              </div>
              <h4 className="text-xl font-black text-foreground">{item.title}</h4>
              <p className="text-muted-foreground font-medium">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
