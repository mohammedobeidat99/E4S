"use client";

import React from "react";
import { useI18n } from "@/context/I18nContext";
import { ShieldCheck, Award, Users, Target, CheckCircle2 } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export default function AboutPage() {
  const { isRtl } = useI18n();

  const committee = [
    {
      roleEn: "General Conference Chair",
      roleAr: "الرئيس العام للمؤتمر",
      nameEn: "Prof. Dr. Tariq Al-Husseini",
      nameAr: "أ.د. طارق الحسيني",
      affiliationEn: "Royal Scientific Institute, Amman / KAFD",
      affiliationAr: "المعهد العلمي الملكي، عمّان / كافد",
    },
    {
      roleEn: "Technical Program Chair",
      roleAr: "رئيس اللجنة العلمية والبرامج",
      nameEn: "Dr. Elena Rostova",
      nameAr: "د. إيلينا روستوفا",
      affiliationEn: "European Institute for Advanced Robotics, Zurich",
      affiliationAr: "المعهد الأوروبي للروبوتات المتقدمة، زيورخ",
    },
    {
      roleEn: "Identity Verification & Credentials Director",
      roleAr: "مدير لجنة التحقق والاعتماد الأكاديمي",
      nameEn: "Dr. Zaid Al-Qadi",
      nameAr: "د. زيد القاضي",
      affiliationEn: "National Cybersecurity Directorate",
      affiliationAr: "مديرية الأمن السيبراني الوطنية",
    },
    {
      roleEn: "Publication & Proceedings Chair",
      roleAr: "مسؤولة النشر وسجلات الوقائع",
      nameEn: "Dr. Reem Al-Khatib",
      nameAr: "د. ريم الخطيب",
      affiliationEn: "Levant Technology University",
      affiliationAr: "جامعة المشرق التكنولوجية",
    },
  ];

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
            <Target className="w-3.5 h-3.5" />
            <span>{isRtl ? "عن مؤتمر إكسميرج" : "CONFERENCE GENESIS & VISION"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "مؤتمر إكسميرج — الدورة الأولى 2027" : "About Xmerg Conference — 1st Edition"}
          </h1>
          <p className="mt-2 text-xs font-bold uppercase tracking-tagline text-brand-lime">
            INNOVATIONS START HERE
          </p>
        </div>

        {/* Vision & Mission Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="rounded-2xl border border-border bg-ink-surface p-8">
            <h2 className="text-xl font-bold font-display text-foreground mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brand-lime" />
              <span>{isRtl ? "الرؤية والهدف التأسيسي" : "Our Vision & Purpose"}</span>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {isRtl
                ? "تأسس مؤتمر إكسميرج (Xmerg) ليشكل المنصة العلمية الإقليمية والدولية الأكثر موثوقية لربط الأبحاث الأكاديمية بالحلول التكنولوجية السيادية. نسعى إلى تسريع وتيرة الابتكار في مجالات الذكاء الاصطناعي الذاتي، والبنى التحتية الموزعة، والتشفير ما بعد الكم، والحوسبة منخفضة الكربون."
                : "Xmerg Conference was conceived as a rigorous, peer-reviewed international forum linking foundational breakthroughs with sovereign technology deployment. The 1st Edition convenes leading thinkers to chart tangible roadmaps across AI swarms, 6G resilience, zero-trust cryptographic defense, and energy-neutral datacenters."}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-ink-surface p-8">
            <h2 className="text-xl font-bold font-display text-foreground mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brand-emerald" />
              <span>{isRtl ? "النزاهة والتحقق الأكاديمي الصارم" : "Commitment to Academic Integrity"}</span>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {isRtl
                ? "يلتزم مؤتمر إكسميرج بأعلى معايير النزاهة العلمية؛ حيث يطبق المؤتمر نظام التحكيم المزدوج الأعمى (Double-Blind Peer Review) الموثق بالكامل، ولا تُقبل الأوراق إلا من باحثين خضعت وثائق هوياتهم الوطنية لاعتماد إداري مسبق لتجنب الحسابات الوهمية والنشر التجاري."
                : "We enforce an uncompromising peer-review standard. Every submission undergoes anonymous evaluation by verified experts. Mandatory National ID or Passport authentication ensures full transparency, eliminating predatory submissions and ensuring accredited certification."}
            </p>
          </div>
        </div>

        {/* Organizing & Steering Committee */}
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground mb-6 flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-lime" />
            <span>{isRtl ? "اللجنة التوجيهية وهيئة المؤتمر" : "Steering Committee & Conference Chairs"}</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {committee.map((mem, idx) => (
              <div key={idx} className="rounded-xl border border-border bg-ink-surface p-6">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/5 text-brand-lime border border-border block w-fit mb-3">
                  {isRtl ? mem.roleAr : mem.roleEn}
                </span>
                <h3 className="text-base font-bold text-foreground">
                  {isRtl ? mem.nameAr : mem.nameEn}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {isRtl ? mem.affiliationAr : mem.affiliationEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
