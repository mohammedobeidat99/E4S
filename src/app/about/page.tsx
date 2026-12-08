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
  X,
} from "lucide-react";
import { settingsService } from "@/services/settingsService";
import { ConferenceSettings } from "@/types/settings";
import {
  committeeService,
  CommitteeMember,
} from "@/services/committeeService";

function MemberCard({
  member,
  onSelect,
}: {
  member: CommitteeMember;
  onSelect: (m: CommitteeMember) => void;
}) {
  const initials = member.name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="group rounded-xl border border-border bg-card overflow-hidden flex flex-col justify-between hover:border-brand-lime/40 transition-all duration-300 hover:-translate-y-1 shadow-sm">
      <div>
        {/* Large Keynote-Style Portrait Header */}
        <div className="relative h-64 w-full bg-muted overflow-hidden">
          {member.photoUrl ? (
            <img
              src={member.photoUrl}
              alt={member.name}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-brand-lime/10 flex items-center justify-center text-brand-lime font-display font-black text-4xl">
              {initials}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />

          {member.roleTitle && (
            <div className="absolute top-3 start-3 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-gradient text-ink-void shadow-sm">
              {member.roleTitle}
            </div>
          )}
        </div>

        {/* Member Details */}
        <div className="p-5">
          <h3 className="text-base font-bold text-foreground leading-snug">
            {member.name}
          </h3>

          {member.roleTitle && (
            <p className="text-xs text-brand-emerald font-semibold mt-0.5">
              {member.roleTitle}
            </p>
          )}

          <div className="mt-2 space-y-1 text-[11px] text-muted-foreground">
            <p className="flex items-start gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-muted-foreground/70 shrink-0 mt-0.5" />
              <span className="line-clamp-2">{member.affiliation}</span>
            </p>
            {member.country && (
              <p className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-muted-foreground/70 shrink-0" />
                <span className="truncate">{member.country}</span>
              </p>
            )}
          </div>

          {member.bio && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs text-foreground/85 leading-relaxed line-clamp-3">
                {member.bio}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="p-5 pt-0 space-y-3">
        {(member.email || member.linkedinUrl) && (
          <div className="flex items-center gap-3 text-xs">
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
                <span>LinkedIn</span>
              </a>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => onSelect(member)}
          className="w-full py-2 rounded-lg border border-border hover:border-brand-lime bg-muted/40 hover:bg-brand-lime/10 text-xs font-semibold text-foreground hover:text-brand-lime transition-all"
        >
          View Full Profile
        </button>
      </div>
    </div>
  );
}

export default function AboutPage() {
  const { isRtl } = useI18n();
  const [settings, setSettings] = useState<ConferenceSettings | null>(null);
  const [members, setMembers] = useState<CommitteeMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [activeMember, setActiveMember] = useState<CommitteeMember | null>(null);

  useEffect(() => {
    settingsService.getSettings().then(setSettings).catch(() => {});
    const unsub = committeeService.subscribe((list) => {
      setMembers(list);
      setLoadingMembers(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeMember) {
        setActiveMember(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeMember]);

  const confName = isRtl
    ? settings?.nameAr || "مؤتمر E4S الدولي 2027"
    : settings?.nameEn || "E4S International Conference 2027";

  const foundersAndSponsors = members.filter(
    (m) => m.section === "founder_executive_sponsor"
  );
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

        {/* Section 0: Founder and Executive Sponsor */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-2xl font-bold font-display text-foreground flex items-center gap-2.5">
              <Award className="size-5 text-brand-lime" />
              <span>Founder and Executive Sponsor</span>
            </h2>
            {foundersAndSponsors.length > 0 && (
              <span className="text-xs font-mono font-bold text-brand-lime">
                {foundersAndSponsors.length} Member{foundersAndSponsors.length > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {loadingMembers ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              Loading Founder and Executive Sponsor...
            </div>
          ) : foundersAndSponsors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
              <Award className="w-7 h-7 text-brand-lime/70 mx-auto mb-2" />
              <p className="text-sm font-semibold text-foreground">
                Founder and Executive Sponsor will be announced soon
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Leadership profiles for E4S 2027 will appear here once published by the Secretariat.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {foundersAndSponsors.map((member) => (
                <MemberCard
                  key={member.id}
                  member={member}
                  onSelect={setActiveMember}
                />
              ))}
            </div>
          )}
        </section>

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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {conferenceChairs.map((member) => (
                <MemberCard
                  key={member.id}
                  member={member}
                  onSelect={setActiveMember}
                />
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Steering Committee */}
        <section id="committee" className="space-y-6">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {steeringCommittee.map((member) => (
                <MemberCard
                  key={member.id}
                  member={member}
                  onSelect={setActiveMember}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Member Detail Modal (matches Keynote Speaker Modal) */}
      {activeMember && (
        <div
          onClick={() => setActiveMember(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-2xl rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
          >
            <button
              type="button"
              onClick={() => setActiveMember(null)}
              className="absolute top-4 end-4 p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-border">
              <div className="w-28 h-28 rounded-2xl overflow-hidden shrink-0 border border-border bg-muted">
                {activeMember.photoUrl ? (
                  <img
                    src={activeMember.photoUrl}
                    alt={activeMember.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full bg-brand-lime/10 flex items-center justify-center text-brand-lime font-display font-black text-2xl">
                    {activeMember.name
                      .split(" ")
                      .filter(Boolean)
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </div>
                )}
              </div>

              <div className="text-center sm:text-start flex-1">
                <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-gradient text-ink-void mb-1.5">
                  {activeMember.roleTitle}
                </span>
                <h3 className="text-xl font-black text-foreground">
                  {activeMember.name}
                </h3>
                <p className="text-xs text-brand-emerald font-semibold mt-0.5">
                  {activeMember.section === "founder_executive_sponsor"
                    ? "Founder and Executive Sponsor"
                    : activeMember.section === "conference_chairs"
                    ? "Conference Chair"
                    : "Steering Committee"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {activeMember.affiliation}
                  {activeMember.country ? ` • ${activeMember.country}` : ""}
                </p>

                {(activeMember.linkedinUrl || activeMember.email) && (
                  <div className="flex items-center justify-center sm:justify-start gap-4 mt-3">
                    {activeMember.linkedinUrl && (
                      <a
                        href={activeMember.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-muted-foreground hover:text-brand-emerald flex items-center gap-1 transition-colors"
                      >
                        <Linkedin className="w-3.5 h-3.5" />
                        <span>LinkedIn</span>
                      </a>
                    )}
                    {activeMember.email && (
                      <a
                        href={`mailto:${activeMember.email}`}
                        className="text-xs text-muted-foreground hover:text-brand-lime flex items-center gap-1 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{activeMember.email}</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {activeMember.bio && (
              <div className="mt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-lime mb-2">
                  Biography &amp; Leadership Profile
                </h4>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                  {activeMember.bio}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
