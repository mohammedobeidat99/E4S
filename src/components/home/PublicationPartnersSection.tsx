"use client";

import React from "react";
import { BookOpen, Award, FileCheck2, Info } from "lucide-react";

export function PublicationPartnersSection() {
  return (
    <section className="py-20 bg-background border-t border-border transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-wider text-brand-emerald">
            <BookOpen className="size-3.5" />
            <span>Publications &amp; Indexing</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
            Publication Partners &amp; Indexing Status
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed text-pretty">
            E4S International Conference 2027 is actively pursuing collaborations
            with reputable academic journals and IEEE to provide high-quality
            publication opportunities for conference participants.
          </p>
        </div>

        {/* Two Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {/* Journal Partnerships */}
          <div className="rounded-2xl border border-border bg-card p-7 shadow-sm hover:border-brand-lime/50 transition-all duration-200 flex flex-col">
            <div className="w-11 h-11 rounded-xl bg-brand-lime/10 border border-brand-lime/25 flex items-center justify-center text-brand-lime mb-5">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold font-display text-foreground">
              Journal Partnerships
            </h3>
            <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed">
              E4S is working with academic journals to explore publication
              opportunities for selected conference papers.
            </p>
          </div>

          {/* IEEE Sponsorship & Indexing */}
          <div className="rounded-2xl border border-border bg-card p-7 shadow-sm hover:border-brand-emerald/50 transition-all duration-200 flex flex-col">
            <div className="w-11 h-11 rounded-xl bg-brand-emerald/10 border border-brand-emerald/25 flex items-center justify-center text-brand-emerald mb-5">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold font-display text-foreground">
              IEEE Sponsorship &amp; Indexing
            </h3>
            <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed">
              IEEE sponsorship and approval for proceedings publication are
              currently being pursued. Further information will be announced
              once the relevant approvals are confirmed.
            </p>
          </div>
        </div>

        {/* Formal Disclaimer Note */}
        <div className="max-w-5xl mx-auto mt-6">
          <div className="rounded-xl border border-border/80 bg-muted/40 px-5 py-3.5 flex items-start gap-3">
            <Info className="w-4 h-4 text-brand-emerald shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm italic text-muted-foreground leading-relaxed">
              Note: IEEE sponsorship, IEEE Xplore publication, and indexing are
              subject to their respective approval and quality-review processes.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
