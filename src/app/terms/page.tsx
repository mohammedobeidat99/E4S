"use client";

import React from "react";
import Link from "next/link";
import { FileCheck, BadgeCheck, ArrowRight } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
            <FileCheck className="w-3.5 h-3.5" />
            <span>TERMS &amp; CONDITIONS</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-display text-foreground tracking-tight">
            E4S 2027 Terms &amp; Academic Participation Policies
          </h1>
          <p className="mt-2 text-xs text-muted-foreground font-mono">
            E4S International Conference 2027 • North Carolina A&amp;T State University
          </p>
        </div>

        <div className="space-y-6 text-xs sm:text-sm text-foreground/90 leading-relaxed">
          <section className="rounded-xl border border-border bg-card/80 p-6 space-y-3">
            <h2 className="text-base font-bold text-foreground">
              1. Registration, Participation &amp; Conference Operations
            </h2>
            <p>
              By registering for E4S International Conference 2027, you acknowledge and agree that the information you provide will be collected, stored, and used for conference administration, participant communications, abstract and paper management, registration processing, payment processing, publication activities, certificate generation, and related conference operations.
            </p>
            <p>
              For authors, reviewers, speakers, sponsors, exhibitors, startup participants, and student competition participants, submitted materials and profile information may be used for program development, peer review, conference proceedings, promotional materials, and post-conference reporting.
            </p>
          </section>

          <section className="rounded-xl border border-border bg-card/80 p-6 space-y-3">
            <h2 className="text-base font-bold text-foreground">
              2. Originality, Academic Integrity &amp; Media Consent
            </h2>
            <p>
              Participants are responsible for ensuring that all submitted work is original and complies with applicable academic, ethical, and intellectual property standards. E4S reserves the right to reject submissions, revoke participation, or remove content that violates conference policies, ethical guidelines, or applicable laws.
            </p>
            <p>
              By participating in the conference, you also acknowledge that photographs, video recordings, presentation materials, and conference activities may be captured and used by E4S for educational, promotional, archival, and reporting purposes unless otherwise prohibited by applicable law.
            </p>
          </section>

          <section className="rounded-xl border border-border bg-card/80 p-6 space-y-3">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <BadgeCheck className="w-4 h-4 text-brand-lime" />
              <span>3. Information Accuracy &amp; Authenticity Certification</span>
            </h2>
            <p>
              By submitting this registration, application, abstract, paper, credential, or supporting documentation, I certify that all information provided is accurate, current, complete, and authentic. I understand that E4S International Conference 2027 may verify submitted information for accreditation, academic review, participant validation, conference administration, audit, visa support, award eligibility, and publication purposes.
            </p>
            <p>
              I acknowledge that providing false, misleading, altered, fraudulent, or unauthorized information may result in the rejection of submissions, denial of registration, withdrawal of acceptance, removal from conference activities, revocation of awards or certificates, or other actions deemed appropriate by the conference organizers.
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
              href="/privacy"
              className="text-xs font-semibold text-muted-foreground hover:text-brand-lime underline underline-offset-4 transition-colors"
            >
              Read Privacy &amp; Credential Storage Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
