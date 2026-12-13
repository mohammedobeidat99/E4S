"use client";

import React from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { HomeBlock } from "@/contracts/cms";
import { ArrowRight, ArrowLeft, Rocket, GraduationCap, BookOpen, CheckCircle2 } from "lucide-react";

interface SpecialProgramsSectionProps {
  block?: HomeBlock;
}

export function SpecialProgramsSection({ block }: SpecialProgramsSectionProps) {
  const { isRtl } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const badgeText = isRtl
    ? block?.badgeAr || "المبادرات والتحديات الخاصة"
    : block?.badgeEn || "SPECIAL PROGRAMS & CHALLENGES";

  const headlineText = isRtl
    ? block?.headlineAr || "البرامج الخاصة وتحديات الابتكار"
    : block?.headlineEn || "Special Programs & Innovation Challenges";

  const subtitleText = isRtl
    ? block?.subtitleAr ||
      "ثلاثة برامج رائدة صُممت خصيصاً لربط الأبحاث الأكاديمية بالحلول الريادية والمواهب الطلابية المتميزة."
    : block?.subtitleEn ||
      "Three high-impact flagship programs engineered to bridge scientific research, commercial startup breakthroughs, and student excellence.";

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
    <section
      id="special-programs"
      className="scroll-mt-20 py-20 bg-background border-t border-border/80 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-border/70 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold text-brand-lime">
              <span className="size-2 rounded-full bg-brand-lime animate-pulse" />
              <span>{badgeText}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
              {headlineText}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl text-pretty">
              {subtitleText}
            </p>
          </div>

          <Link
            href="/register"
            className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg border border-border/80 bg-card hover:border-brand-lime text-foreground transition-all shrink-0 shadow-sm"
          >
            <span>{isRtl ? "استكشف كافة المسابقات والجوائز" : "Explore Challenges & Awards"}</span>
            <ArrowIcon className="size-3.5" />
          </Link>
        </div>

        {/* 3 Specialized Program Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {programs.map((prog) => {
            const Icon = prog.icon;
            const isEmerald = prog.accent === "emerald";

            return (
              <div
                key={prog.id}
                className="rounded-2xl border border-border/80 bg-card/80 backdrop-blur-sm p-6 sm:p-7 shadow-sm hover:border-brand-lime/50 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-border/70 mb-5">
                    <span
                      className={`size-11 rounded-xl flex items-center justify-center p-2.5 border ${
                        isEmerald
                          ? "bg-brand-emerald/10 border-brand-emerald/30 text-brand-emerald"
                          : "bg-brand-lime/10 border-brand-lime/30 text-brand-lime"
                      }`}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-muted-foreground">
                      {prog.code}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-foreground leading-snug">
                    {isRtl ? prog.titleAr : prog.titleEn}
                  </h3>

                  <p
                    className={`mt-1 text-xs font-medium ${
                      isEmerald ? "text-brand-emerald" : "text-brand-lime"
                    }`}
                  >
                    {isRtl ? prog.taglineAr : prog.taglineEn}
                  </p>

                  <p className="mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {isRtl ? prog.descriptionAr : prog.descriptionEn}
                  </p>

                  <div className="mt-5 pt-4 border-t border-border/70 space-y-2">
                    {(isRtl ? prog.highlightsAr : prog.highlightsEn).map((h, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-foreground/90">
                        <CheckCircle2
                          className={`size-3.5 mt-0.5 shrink-0 ${
                            isEmerald ? "text-brand-emerald" : "text-brand-lime"
                          }`}
                        />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-7 pt-4 border-t border-border/70">
                  <Link
                    href={prog.ctaUrl}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                      isEmerald
                        ? "bg-brand-emerald/15 hover:bg-brand-emerald hover:text-ink-void text-brand-emerald border border-brand-emerald/30"
                        : "bg-brand-gradient hover:bg-brand-gradient-hover text-ink-void shadow-glow-sm"
                    }`}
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
