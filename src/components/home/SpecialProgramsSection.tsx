"use client";

import React from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { ArrowRight, ArrowLeft, Rocket, GraduationCap, BookOpen, CheckCircle2 } from "lucide-react";

export function SpecialProgramsSection() {
  const { isRtl } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const programs = [
    {
      id: "international-research",
      icon: BookOpen,
      code: "PROGRAM 01",
      titleEn: "International Research Program",
      titleAr: "برنامج البحوث العلمية الدولية",
      taglineEn: "Peer-reviewed papers & global conference proceedings",
      taglineAr: "أبحاث محكمة علمياً ووقائع مؤتمر مفهرسة دولياً",
      descriptionEn:
        "Rigorous double-blind peer review covering oral presentations, poster sessions, and indexed publication for cutting-edge energy and environmental research.",
      descriptionAr:
        "تحكيم علمي أعمى مزدوج يشمل عروضاً شفهية، وجلسات ملصقات بحثية، ونشراً مفهرساً في وقائع المؤتمر لأحدث أبحاث الطاقة والبيئة.",
      highlightsEn: [
        "Peer-reviewed technical tracks",
        "Oral presentations & poster sessions",
        "Official conference proceedings indexation",
        "Best Paper & Best Presentation awards",
      ],
      highlightsAr: [
        "مسارات بحثية متخصصة ومحكمة بدقة",
        "جلسات عروض شفهية وملصقات بحثية تفاعلية",
        "نشر معتمد في وقائع المؤتمر الرسمية",
        "جوائز لأفضل ورقة بحثية وأفضل عرض تقديمي",
      ],
      ctaTextEn: "Submit Research Paper",
      ctaTextAr: "تقديم ورقة بحثية",
      ctaUrl: "/call-for-papers",
      accent: "lime",
    },
    {
      id: "startup-challenge",
      icon: Rocket,
      code: "PROGRAM 02",
      titleEn: "Startup Innovation Challenge",
      titleAr: "تحدي الابتكار للشركات الناشئة",
      taglineEn: "Empowering clean-tech and sustainability ventures",
      taglineAr: "تمكين المشاريع الريادية في تقنيات الاستدامة النظيفة",
      descriptionEn:
        "A premier competitive platform spotlighting breakthrough commercial solutions, hardware prototypes, and sustainability ventures before global investors.",
      descriptionAr:
        "منصة تنافسية عالمية تسلط الضوء على الحلول التجارية الرائدة، والنماذج الأولية، والمشاريع الناشئة أمام المستثمرين وصناديق رأس المال الجريء.",
      highlightsEn: [
        "Live pitch showcase before investors",
        "Dedicated startup booth in exhibition hall",
        "Venture mentorship & B2B networking",
        "Non-dilutive innovation grants",
      ],
      highlightsAr: [
        "عرض حي للمشاريع أمام لجان استثمارية دولية",
        "جناح مخصص للشركات الناشئة في المعرض",
        "جلسات إرشاد وتوجيه مع رواد الصناعة",
        "منح تمويلية وجوائز ابتكار غير مشروطة",
      ],
      ctaTextEn: "Register Startup",
      ctaTextAr: "تسجيل شركة ناشئة",
      ctaUrl: "/register?role=startup_participant",
      accent: "emerald",
    },
    {
      id: "student-challenge",
      icon: GraduationCap,
      code: "PROGRAM 03",
      titleEn: "Student Innovation Challenge",
      titleAr: "تحدي الابتكار والتميز الطلابي",
      taglineEn: "Nurturing the next generation of climate leaders",
      taglineAr: "رعاية الجيل القادم من قادة التكنولوجيا والاستدامة",
      descriptionEn:
        "Recognizing student research excellence, university capstone inventions, and community-driven climate resilience projects with international mentorship.",
      descriptionAr:
        "تكريم التميز البحثي للطلبة، ومشاريع التخرج الجامعية التطبيقية، ومبادرات الاستدامة المبتكرة مع توفير فرص إرشاد أكاديمي دولي.",
      highlightsEn: [
        "Subsidized student registration rates",
        "Student prototype demo showcase",
        "Direct mentorship with faculty & industry",
        "Student Innovation Excellence Award",
      ],
      highlightsAr: [
        "رسوم تسجيل رمزية ومدعومة للطلاب",
        "معرض لعرض النماذج الأولية ومشاريع التخرج",
        "فرص إرشاد وتواصل مباشر مع الأساتذة والخبراء",
        "جائزة التميز الطلابي للحلول المبتكرة",
      ],
      ctaTextEn: "Join Student Challenge",
      ctaTextAr: "المشاركة في التحدي الطلابي",
      ctaUrl: "/register?role=student_competitor",
      accent: "lime",
    },
  ];

  return (
    <section className="py-20 bg-background border-t border-border/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-border/70 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold text-brand-lime">
              <span className="size-2 rounded-full bg-brand-lime animate-pulse" />
              <span>{isRtl ? "المبادرات والتحديات الخاصة" : "SPECIAL PROGRAMS & CHALLENGES"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
              {isRtl ? "البرامج الخاصة وتحديات الابتكار" : "Special Programs & Innovation Challenges"}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl text-pretty">
              {isRtl
                ? "ثلاثة برامج رائدة صُممت خصيصاً لربط الأبحاث الأكاديمية بالحلول الريادية والمواهب الطلابية المتميزة."
                : "Three high-impact flagship programs engineered to bridge scientific research, commercial startup breakthroughs, and student excellence."}
            </p>
          </div>
        </div>

        {/* 3 Program Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {programs.map((prog) => {
            const Icon = prog.icon;
            return (
              <div
                key={prog.id}
                className="rounded-2xl border border-border/80 bg-card/80 backdrop-blur-sm p-6 sm:p-7 shadow-sm hover:border-brand-lime/50 hover:shadow-glow-sm transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-center justify-between pb-3 border-b border-border/70 mb-5">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-xl bg-muted/60 border border-border/80 flex items-center justify-center text-brand-lime">
                        <Icon className="size-5" />
                      </div>
                      <span className="text-xs font-mono font-bold text-muted-foreground">{prog.code}</span>
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <h3 className="text-xl font-bold text-foreground mb-1 leading-snug">
                    {isRtl ? prog.titleAr : prog.titleEn}
                  </h3>
                  <p className="text-xs font-medium text-brand-lime mb-4">
                    {isRtl ? prog.taglineAr : prog.taglineEn}
                  </p>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-6">
                    {isRtl ? prog.descriptionAr : prog.descriptionEn}
                  </p>

                  {/* Highlights Bullet List */}
                  <div className="space-y-2.5 pt-4 border-t border-border/70">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block mb-2 font-bold">
                      {isRtl ? "أبرز مميزات البرنامج:" : "PROGRAM HIGHLIGHTS:"}
                    </span>
                    {(isRtl ? prog.highlightsAr : prog.highlightsEn).map((h, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-foreground/90">
                        <CheckCircle2 className="size-3.5 text-brand-lime shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Button */}
                <div className="mt-8 pt-5 border-t border-border/70">
                  <Link
                    href={prog.ctaUrl}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold border border-border/80 bg-muted/50 hover:bg-brand-lime hover:text-ink-void hover:border-brand-lime text-foreground transition-all shadow-sm"
                  >
                    <span>{isRtl ? prog.ctaTextAr : prog.ctaTextEn}</span>
                    <ArrowIcon className="size-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
