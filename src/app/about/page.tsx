"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { ShieldCheck, Award, Users, Target, CheckCircle2 } from "lucide-react";
import { settingsService } from "@/services/settingsService";
import { ConferenceSettings } from "@/types/settings";

export default function AboutPage() {
  const { isRtl } = useI18n();
  const [settings, setSettings] = useState<ConferenceSettings | null>(null);

  useEffect(() => {
    settingsService.getSettings().then(setSettings).catch(() => {});
  }, []);

  const confName = isRtl
    ? settings?.nameAr || "مؤتمر E4S الدولي 2027"
    : settings?.nameEn || "E4S International Conference 2027";

  const committee = [
    {
      roleEn: "General Conference Chair",
      roleAr: "الرئيس العام للمؤتمر",
      nameEn: "Prof. Dr. Harold Martin",
      nameAr: "أ.د. هارولد مارتن",
      affiliationEn: "Chancellor Emeritus, North Carolina A&T State University",
      affiliationAr: "جامعة ولاية كارولاينا الشمالية الزراعية والتقنية",
    },
    {
      roleEn: "Technical Program Chair",
      roleAr: "رئيس اللجنة العلمية والبرامج",
      nameEn: "Prof. Dr. Sami Al-Hasan",
      nameAr: "أ.د. سامي الحسن",
      affiliationEn: "College of Engineering, North Carolina A&T",
      affiliationAr: "كلية الهندسة، جامعة ولاية كارولاينا الشمالية A&T",
    },
    {
      roleEn: "Steering & Accreditation Director",
      roleAr: "مدير لجنة التحقق والاعتماد الأكاديمي",
      nameEn: "Dr. Zaid Al-Qadi",
      nameAr: "د. زيد القاضي",
      affiliationEn: "E4S Global Directorate",
      affiliationAr: "إدارة المؤتمرات والاعتماد الدولي",
    },
    {
      roleEn: "Publication & Proceedings Chair",
      roleAr: "مسؤولة النشر وسجلات الوقائع",
      nameEn: "Prof. Dr. Emily Thorne",
      nameAr: "أ.د. إميلي ثورن",
      affiliationEn: "Environmental Research Institute, NC",
      affiliationAr: "معهد البحوث البيئية، كارولاينا الشمالية",
    },
  ];

  return (
    <div className="py-12 sm:py-16 bg-background text-foreground transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
            <Target className="size-3.5" />
            <span>{isRtl ? "عن مؤتمر E4S ورسالته" : "CONFERENCE GENESIS & MISSION"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight">
            {confName}
          </h1>
          <p className="mt-2 text-xs font-bold uppercase tracking-tagline text-brand-lime">
            {isRtl ? "أفكار • ابتكار • أثر" : "IDEAS • INNOVATION • IMPACT"}
          </p>
        </div>

        {/* Vision & Mission Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
            <h2 className="text-xl font-bold font-display text-foreground mb-3 flex items-center gap-2">
              <span className="size-2 rounded-full bg-brand-lime" />
              <span>{isRtl ? "الرؤية والهدف التأسيسي" : "Our Vision & Purpose"}</span>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {isRtl
                ? "تأسس مؤتمر E4S الدولي (Energy, Engineering, and Environment for Sustainability) ليكون المنصة العلمية الأبرز لربط الأبحاث الأكاديمية متعددة التخصصات بالحلول الهندسية والتنموية المستدامة. نسعى إلى تسريع وتيرة الابتكار في مجالات الطاقة النظيفة، وتحول الطاقة، والهندسة المتقدمة، وحماية البيئة والتنوع الحيوي، وأطر الاقتصاد الدائري برعاية واستضافة جامعة ولاية كارولاينا الشمالية الزراعية والتقنية."
                : "The E4S International Conference (Energy, Engineering, and Environment for Sustainability) was conceived as a rigorous, peer-reviewed global forum uniting scientists, engineers, policymakers, and innovators. Hosted by North Carolina A&T State University, the conference accelerates the transition toward carbon-neutral energy grids, resilient industrial engineering, and climate preservation."}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
            <h2 className="text-xl font-bold font-display text-foreground mb-3 flex items-center gap-2">
              <span className="size-2 rounded-full bg-brand-emerald" />
              <span>{isRtl ? "النزاهة والتحقق الأكاديمي الصارم" : "Commitment to Academic Integrity"}</span>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {isRtl
                ? "يلتزم المؤتمر بأعلى معايير النزاهة العلمية؛ حيث يطبق نظام التحكيم المزدوج الأعمى (Double-Blind Peer Review) الموثق بالكامل، ولا تُقبل الأوراق إلا من باحثين خضعت وثائق هوياتهم لاعتماد إداري مسبق لضمان جودة الأبحاث المنشورة في وقائع المؤتمر الرسمية."
                : "We enforce an uncompromising peer-review standard. Every submission undergoes double-blind evaluation by international domain reviewers. Mandatory delegate authentication ensures high scholarly rigor and verified indexing in official proceedings."}
            </p>
          </div>
        </div>

        {/* Organizing & Steering Committee */}
        <div>
          <h2 className="text-2xl font-bold font-display text-foreground mb-6 flex items-center gap-2">
            <Users className="size-5 text-brand-lime" />
            <span>{isRtl ? "اللجنة التوجيهية وهيئة المؤتمر" : "Steering Committee & Conference Chairs"}</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {committee.map((mem, idx) => (
              <div key={idx} className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-muted text-brand-lime border border-border block w-fit mb-3">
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
