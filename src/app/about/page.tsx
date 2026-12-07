"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import {
  Award,
  Users,
  Target,
  Building2,
  Globe,
  Mail,
  Linkedin,
} from "lucide-react";
import { settingsService } from "@/services/settingsService";
import { ConferenceSettings } from "@/types/settings";
import {
  committeeService,
  CommitteeMember,
} from "@/services/committeeService";

function MemberCard({ member }: { member: CommitteeMember }) {
  const initials = member.name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:border-brand-lime/40 transition-all flex flex-col justify-between gap-4">
      <div className="space-y-4">
        <div className="flex items-start gap-3.5">
          {member.photoUrl ? (
            <img
              src={member.photoUrl}
              alt={member.name}
              className="w-14 h-14 rounded-xl object-cover border border-border shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-brand-lime/10 border border-brand-lime/25 text-brand-lime font-black text-base flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}

          <div className="min-w-0">
            <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-brand-lime/10 text-brand-lime border border-brand-lime/25 mb-1.5">
              {member.roleTitle}
            </span>
            <h3 className="text-base font-bold text-foreground leading-snug">
              {member.name}
            </h3>
          </div>
        </div>

        <div className="space-y-1 text-xs text-muted-foreground">
          <div className="flex items-start gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-brand-lime shrink-0 mt-0.5" />
            <span>{member.affiliation}</span>
          </div>
          {member.country && (
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-brand-lime shrink-0" />
              <span>{member.country}</span>
            </div>
          )}
        </div>

        {member.bio && (
          <p className="text-xs text-muted-foreground leading-relaxed border-t border-border/60 pt-3">
            {member.bio}
          </p>
        )}
      </div>

      {(member.email || member.linkedinUrl) && (
        <div className="pt-3 border-t border-border/60 flex items-center gap-3 text-xs">
          {member.email && (
            <a
              href={`mailto:${member.email}`}
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-brand-lime transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </a>
          )}
          {member.linkedinUrl && (
            <a
              href={member.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-brand-lime transition-colors"
            >
              <Linkedin className="w-3.5 h-3.5" />
              <span>Profile</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export default function AboutPage() {
  const { isRtl } = useI18n();
  const [settings, setSettings] = useState<ConferenceSettings | null>(null);
  const [members, setMembers] = useState<CommitteeMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  useEffect(() => {
    settingsService.getSettings().then(setSettings).catch(() => {});
    const unsub = committeeService.subscribe((list) => {
      setMembers(list);
      setLoadingMembers(false);
    });
    return () => unsub();
  }, []);

  const confName = isRtl
    ? settings?.nameAr || "مؤتمر E4S الدولي 2027"
    : settings?.nameEn || "E4S International Conference 2027";

  const conferenceChairs = members.filter((m) => m.section === "conference_chairs");
  const steeringCommittee = members.filter((m) => m.section === "steering_committee");

  return (
    <div className="py-12 sm:py-16 bg-background text-foreground transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
            <Target className="size-3.5" />
            <span>CONFERENCE GENESIS &amp; MISSION</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight">
            {confName}
          </h1>
          <p className="mt-2 text-xs font-bold uppercase tracking-tagline text-brand-lime">
            IDEAS   INNOVATION   IMPACT
          </p>
        </div>

        {/* Vision & Mission Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
            <h2 className="text-xl font-bold font-display text-foreground mb-3 flex items-center gap-2">
              <span className="size-2 rounded-full bg-brand-lime" />
              <span>Our Vision &amp; Purpose</span>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              The E4S International Conference (Energy, Engineering, and Environment for Sustainability) was conceived as a rigorous, peer-reviewed global forum uniting scientists, engineers, policymakers, and innovators. Hosted by North Carolina A&amp;T State University, the conference accelerates the transition toward carbon-neutral energy grids, resilient industrial engineering, and climate preservation.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
            <h2 className="text-xl font-bold font-display text-foreground mb-3 flex items-center gap-2">
              <span className="size-2 rounded-full bg-brand-emerald" />
              <span>Commitment to Academic Integrity</span>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              We enforce an uncompromising peer-review standard. Every submission undergoes double-blind evaluation by international domain reviewers. Mandatory delegate authentication ensures high scholarly rigor and verified indexing in official proceedings.
            </p>
          </div>
        </div>

        {/* Section 1: Conference Chairs */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-2xl font-bold font-display text-foreground flex items-center gap-2.5">
              <Award className="size-5 text-brand-lime" />
              <span>Conference Chairs</span>
            </h2>
            {conferenceChairs.length > 0 && (
              <span className="text-xs font-mono font-bold text-brand-lime">
                {conferenceChairs.length} Chair{conferenceChairs.length > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {loadingMembers ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              Loading Conference Chairs...
            </div>
          ) : conferenceChairs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
              <Award className="w-7 h-7 text-brand-lime/70 mx-auto mb-2" />
              <p className="text-sm font-semibold text-foreground">
                Conference Chairs will be announced soon
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Leadership appointments for E4S 2027 will appear here once published by the Secretariat.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {conferenceChairs.map((member) => (
                <MemberCard key={member.id} member={member} />
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Steering Committee */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-2xl font-bold font-display text-foreground flex items-center gap-2.5">
              <Users className="size-5 text-brand-lime" />
              <span>Steering Committee</span>
            </h2>
            {steeringCommittee.length > 0 && (
              <span className="text-xs font-mono font-bold text-brand-lime">
                {steeringCommittee.length} Member{steeringCommittee.length > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {loadingMembers ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              Loading Steering Committee...
            </div>
          ) : steeringCommittee.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
              <Users className="w-7 h-7 text-brand-lime/70 mx-auto mb-2" />
              <p className="text-sm font-semibold text-foreground">
                Steering Committee members will be announced soon
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Committee roster for E4S 2027 will appear here once published by the Secretariat.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {steeringCommittee.map((member) => (
                <MemberCard key={member.id} member={member} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
