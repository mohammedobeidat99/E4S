"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Lock, ArrowRight } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/10 border border-brand-emerald/20 text-brand-emerald text-xs font-semibold mb-3">
            <Lock className="w-3.5 h-3.5" />
            <span>PRIVACY &amp; CREDENTIAL PROTECTION POLICY</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-display text-foreground tracking-tight">
            E4S 2027 Privacy Policy &amp; Credential Storage
          </h1>
          <p className="mt-2 text-xs text-muted-foreground font-mono">
            E4S International Conference 2027 • North Carolina A&amp;T State University
          </p>
        </div>

        <div className="space-y-6 text-xs sm:text-sm text-foreground/90 leading-relaxed">
          <section className="rounded-xl border border-border bg-card/80 p-6 space-y-3">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-emerald" />
              <span>1. Collection &amp; Use of Personal Information</span>
            </h2>
            <p>
              By registering for E4S International Conference 2027, you acknowledge and agree that the information you provide will be collected, stored, and used for conference administration, participant communications, abstract and paper management, registration processing, payment processing, publication activities, certificate generation, and related conference operations.
            </p>
            <p>
              You consent to the use of your submitted information by E4S, its organizing committees, authorized academic partners, and supporting service providers for conference-related purposes. Personal information will be handled responsibly and will not be sold to third parties.
            </p>
          </section>

          <section className="rounded-xl border border-border bg-card/80 p-6 space-y-3">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <Lock className="w-4 h-4 text-brand-lime" />
              <span>2. Credential Verification &amp; Secure Storage</span>
            </h2>
            <p>
              By providing academic, professional, or organizational credentials, you authorize E4S International Conference 2027 to securely collect, verify, store, and process such information solely for accreditation, participant verification, academic review, audit compliance, conference administration, and related event operations. Credential information will be used only by authorized E4S personnel and approved service providers and will not be sold or disclosed to unrelated third parties except where required by law or with your consent.
            </p>
          </section>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <Link
              href="/policies"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-lime/10 border border-brand-lime/30 text-brand-lime text-xs font-bold hover:bg-brand-lime/20 transition-colors"
            >
              <span>View Complete Unified Policies Page</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/terms"
              className="text-xs font-semibold text-muted-foreground hover:text-brand-lime underline underline-offset-4 transition-colors"
            >
              Read Terms &amp; Academic Participation Policies
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
