"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, FileCheck, Lock, BadgeCheck, ArrowLeft, Mail } from "lucide-react";

export default function PoliciesPage() {
  return (
    <div className="py-12 sm:py-16 md:py-20 bg-background transition-colors duration-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-brand-lime transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Registration</span>
          </Link>
        </div>

        {/* Header */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/25 text-brand-lime text-xs font-semibold mb-4">
            <ShieldCheck className="size-3.5" />
            <span>OFFICIAL CONFERENCE POLICIES & GOVERNANCE</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black font-display text-foreground tracking-tight leading-tight">
            E4S International Conference 2027 Terms &amp; Conditions, Privacy Policy, and Academic Participation Policies
          </h1>
          <p className="mt-3 text-xs text-muted-foreground font-mono">
            E4S International Conference 2027 • North Carolina A&amp;T State University • Greensboro, NC, USA
          </p>

          {/* Quick Jump Anchors */}
          <div className="mt-6 flex flex-wrap gap-2">
            <a
              href="#terms"
              className="px-3 py-1.5 rounded-lg border border-border bg-card hover:border-brand-lime/50 text-xs font-semibold text-foreground/90 transition-colors"
            >
              1. Terms, Privacy &amp; Participation
            </a>
            <a
              href="#credentials"
              className="px-3 py-1.5 rounded-lg border border-border bg-card hover:border-brand-lime/50 text-xs font-semibold text-foreground/90 transition-colors"
            >
              2. Credential Verification &amp; Storage
            </a>
            <a
              href="#certification"
              className="px-3 py-1.5 rounded-lg border border-border bg-card hover:border-brand-lime/50 text-xs font-semibold text-foreground/90 transition-colors"
            >
              3. Accuracy &amp; Authenticity Certification
            </a>
          </div>
        </div>

        {/* Policy Sections */}
        <div className="space-y-8 text-sm text-muted-foreground leading-relaxed">
          {/* Section 1: Terms & Conditions, Privacy Policy & Academic Participation */}
          <section
            id="terms"
            className="scroll-mt-24 rounded-2xl border border-border/80 bg-card/80 p-6 sm:p-8 shadow-sm space-y-4"
          >
            <h2 className="text-lg font-bold font-display text-foreground flex items-center gap-2.5 pb-3 border-b border-border/70">
              <FileCheck className="size-5 text-brand-lime shrink-0" />
              <span>1. Terms &amp; Conditions, Privacy Policy, and Academic Participation Policies</span>
            </h2>

            <p className="text-foreground/90">
              By registering for E4S International Conference 2027, you acknowledge and agree that the information you provide will be collected, stored, and used for conference administration, participant communications, abstract and paper management, registration processing, payment processing, publication activities, certificate generation, and related conference operations.
            </p>

            <p className="text-foreground/90">
              You consent to the use of your submitted information by E4S, its organizing committees, authorized academic partners, and supporting service providers for conference-related purposes. Personal information will be handled responsibly and will not be sold to third parties.
            </p>

            <p className="text-foreground/90">
              For authors, reviewers, speakers, sponsors, exhibitors, startup participants, and student competition participants, submitted materials and profile information may be used for program development, peer review, conference proceedings, promotional materials, and post-conference reporting.
            </p>

            <p className="text-foreground/90">
              Participants are responsible for ensuring that all submitted work is original and complies with applicable academic, ethical, and intellectual property standards. E4S reserves the right to reject submissions, revoke participation, or remove content that violates conference policies, ethical guidelines, or applicable laws.
            </p>

            <p className="text-foreground/90">
              By participating in the conference, you also acknowledge that photographs, video recordings, presentation materials, and conference activities may be captured and used by E4S for educational, promotional, archival, and reporting purposes unless otherwise prohibited by applicable law.
            </p>
          </section>

          {/* Section 2: Credential Verification & Storage */}
          <section
            id="credentials"
            className="scroll-mt-24 rounded-2xl border border-border/80 bg-card/80 p-6 sm:p-8 shadow-sm space-y-4"
          >
            <h2 className="text-lg font-bold font-display text-foreground flex items-center gap-2.5 pb-3 border-b border-border/70">
              <Lock className="size-5 text-brand-emerald shrink-0" />
              <span>2. Credential Collection, Verification &amp; Storage Policy</span>
            </h2>

            <p className="text-foreground/90">
              By providing academic, professional, or organizational credentials, you authorize E4S International Conference 2027 to securely collect, verify, store, and process such information solely for accreditation, participant verification, academic review, audit compliance, conference administration, and related event operations. Credential information will be used only by authorized E4S personnel and approved service providers and will not be sold or disclosed to unrelated third parties except where required by law or with your consent.
            </p>
          </section>

          {/* Section 3: Accuracy & Authenticity Certification */}
          <section
            id="certification"
            className="scroll-mt-24 rounded-2xl border border-border/80 bg-card/80 p-6 sm:p-8 shadow-sm space-y-4"
          >
            <h2 className="text-lg font-bold font-display text-foreground flex items-center gap-2.5 pb-3 border-b border-border/70">
              <BadgeCheck className="size-5 text-brand-lime shrink-0" />
              <span>3. Information Accuracy &amp; Authenticity Certification</span>
            </h2>

            <p className="text-foreground/90">
              By submitting this registration, application, abstract, paper, credential, or supporting documentation, I certify that all information provided is accurate, current, complete, and authentic. I understand that E4S International Conference 2027 may verify submitted information for accreditation, academic review, participant validation, conference administration, audit, visa support, award eligibility, and publication purposes.
            </p>

            <p className="text-foreground/90">
              I acknowledge that providing false, misleading, altered, fraudulent, or unauthorized information may result in the rejection of submissions, denial of registration, withdrawal of acceptance, removal from conference activities, revocation of awards or certificates, or other actions deemed appropriate by the conference organizers.
            </p>
          </section>

          {/* Contact / Inquiries Footer Box */}
          <div className="rounded-2xl border border-brand-emerald/25 bg-brand-emerald/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Questions Regarding Conference Policies?</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Contact the E4S International Conference 2027 Secretariat for policy, privacy, or accreditation inquiries.
              </p>
            </div>
            <a
              href="mailto:admin@e4s-usa.com"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border hover:border-brand-lime/50 text-xs font-semibold text-foreground transition-colors shrink-0"
            >
              <Mail className="size-3.5 text-brand-lime" />
              <span>admin@e4s-usa.com</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
