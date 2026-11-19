"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useI18n } from "@/context/I18nContext";
import { Speaker } from "@/types/speaker";
import { speakerService } from "@/services/speakerService";
import { KEYNOTE_SPEAKERS } from "@/config/site";
import { Mic, Building, X, Award, ExternalLink, Linkedin, Mail } from "lucide-react";

export default function SpeakersPage() {
  const { isRtl } = useI18n();
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [activeSpeaker, setActiveSpeaker] = useState<Speaker | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = speakerService.subscribe((list) => {
      setSpeakers(list);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Keyboard navigation: Escape key closes active speaker modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeSpeaker) {
        setActiveSpeaker(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeSpeaker]);

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/10 border border-brand-emerald/20 text-brand-emerald text-xs font-semibold mb-3">
            <Award className="w-3.5 h-3.5" />
            <span>{isRtl ? "المتحدثون والخبراء الدوليون" : "GLOBAL FACULTY & KEYNOTES"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "المتحدثون في مؤتمر E4S الدولي 2027" : "Distinguished Conference Speakers"}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            {isRtl
              ? "نخبة من كبار العلماء والباحثين ورؤساء مراكز التطوير التكنولوجي من كبرى المؤسسات الأكاديمية والصناعية العالمية في مجالات الطاقة والهندسة والبيئة."
              : "World-renowned research leaders, chairpersons, and pioneers shaping energy transition, engineering breakthroughs, and sustainable technologies."}
          </p>
        </div>

        {/* Speakers Directory Grid */}
        {speakers.length === 0 && !isLoading ? (
          <div className="text-center py-16 border border-dashed border-border rounded-2xl bg-card">
            <Mic className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
            <h3 className="text-base font-semibold text-foreground">
              {isRtl ? "لا يوجد متحدثون مدرجون حالياً" : "No speakers listed yet"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {isRtl ? "سيتم الإعلان عن المتحدثين قريباً من قبل اللجنة المنظمة." : "Speakers will be announced soon by the organizing committee."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {speakers.map((spk) => {
              const photo = spk.imageUrl || spk.photoUrl || "/speakers/default.jpg";
              return (
                <div
                  key={spk.id}
                  id={spk.id}
                  className="group rounded-xl border border-border bg-ink-surface overflow-hidden flex flex-col justify-between hover:border-brand-lime/40 transition-all duration-300 hover:-translate-y-1 shadow-sm"
                >
                  <div>
                    <div className="relative h-64 w-full bg-ink-raised overflow-hidden">
                      <Image
                        src={photo}
                        alt={spk.nameEn || "Speaker"}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink-surface via-transparent to-transparent" />

                      {spk.isKeynote && (
                        <div className="absolute top-3 start-3 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-gradient text-ink-void shadow-sm">
                          {isRtl ? "متحدث رئيسي" : "Keynote"}
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <h3 className="text-base font-bold text-foreground">
                        {isRtl ? spk.nameAr || spk.nameEn : spk.nameEn}
                      </h3>
                      <p className="text-xs text-brand-emerald font-semibold mt-0.5">
                        {isRtl ? spk.titleAr || spk.titleEn : spk.titleEn}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1.5">
                        <Building className="w-3 h-3 text-muted-foreground/70 shrink-0" />
                        <span className="truncate">{isRtl ? spk.affiliationAr || spk.affiliationEn : spk.affiliationEn}</span>
                      </p>

                      <div className="mt-4 pt-4 border-t border-border">
                        <div className="flex items-start gap-1.5 text-xs text-foreground/90 font-medium">
                          <Mic className="w-3.5 h-3.5 text-brand-lime shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{isRtl ? spk.talkTitleAr || spk.talkTitleEn : spk.talkTitleEn}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0">
                    <button
                      onClick={() => setActiveSpeaker(spk)}
                      className="w-full py-2 rounded-lg border border-border hover:border-brand-lime bg-white/5 hover:bg-brand-lime/10 text-xs font-semibold text-foreground hover:text-brand-lime transition-all"
                    >
                      {isRtl ? "عرض السيرة الذاتية وملخص الكلمة" : "Read Bio & Talk Abstract"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Speaker Detail Modal */}
        {activeSpeaker && (
          <div
            onClick={() => setActiveSpeaker(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="speaker-modal-title"
              className="relative w-full max-w-2xl rounded-2xl border border-white/15 bg-ink-surface p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <button
                onClick={() => setActiveSpeaker(null)}
                className="absolute top-4 end-4 p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-border">
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden shrink-0 border border-border">
                  <Image
                    src={activeSpeaker.imageUrl || activeSpeaker.photoUrl || "/speakers/default.jpg"}
                    alt={activeSpeaker.nameEn}
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="text-center sm:text-start flex-1">
                  <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-gradient text-ink-void mb-1">
                    {activeSpeaker.isKeynote ? (isRtl ? "متحدث رئيسي" : "Keynote Speaker") : (isRtl ? "متحدث مدعو" : "Invited Speaker")}
                  </span>
                  <h3 className="text-xl font-black text-foreground">
                    {isRtl ? activeSpeaker.nameAr || activeSpeaker.nameEn : activeSpeaker.nameEn}
                  </h3>
                  <p className="text-xs text-brand-emerald font-semibold mt-0.5">
                    {isRtl ? activeSpeaker.titleAr || activeSpeaker.titleEn : activeSpeaker.titleEn}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {isRtl ? activeSpeaker.affiliationAr || activeSpeaker.affiliationEn : activeSpeaker.affiliationEn}
                  </p>

                  {/* Social links if available */}
                  {(activeSpeaker.linkedinUrl || activeSpeaker.orcidUrl || activeSpeaker.email) && (
                    <div className="flex items-center justify-center sm:justify-start gap-3 mt-3">
                      {activeSpeaker.linkedinUrl && (
                        <a
                          href={activeSpeaker.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-muted-foreground hover:text-brand-emerald flex items-center gap-1 transition-colors"
                        >
                          <Linkedin className="w-3.5 h-3.5" />
                          <span>LinkedIn</span>
                        </a>
                      )}
                      {activeSpeaker.orcidUrl && (
                        <a
                          href={activeSpeaker.orcidUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-muted-foreground hover:text-brand-lime flex items-center gap-1 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>ORCID</span>
                        </a>
                      )}
                      {activeSpeaker.email && (
                        <a
                          href={`mailto:${activeSpeaker.email}`}
                          className="text-xs text-muted-foreground hover:text-brand-emerald flex items-center gap-1 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>{activeSpeaker.email}</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Talk Abstract Section */}
              <div className="mt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-lime flex items-center gap-1.5 mb-2">
                  <Mic className="w-3.5 h-3.5" />
                  <span>{isRtl ? "عنوان الجلسة والملخص العلمي" : "Keynote Title & Abstract"}</span>
                </h4>
                <p className="text-sm font-bold text-foreground mb-2">
                  {isRtl ? activeSpeaker.talkTitleAr || activeSpeaker.talkTitleEn : activeSpeaker.talkTitleEn}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                  {isRtl ? activeSpeaker.bioAr || activeSpeaker.bioEn : activeSpeaker.bioEn}
                </p>
              </div>

              {/* Biography Section */}
              <div className="mt-6 pt-6 border-t border-border">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  {isRtl ? "عن المتحدث والإنجازات العلمية" : "Speaker Background & Research Highlights"}
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {isRtl
                    ? (activeSpeaker.bioAr || `يشغل ${activeSpeaker.nameAr || activeSpeaker.nameEn} دوراً قيادياً في أبحاث التكنولوجيا والتحول الرقمي المتقدم، وله إسهامات محورية منشورة في المجلات العلمية الدولية المرموقة.`)
                    : (activeSpeaker.bioEn || `${activeSpeaker.nameEn} holds key leadership and research appointments advancing modern science and engineering paradigms.`)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
