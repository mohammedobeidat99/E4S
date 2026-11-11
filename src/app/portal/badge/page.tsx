"use client";

import React, { useState } from "react";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { XmergMark } from "@/components/brand/XmergLogo";
import { Award, QrCode, Download, Printer, ShieldCheck, CheckCircle2, Lock } from "lucide-react";

export default function BadgeAndCertificatePage() {
  const { isRtl } = useI18n();
  const { user, isVerified } = useAuth();
  const [activeTab, setActiveTab] = useState<"badge" | "certificate">("badge");

  const handlePrint = () => {
    window.print();
  };

  if (!isVerified) {
    return (
      <div className="rounded-2xl border border-border bg-ink-surface p-8 sm:p-12 text-center max-w-xl mx-auto">
        <Lock className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold font-display text-foreground">
          {isRtl ? "البطاقة والشهادة مقفلة مؤقتاً" : "Badge & Certificate Locked"}
        </h2>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          {isRtl
            ? "يتم إصدار بطاقة الحضور الرسمية وشهادة المشاركة فقط للمشاركين الذين خضعت وثائق هوياتهم للاعتماد النهائي."
            : "Official attendance passes with security QR codes and certificates are only issued to participants with verified credentials."}
        </p>
      </div>
    );
  }

  const delegateId = user?.id || "XM-2027-DEL-042";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            {isRtl ? "بطاقة الحضور والشهادة الرسمية" : "Delegate Pass & Attendance Certificate"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isRtl ? "بطاقة الدخول المشفرة مع رمز QR وشهادة الاعتماد الدولية" : "Accredited conference badge and signed presentation certificate"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("badge")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "badge"
                ? "bg-brand-lime text-ink-void font-bold"
                : "border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {isRtl ? "بطاقة المؤتمر" : "Conference Badge"}
          </button>
          <button
            onClick={() => setActiveTab("certificate")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "certificate"
                ? "bg-brand-emerald text-white font-bold"
                : "border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {isRtl ? "شهادة المشاركة" : "Attendance Certificate"}
          </button>
        </div>
      </div>

      {/* Main View Area */}
      {activeTab === "badge" ? (
        <div className="flex flex-col items-center justify-center py-6">
          {/* Print / Download Bar */}
          <div className="mb-6 flex gap-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 border border-border text-foreground transition-all flex items-center gap-2"
            >
              <Printer className="w-3.5 h-3.5 text-brand-lime" />
              <span>{isRtl ? "طباعة البطاقة" : "Print Badge"}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isRtl ? "تحميل نسخة PDF" : "Download PDF Pass"}</span>
            </button>
          </div>

          {/* Physical Badge Mockup Card */}
          <div
            id="printable-badge"
            className="w-80 rounded-3xl border border-white/15 bg-gradient-to-b from-ink-surface via-ink-void to-ink-surface p-7 text-center shadow-2xl relative overflow-hidden print:w-full print:border-black"
          >
            {/* Lanyard punch hole hole */}
            <div className="w-12 h-2.5 rounded-full bg-white/20 mx-auto mb-6 border border-border" />

            {/* Conference Brand Header */}
            <div className="flex items-center justify-center gap-2 mb-4">
              <XmergMark className="w-8 h-8" />
              <div className="text-start">
                <span className="text-lg font-black font-display tracking-tight text-foreground block leading-none">
                  XMERG
                </span>
                <span className="text-[9px] font-bold text-brand-lime tracking-widest uppercase block mt-0.5">
                  1ST EDITION • 2027
                </span>
              </div>
            </div>

            {/* Attendee Photo / Avatar */}
            <div className="w-24 h-24 rounded-2xl mx-auto mb-4 border-2 border-brand-lime p-1 bg-ink-surface relative overflow-hidden">
              <div className="w-full h-full rounded-xl bg-ink-raised flex items-center justify-center font-display font-black text-2xl text-brand-lime">
                {user ? user.fullName[0] : "A"}
              </div>
            </div>

            {/* Attendee Name & Affiliation */}
            <h2 className="text-lg font-black text-foreground leading-tight">
              {user?.fullName}
            </h2>
            {user?.fullNameArabic && (
              <p className="text-xs text-brand-lime font-arabic mt-0.5">
                {user.fullNameArabic}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
              {user?.institution}
            </p>

            {/* Participation Role Pill */}
            <div className="my-4 inline-block px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-brand-gradient text-ink-void">
              {user?.participationType || "Presenter"}
            </div>

            {/* QR Code and Verification Stamp */}
            <div className="p-3 rounded-2xl bg-white p-3 inline-block shadow-inner mx-auto mt-2">
              <QrCode className="w-24 h-24 text-ink-void" />
            </div>

            <p className="text-[10px] font-mono text-muted-foreground mt-3 uppercase tracking-wider">
              PASS ID: {delegateId}
            </p>
            <p className="text-[9px] text-brand-emerald font-semibold mt-0.5 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              <span>Identity Verified by Xmerg Secretariat</span>
            </p>
          </div>
        </div>
      ) : (
        /* Certificate View */
        <div className="flex flex-col items-center justify-center py-6">
          <div className="mb-6 flex gap-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 border border-border text-foreground transition-all flex items-center gap-2"
            >
              <Printer className="w-3.5 h-3.5 text-brand-lime" />
              <span>{isRtl ? "طباعة الشهادة" : "Print Certificate"}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isRtl ? "تحميل الشهادة الرسمية" : "Download High-Res PDF"}</span>
            </button>
          </div>

          {/* Certificate Container */}
          <div
            id="printable-certificate"
            className="w-full max-w-3xl rounded-3xl border-2 border-brand-lime/40 bg-ink-surface p-8 sm:p-12 text-center shadow-2xl relative overflow-hidden print:w-full print:border-black"
          >
            {/* Elegant Corner Accents */}
            <div className="absolute top-4 start-4 w-12 h-12 border-t-2 border-s-2 border-brand-lime/60" />
            <div className="absolute top-4 end-4 w-12 h-12 border-t-2 border-e-2 border-brand-lime/60" />
            <div className="absolute bottom-4 start-4 w-12 h-12 border-b-2 border-s-2 border-brand-lime/60" />
            <div className="absolute bottom-4 end-4 w-12 h-12 border-b-2 border-e-2 border-brand-lime/60" />

            <div className="flex items-center justify-center gap-2 mb-6">
              <XmergMark className="w-10 h-10" />
              <div className="text-start">
                <span className="text-2xl font-black font-display tracking-tight text-foreground block">
                  XMERG 2026
                </span>
                <span className="text-[10px] font-bold uppercase tracking-tagline text-brand-lime">
                  INNOVATIONS START HERE
                </span>
              </div>
            </div>

            <span className="px-3 py-1 rounded text-xs font-mono font-bold uppercase tracking-widest bg-white/5 text-muted-foreground border border-border">
              OFFICIAL CERTIFICATE OF PARTICIPATION
            </span>

            <p className="text-xs text-muted-foreground mt-6 uppercase tracking-wider">
              This is to formally certify that
            </p>

            <h2 className="text-3xl font-black font-display text-transparent bg-clip-text bg-brand-gradient my-3">
              {user?.fullName}
            </h2>

            <p className="text-sm text-foreground/90 max-w-lg mx-auto leading-relaxed">
              has successfully registered, verified academic identity credentials, and actively contributed as an accredited{" "}
              <span className="font-bold text-brand-lime">{user?.participationType || "Presenter"}</span> at the inaugural
            </p>

            <h3 className="text-base font-bold text-foreground mt-3">
              Xmerg Conference — 1st Edition
            </h3>
            <p className="text-xs text-muted-foreground">
              Conducted at The Moscone Center, San Francisco, California, United States of America • December 15–17, 2027
            </p>

            <div className="mt-12 pt-8 border-t border-border grid grid-cols-2 gap-8 text-start">
              <div>
                <p className="text-xs font-bold text-foreground">Prof. Dr. Tariq Al-Husseini</p>
                <p className="text-[10px] text-muted-foreground">General Conference Chair</p>
                <p className="text-[9px] text-brand-emerald font-mono mt-1">Digital Signature: [VERIFIED-SEC-KEY]</p>
              </div>

              <div className="text-end">
                <p className="text-xs font-bold text-foreground">Dr. Zaid Al-Qadi</p>
                <p className="text-[10px] text-muted-foreground">Identity & Accreditation Director</p>
                <p className="text-[9px] font-mono text-muted-foreground mt-1">Serial: {delegateId}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
