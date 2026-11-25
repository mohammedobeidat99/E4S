"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { E4SLogo } from "@/components/brand/E4SLogo";
import {
  Award,
  QrCode,
  Download,
  Printer,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Calendar,
  MapPin,
  Sparkles,
} from "lucide-react";
import { AttendeeBadgeContract } from "@/contracts/badges";
import { getBadgeByUserId, issueBadge } from "@/services/badgeService";

export default function BadgeAndCertificatePage() {
  const { isRtl } = useI18n();
  const { user, isVerified } = useAuth();
  const [activeTab, setActiveTab] = useState<"badge" | "certificate">("badge");
  const [badge, setBadge] = useState<AttendeeBadgeContract | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBadge() {
      if (!user) {
        setLoading(false);
        return;
      }
      let currentBadge = await getBadgeByUserId(user.id);
      if (!currentBadge && isVerified) {
        // Auto-issue conference badge for verified user
        currentBadge = await issueBadge({
          userId: user.id,
          fullName: user.fullName || "Conference Delegate",
          institution: user.institution || "North Carolina A&T State University",
          country: user.countryOfResidence || user.nationality || "United States",
          category: (user.roles?.[0] as any) || "delegate",
          trackAffiliation: "Energy & Sustainability",
        });
      }
      setBadge(currentBadge);
      setLoading(false);
    }
    loadBadge();
  }, [user, isVerified]);

  const handlePrint = () => {
    window.print();
  };

  if (!isVerified) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#141c2e] p-8 sm:p-12 text-center max-w-xl mx-auto shadow-2xl">
        <Lock className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold font-display text-white">
          {isRtl ? "البطاقة والشهادة مقفلة مؤقتاً" : "Badge & Certificate Locked"}
        </h2>
        <p className="text-xs text-gray-400 mt-2 leading-relaxed">
          {isRtl
            ? "يتم إصدار بطاقة الحضور الرسمية وشهادة الاعتماد فقط بعد التحقق من وثائق التسجيل والاعتماد الأكاديمي."
            : "Official attendance passes with verifiable biometric/security QR tokens and certificates are unlocked upon admin credential verification."}
        </p>
      </div>
    );
  }

  const delegateId = badge?.badgeId || "E4S-2027-D-1042";
  const fullName = badge?.fullName || user?.fullName || "Prof. Robert H. Jackson";
  const institution = badge?.institution || user?.institution || "North Carolina A&T State University";
  const roleTitle = badge?.category?.toUpperCase() || "DELEGATE";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10 print:hidden">
        <div>
          <h1 className="text-2xl font-bold font-display text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-brand-lime" />
            <span>{isRtl ? "بطاقة الحضور والشهادة الرسمية" : "Delegate Pass & Attendance Certificate"}</span>
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {isRtl
              ? "مؤتمر E4S 2027 — جامعة ولاية كارولاينا الشمالية الزراعية والتقنية (15-16 يونيو 2027)"
              : "E4S International Conference 2027 — North Carolina A&T State University (June 15-16, 2027)"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("badge")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "badge"
                ? "bg-brand-lime text-[#0b0f19] font-bold shadow-[0_0_15px_rgba(163,230,53,0.3)]"
                : "border border-white/10 text-gray-400 hover:text-white"
            }`}
          >
            {isRtl ? "بطاقة المؤتمر (QR Pass)" : "Conference Pass"}
          </button>
          <button
            onClick={() => setActiveTab("certificate")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "certificate"
                ? "bg-brand-emerald text-white font-bold shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                : "border border-white/10 text-gray-400 hover:text-white"
            }`}
          >
            {isRtl ? "شهادة المشاركة الرسمية" : "Attendance Certificate"}
          </button>
        </div>
      </div>

      {/* Main View Area */}
      {activeTab === "badge" ? (
        <div className="flex flex-col items-center justify-center py-6">
          {/* Print / Download Bar */}
          <div className="mb-6 flex gap-3 print:hidden">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#141c2e] hover:bg-white/10 border border-white/10 text-white transition-all flex items-center gap-2"
            >
              <Printer className="w-3.5 h-3.5 text-brand-lime" />
              <span>{isRtl ? "طباعة البطاقة" : "Print Badge"}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-lime text-[#0b0f19] hover:bg-brand-lime/90 transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(163,230,53,0.25)]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isRtl ? "تحميل نسخة PDF" : "Download PDF Pass"}</span>
            </button>
          </div>

          {/* Physical Badge Mockup Card */}
          <div
            id="printable-badge"
            className="w-84 sm:w-96 rounded-3xl border border-white/20 bg-gradient-to-b from-[#141c2e] via-[#0b0f19] to-[#141c2e] p-7 text-center shadow-2xl relative overflow-hidden print:w-full print:border-black print:text-black print:bg-white"
          >
            {/* Lanyard punch hole hole */}
            <div className="w-14 h-2.5 rounded-full bg-white/20 mx-auto mb-6 border border-white/30 print:hidden" />

            {/* Glowing Accent Top Bar */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-brand-lime via-brand-emerald to-brand-lime" />

            {/* Header branding */}
            <div className="flex flex-col items-center gap-2 mb-6">
              <E4SLogo size="md" />
              <div className="text-[10px] uppercase font-mono tracking-widest text-brand-lime font-bold">
                Ideas   Innovation   Impact
              </div>
              <div className="text-[9px] text-gray-400">
                North Carolina A&T State University | June 15-16, 2027
              </div>
            </div>

            {/* Attendee Category Ribbon */}
            <div className="inline-block px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-brand-lime text-[#0b0f19] mb-5 shadow-sm">
              {roleTitle}
            </div>

            {/* Name & Affiliation */}
            <h2 className="text-xl sm:text-2xl font-black font-display text-white tracking-tight">
              {fullName}
            </h2>
            <p className="text-xs text-brand-emerald font-medium mt-1">
              {institution}
            </p>
            {badge?.trackAffiliation && (
              <p className="text-[11px] text-gray-400 mt-0.5">
                Track: {badge.trackAffiliation}
              </p>
            )}

            {/* QR Code Container */}
            <div className="my-6 p-4 rounded-2xl bg-white inline-block shadow-inner">
              <div className="w-36 h-36 flex flex-col items-center justify-center text-slate-900 border-2 border-slate-900 rounded-lg p-2 relative bg-slate-50">
                {/* Visual SVG QR Representation */}
                <svg className="w-full h-full text-slate-950" viewBox="0 0 100 100" fill="currentColor">
                  {/* Outer corner finders */}
                  <rect x="5" y="5" width="26" height="26" fill="black" />
                  <rect x="9" y="9" width="18" height="18" fill="white" />
                  <rect x="13" y="13" width="10" height="10" fill="black" />

                  <rect x="69" y="5" width="26" height="26" fill="black" />
                  <rect x="73" y="9" width="18" height="18" fill="white" />
                  <rect x="77" y="13" width="10" height="10" fill="black" />

                  <rect x="5" y="69" width="26" height="26" fill="black" />
                  <rect x="9" y="73" width="18" height="18" fill="white" />
                  <rect x="13" y="77" width="10" height="10" fill="black" />

                  {/* Dense data matrix pattern */}
                  <rect x="36" y="8" width="5" height="5" />
                  <rect x="45" y="8" width="5" height="5" />
                  <rect x="54" y="8" width="5" height="5" />
                  <rect x="36" y="17" width="5" height="5" />
                  <rect x="45" y="26" width="5" height="5" />
                  <rect x="8" y="36" width="5" height="5" />
                  <rect x="17" y="45" width="5" height="5" />
                  <rect x="26" y="36" width="5" height="5" />

                  {/* Center data points */}
                  <rect x="38" y="38" width="7" height="7" />
                  <rect x="50" y="38" width="7" height="7" />
                  <rect x="38" y="50" width="7" height="7" />
                  <rect x="50" y="50" width="7" height="7" />
                  <rect x="62" y="38" width="5" height="5" />
                  <rect x="62" y="50" width="5" height="5" />
                  <rect x="74" y="45" width="5" height="5" />
                  <rect x="83" y="36" width="5" height="5" />
                  <rect x="83" y="54" width="5" height="5" />

                  {/* Bottom pattern */}
                  <rect x="36" y="69" width="5" height="5" />
                  <rect x="45" y="78" width="5" height="5" />
                  <rect x="54" y="69" width="5" height="5" />
                  <rect x="69" y="69" width="5" height="5" />
                  <rect x="78" y="78" width="5" height="5" />
                  <rect x="87" y="69" width="5" height="5" />
                  <rect x="69" y="87" width="5" height="5" />
                </svg>
              </div>
            </div>

            {/* Delegate Token & Accreditation Details */}
            <div className="font-mono text-[11px] text-gray-300 tracking-wider">
              ID: <span className="text-brand-lime font-bold">{delegateId}</span>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-gray-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-brand-emerald" />
                <span>Verified Access</span>
              </span>
              <span>All Sessions & Halls</span>
            </div>
          </div>
        </div>
      ) : (
        /* Attendance Certificate Tab */
        <div className="flex flex-col items-center justify-center py-6">
          <div className="mb-6 flex gap-3 print:hidden">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#141c2e] hover:bg-white/10 border border-white/10 text-white transition-all flex items-center gap-2"
            >
              <Printer className="w-3.5 h-3.5 text-brand-emerald" />
              <span>{isRtl ? "طباعة الشهادة الرسمية" : "Print Certificate"}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-emerald text-white hover:opacity-95 transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isRtl ? "تحميل الشهادة (PDF)" : "Download PDF Certificate"}</span>
            </button>
          </div>

          {/* Certificate Board */}
          <div className="w-full max-w-3xl rounded-3xl border-4 border-double border-brand-emerald/40 bg-gradient-to-b from-[#141c2e] via-[#0b0f19] to-[#141c2e] p-10 sm:p-14 text-center shadow-2xl relative overflow-hidden">
            <div className="flex flex-col items-center gap-2 mb-8">
              <E4SLogo size="lg" />
              <div className="text-xs uppercase tracking-widest text-brand-lime font-bold font-mono mt-2">
                International Conference on Energy, Engineering, and Environment for Sustainability
              </div>
              <div className="text-xs text-gray-400">
                North Carolina A&T State University | Greensboro, NC, USA
              </div>
            </div>

            <div className="space-y-4 my-8">
              <div className="text-xs font-serif uppercase tracking-widest text-brand-emerald">
                This is to officially certify that
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-wide">
                {fullName}
              </h2>
              <div className="text-sm text-gray-300 font-serif italic max-w-xl mx-auto leading-relaxed">
                has actively participated in the technical sessions, peer-reviewed research discussions, and international sustainability symposia of the E4S International Conference held June 15-16, 2027.
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-2 gap-8 text-center text-xs">
              <div>
                <div className="font-serif italic text-base text-white border-b border-gray-600 pb-1 max-w-[200px] mx-auto">
                  Dr. James K. Bradley
                </div>
                <div className="text-gray-400 mt-1">General Conference Chair</div>
                <div className="text-[10px] text-gray-500">North Carolina A&T State University</div>
              </div>
              <div>
                <div className="font-serif italic text-base text-white border-b border-gray-600 pb-1 max-w-[200px] mx-auto">
                  Prof. Aisha Al-Hassan
                </div>
                <div className="text-gray-400 mt-1">Technical Program Committee Chair</div>
                <div className="text-[10px] text-gray-500">E4S 2027 Organizing Board</div>
              </div>
            </div>

            <div className="mt-8 text-[10px] font-mono text-gray-500 text-center">
              Certificate Verification Token: E4S-CERT-{delegateId}-2027-OK
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
