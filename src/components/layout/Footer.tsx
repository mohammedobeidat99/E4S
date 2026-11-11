"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { XmergLogo } from "@/components/brand/XmergLogo";
import { Mail, MapPin, Calendar, ExternalLink, ShieldCheck } from "lucide-react";
import { CONFERENCE_TRACKS, SITE_CONFIG } from "@/config/site";

export function Footer() {
  const { t, isRtl } = useI18n();
  const pathname = usePathname();

  // Portals and Dashboards have their own minimal footers
  if (pathname.startsWith("/portal") || pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="bg-card border-t border-border pt-16 pb-12 text-muted-foreground transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-border">
          {/* Col 1: Brand & Identity */}
          <div className="lg:col-span-2 flex flex-col justify-between">
            <div>
              <XmergLogo size="lg" showTagline={true} />
              <p className="mt-4 text-sm leading-relaxed text-foreground/80 max-w-sm">
                {isRtl
                  ? "المؤتمر العلمي الدولي الرائد لدمج أبحاث الذكاء الاصطناعي، والشبكات الموزعة، والأمن السيبراني، والحوسبة النظيفة المستدامة."
                  : "The premier international scientific forum convening frontier AI, distributed networks, cyber-physical security, and clean computing."}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 text-xs text-foreground/80">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-lime shrink-0" />
                <span>{isRtl ? "15 – 17 كانون الأول 2027" : "December 15 – 17, 2027"}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-emerald shrink-0" />
                <span>
                  {isRtl
                    ? "مركز موسكون، سان فرانسيسكو، كاليفورنيا، الولايات المتحدة الأمريكية"
                    : "The Moscone Center, San Francisco, California, USA"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-lime shrink-0" />
                <a
                  href={`mailto:${SITE_CONFIG.secretariatEmail}`}
                  className="hover:text-brand-lime transition-colors underline-offset-4 hover:underline"
                >
                  {SITE_CONFIG.secretariatEmail}
                </a>
              </div>
            </div>
          </div>

          {/* Col 2: Scientific Tracks */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-4">
              {isRtl ? "المسارات العلمية" : "Scientific Tracks"}
            </h4>
            <ul className="space-y-2.5 text-xs">
              {CONFERENCE_TRACKS.map((trk) => (
                <li key={trk.id}>
                  <Link
                    href={`/call-for-papers#${trk.id}`}
                    className="hover:text-brand-lime transition-colors block"
                  >
                    <span className="text-[10px] text-brand-lime font-mono me-1.5">{trk.code}:</span>
                    {isRtl ? trk.titleAr : trk.titleEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Authors & Submissions */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-4">
              {isRtl ? "المؤلفون والتقديم" : "Authors & Papers"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/call-for-papers" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "إرشادات تقديم الأوراق" : "Author Guidelines"}
                </Link>
              </li>
              <li>
                <Link href="/call-for-papers#templates" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "تحميل قوالب الأوراق (Word / LaTeX)" : "Manuscript Templates (Word/LaTeX)"}
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "إنشاء حساب باحث والتحقق" : "Register & Verify Account"}
                </Link>
              </li>
              <li>
                <Link href="/portal/submissions/new" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "تقديم ورقة جديدة" : "Submit New Paper"}
                </Link>
              </li>
              <li>
                <Link href="/schedule" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "البرنامج الزمني للمؤتمر" : "Conference Program"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Trust & Legal */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-4">
              {isRtl ? "السياسات والاعتماد" : "Governance & Integrity"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/privacy" className="hover:text-brand-lime transition-colors flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-emerald" />
                  <span>{isRtl ? "سياسة الخصوصية وتوثيق الهوية" : "Privacy & ID Protection"}</span>
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "شروط المشاركة والنشر" : "Terms of Submission"}
                </Link>
              </li>
              <li>
                <Link href="/about#committee" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "اللجنة العلمية والتوجيهية" : "Steering Committee"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-brand-lime transition-colors">
                  {isRtl ? "الدعم وأمانة المؤتمر" : "Conference Secretariat"}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Banner with Wordmark Tagline & Admin Link */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© 2027 Xmerg Conference — 1st Edition. All rights reserved.</p>

          <Link
            href="/admin"
            className="text-[11px] text-muted-foreground/60 hover:text-amber-500 transition-colors flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-500/80" />
            <span>{isRtl ? "دخول إدارة المؤتمر (المدير الرئيسي)" : "Conference Administration Desk"}</span>
          </Link>

          <div className="font-display font-bold uppercase tracking-tagline text-[11px] text-brand-lime">
            INNOVATIONS START HERE
          </div>
        </div>
      </div>
    </footer>
  );
}
