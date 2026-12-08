"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { E4SLogo } from "@/components/brand/E4SLogo";
import {
  Award,
  Download,
  Printer,
  ShieldCheck,
  Lock,
  Plus,
  Trash2,
  Users,
  X,
  CheckCircle2,
  ArrowRight,
  Building2,
} from "lucide-react";
import { AttendeeBadgeContract } from "@/contracts/badges";
import { getBadgeByUserId, issueBadge } from "@/services/badgeService";
import {
  SponsorProfile,
  SPONSOR_TIER_CONFIG,
} from "@/contracts/sponsors";
import { getSponsors, saveSponsor } from "@/services/sponsorService";
import {
  ExhibitorProfile,
  EXHIBITOR_PACKAGES,
  getExhibitorByUser,
  saveExhibitor,
} from "@/services/exhibitorService";

interface TeamMemberBadge {
  fullName: string;
  email: string;
  title?: string;
}

function generateMemberPassId(prefix: string, index: number, seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 9000;
  }
  const num = String(1000 + hash).slice(0, 4);
  return `E4S-2027-${prefix}-${String(index + 1).padStart(2, "0")}-${num}`;
}

function DeterministicQrSvg({ seed }: { seed: string }) {
  // Deterministic 7x7 inner pattern derived from member email/name so every member gets a distinct QR
  const cells: Array<{ x: number; y: number }> = [];
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 7; col++) {
      // Skip corners reserved for finder squares
      if ((row < 2 && col < 2) || (row < 2 && col > 4) || (row > 4 && col < 2)) continue;
      const bit = ((h >>> ((row * 7 + col) % 24)) ^ (row * 3 + col * 5)) & 1;
      if (bit === 1) {
        cells.push({ x: 35 + col * 5, y: 35 + row * 5 });
      }
    }
  }

  return (
    <svg className="w-full h-full text-slate-950" viewBox="0 0 100 100" fill="currentColor">
      {/* Top-Left Finder */}
      <rect x="5" y="5" width="26" height="26" fill="black" />
      <rect x="9" y="9" width="18" height="18" fill="white" />
      <rect x="13" y="13" width="10" height="10" fill="black" />
      {/* Top-Right Finder */}
      <rect x="69" y="5" width="26" height="26" fill="black" />
      <rect x="73" y="9" width="18" height="18" fill="white" />
      <rect x="77" y="13" width="10" height="10" fill="black" />
      {/* Bottom-Left Finder */}
      <rect x="5" y="69" width="26" height="26" fill="black" />
      <rect x="9" y="73" width="18" height="18" fill="white" />
      <rect x="13" y="77" width="10" height="10" fill="black" />
      {/* Timing & Alignment */}
      <rect x="36" y="8" width="5" height="5" />
      <rect x="46" y="8" width="5" height="5" />
      <rect x="56" y="8" width="5" height="5" />
      <rect x="8" y="36" width="5" height="5" />
      <rect x="8" y="46" width="5" height="5" />
      <rect x="8" y="56" width="5" height="5" />
      <rect x="74" y="74" width="14" height="14" fill="black" />
      <rect x="78" y="78" width="6" height="6" fill="white" />
      <rect x="80" y="80" width="2" height="2" fill="black" />
      {/* Deterministic Data Cells */}
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width="4.5" height="4.5" />
      ))}
    </svg>
  );
}

function OfficialBadgeCard({
  fullName,
  title,
  organization,
  email,
  roleRibbon,
  tierLabel,
  passId,
  compact = false,
}: {
  fullName: string;
  title?: string;
  organization: string;
  email?: string;
  roleRibbon: string;
  tierLabel?: string;
  passId: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`rounded-3xl border border-white/20 bg-gradient-to-b from-[#141c2e] via-[#0b0f19] to-[#141c2e] text-center shadow-2xl relative overflow-hidden print:border-black print:text-black print:bg-white ${
        compact ? "p-5" : "w-full max-w-sm mx-auto p-7"
      }`}
    >
      {/* Lanyard slot */}
      <div
        className={`rounded-full bg-white/20 mx-auto border border-white/30 print:hidden ${
          compact ? "w-10 h-2 mb-4" : "w-14 h-2.5 mb-6"
        }`}
      />
      {/* Top gradient bar */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-brand-lime via-brand-emerald to-brand-lime" />

      {/* Branding */}
      <div className={`flex flex-col items-center gap-1.5 ${compact ? "mb-4" : "mb-5"}`}>
        <E4SLogo size={compact ? "sm" : "md"} />
        <div className="text-[9px] uppercase font-mono tracking-widest text-brand-lime font-bold">
          Ideas &nbsp; Innovation &nbsp; Impact
        </div>
        <div className="text-[9px] text-gray-400">
          North Carolina A&amp;T State University | June 15–16, 2027
        </div>
      </div>

      {/* Ribbon */}
      <div className="inline-block px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-brand-lime text-[#0b0f19] mb-3 shadow-sm">
        {roleRibbon}
      </div>

      {/* Member Info */}
      <h2
        className={`font-black font-display text-white tracking-tight truncate ${
          compact ? "text-base" : "text-xl sm:text-2xl"
        }`}
      >
        {fullName}
      </h2>
      {title && (
        <p className="text-xs text-brand-lime/90 font-semibold mt-0.5 truncate">
          {title}
        </p>
      )}
      <p className="text-xs text-brand-emerald font-medium mt-0.5 truncate">
        {organization}
      </p>
      {tierLabel && (
        <p className="text-[10px] text-gray-400 mt-0.5 uppercase tracking-wide font-mono">
          {tierLabel}
        </p>
      )}
      {email && !compact && (
        <p className="text-[11px] text-gray-400 mt-1 truncate font-mono">{email}</p>
      )}

      {/* QR Code */}
      <div
        className={`rounded-2xl bg-white inline-block shadow-inner ${
          compact ? "my-4 p-2.5" : "my-5 p-4"
        }`}
      >
        <div
          className={`flex items-center justify-center border-2 border-slate-900 rounded-lg p-1.5 bg-slate-50 ${
            compact ? "w-24 h-24" : "w-36 h-36"
          }`}
        >
          <DeterministicQrSvg seed={`${passId}-${email || fullName}`} />
        </div>
      </div>

      {/* Pass ID */}
      <div className="font-mono text-[10px] text-gray-300 tracking-wider">
        ID: <span className="text-brand-lime font-bold">{passId}</span>
      </div>

      <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-gray-400">
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-emerald" />
          <span>Verified Access</span>
        </span>
        <span>All Sessions &amp; Expo</span>
      </div>
    </div>
  );
}

export default function BadgeAndCertificatePage() {
  const { user, role, isVerified } = useAuth();
  const activeRole = (role || user?.role || "author") as string;
  const isSponsor = activeRole === "sponsor";
  const isExhibitor = activeRole === "exhibitor";
  const isOrgRole = isSponsor || isExhibitor;

  // Standard delegate badge state
  const [activeTab, setActiveTab] = useState<"badge" | "certificate">("badge");
  const [badge, setBadge] = useState<AttendeeBadgeContract | null>(null);
  const [loading, setLoading] = useState(true);

  // Sponsor / Exhibitor Team Passes state
  const [sponsor, setSponsor] = useState<SponsorProfile | null>(null);
  const [exhibitor, setExhibitor] = useState<ExhibitorProfile | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMember, setNewMember] = useState<TeamMemberBadge>({
    fullName: "",
    email: "",
    title: "",
  });
  const [isSavingMember, setIsSavingMember] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        if (isSponsor) {
          const allSponsors = await getSponsors();
          const found =
            allSponsors.find(
              (s) => s.contactEmail?.toLowerCase() === user.email.toLowerCase()
            ) || null;
          setSponsor(found);
        } else if (isExhibitor) {
          const found = await getExhibitorByUser(user.id, user.email);
          setExhibitor(found);
        } else {
          let currentBadge = await getBadgeByUserId(user.id);
          if (!currentBadge && isVerified) {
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
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, isVerified, isSponsor, isExhibitor]);

  const handlePrint = () => {
    window.print();
  };

  // =========================================================================
  // SPONSOR & EXHIBITOR TEAM PASSES & BADGES VIEW
  // =========================================================================
  if (isOrgRole) {
    const teamMembers: TeamMemberBadge[] = isSponsor
      ? sponsor?.allocatedBadges || []
      : exhibitor?.allocatedBadges || [];

    const sponsorTierCfg = sponsor ? SPONSOR_TIER_CONFIG[sponsor.tier] : null;
    const exhibitorPkg = exhibitor
      ? EXHIBITOR_PACKAGES.find((p) => p.id === exhibitor.packageId) || null
      : null;

    const maxPasses = isSponsor
      ? sponsorTierCfg?.delegatePasses || 0
      : exhibitorPkg?.passLimit || 0;

    const hasActivePackage = Boolean(isSponsor ? sponsor : exhibitor);
    const orgName = isSponsor
      ? sponsor?.companyName || user?.sponsorDetails?.organizationName || user?.institution || "Organization"
      : exhibitor?.companyName || user?.exhibitorDetails?.companyName || user?.institution || "Company";

    const tierLabel = isSponsor
      ? sponsorTierCfg?.titleEn || "Corporate Sponsor"
      : exhibitorPkg?.title || "Conference Exhibitor";

    const roleRibbon = isSponsor ? "CORPORATE SPONSOR" : "CONFERENCE EXHIBITOR";
    const passPrefix = isSponsor ? "SPN" : "EXH";

    const safeSelectedIdx =
      selectedIdx >= 0 && selectedIdx < teamMembers.length ? selectedIdx : 0;
    const activeMember = teamMembers[safeSelectedIdx] || null;

    const handleAddMember = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user || !newMember.fullName.trim() || !newMember.email.trim()) return;
      setIsSavingMember(true);
      setErrorNotice(null);
      setNotice(null);

      try {
        const entry = {
          fullName: newMember.fullName.trim(),
          email: newMember.email.trim(),
          title: (newMember.title || "").trim() || (isSponsor ? "Sponsor Delegate" : "Booth Staff"),
        };

        if (isSponsor && sponsor) {
          const nextList = [...(sponsor.allocatedBadges || []), entry];
          const updated: SponsorProfile = {
            ...sponsor,
            allocatedBadges: nextList,
            updatedAt: new Date().toISOString(),
          };
          await saveSponsor(updated, user.id);
          setSponsor(updated);
          setSelectedIdx(nextList.length - 1);
        } else if (isExhibitor && exhibitor) {
          const nextList = [...(exhibitor.allocatedBadges || []), entry];
          const updated: ExhibitorProfile = {
            ...exhibitor,
            allocatedBadges: nextList,
            updatedAt: new Date().toISOString(),
          };
          await saveExhibitor(updated, user.id);
          setExhibitor(updated);
          setSelectedIdx(nextList.length - 1);
        }

        setNewMember({ fullName: "", email: "", title: "" });
        setShowAddModal(false);
        setNotice(`Pass & badge issued for ${entry.fullName}!`);
        setTimeout(() => setNotice(null), 4000);
      } catch (err: any) {
        setErrorNotice(err?.message || "Failed to add team member. Please try again.");
      } finally {
        setIsSavingMember(false);
      }
    };

    const handleRemoveMember = async (index: number) => {
      if (!user) return;
      const target = teamMembers[index];
      if (!confirm(`Remove pass and revoke badge for ${target?.fullName || "this member"}?`)) {
        return;
      }
      setErrorNotice(null);
      try {
        if (isSponsor && sponsor) {
          const nextList = (sponsor.allocatedBadges || []).filter((_, i) => i !== index);
          const updated: SponsorProfile = {
            ...sponsor,
            allocatedBadges: nextList,
            updatedAt: new Date().toISOString(),
          };
          await saveSponsor(updated, user.id);
          setSponsor(updated);
          setSelectedIdx((prev) => Math.max(0, Math.min(prev, nextList.length - 1)));
        } else if (isExhibitor && exhibitor) {
          const nextList = (exhibitor.allocatedBadges || []).filter((_, i) => i !== index);
          const updated: ExhibitorProfile = {
            ...exhibitor,
            allocatedBadges: nextList,
            updatedAt: new Date().toISOString(),
          };
          await saveExhibitor(updated, user.id);
          setExhibitor(updated);
          setSelectedIdx((prev) => Math.max(0, Math.min(prev, nextList.length - 1)));
        }
      } catch (err: any) {
        setErrorNotice(err?.message || "Failed to remove team member.");
      }
    };

    if (loading) {
      return (
        <div className="py-16 text-center text-xs text-muted-foreground">
          Loading team passes &amp; badges...
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border print:hidden">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/25 text-brand-lime text-xs font-bold mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>{orgName} • {tierLabel}</span>
            </div>
            <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
              <Award className="w-6 h-6 text-brand-lime" />
              <span>{isSponsor ? "Team Passes & Badges" : "Exhibitor Passes & Badges"}</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Add your {isSponsor ? "delegation members" : "booth staff"} below — each member automatically receives their own printable E4S 2027 conference badge &amp; QR pass.
            </p>
          </div>

          {hasActivePackage && teamMembers.length < maxPasses && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-lime hover:opacity-95 text-ink-void font-bold text-xs shadow-sm transition-all shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add Member</span>
            </button>
          )}
        </div>

        {notice && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2 print:hidden">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {errorNotice && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold print:hidden">
            {errorNotice}
          </div>
        )}

        {!hasActivePackage ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center space-y-4">
            <Users className="w-10 h-10 text-brand-lime/70 mx-auto" />
            <div>
              <h2 className="text-base font-bold text-foreground">
                No Active {isSponsor ? "Sponsorship" : "Exhibitor"} Package Yet
              </h2>
              <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                Select and activate your {isSponsor ? "sponsorship package" : "exhibitor booth package"} first to unlock your team pass allocation and issue conference badges.
              </p>
            </div>
            <Link
              href={isSponsor ? "/portal/sponsor" : "/portal/exhibitor"}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-lime text-ink-void font-bold text-xs shadow-sm hover:opacity-95 transition-all"
            >
              <span>Choose {isSponsor ? "Sponsorship" : "Exhibitor"} Package</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <>
            {/* Pass Quota Summary Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
              <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                <span className="text-[11px] font-semibold text-muted-foreground block">
                  Allocated Passes
                </span>
                <div className="text-2xl font-black text-foreground mt-1 font-mono">
                  {teamMembers.length} / {maxPasses}
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                <span className="text-[11px] font-semibold text-muted-foreground block">
                  Remaining Slots
                </span>
                <div className="text-2xl font-black text-brand-lime mt-1 font-mono">
                  {Math.max(0, maxPasses - teamMembers.length)}
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                <span className="text-[11px] font-semibold text-muted-foreground block">
                  Active Package
                </span>
                <div className="text-base font-bold text-foreground mt-1.5 truncate">
                  {tierLabel}
                </div>
              </div>
            </div>

            {/* Main 2-Column Workspace: Left = Team Members List, Right = Active Member Badge Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Delegation / Staff Members List */}
              <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4 text-xs print:hidden">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <Users className="w-4 h-4 text-brand-lime" />
                    <span>{isSponsor ? "Delegation Passes" : "Booth Staff Passes"}</span>
                  </h2>
                  {teamMembers.length < maxPasses && (
                    <button
                      type="button"
                      onClick={() => setShowAddModal(true)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-lime text-ink-void font-bold hover:opacity-95 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Member</span>
                    </button>
                  )}
                </div>

                {teamMembers.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground space-y-2">
                    <p>No team members added yet.</p>
                    <p className="text-[11px]">
                      Click <strong>+ Add Member</strong> to issue a conference badge.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {teamMembers.map((member, idx) => {
                      const isSelected = idx === safeSelectedIdx;
                      const passId = generateMemberPassId(
                        passPrefix,
                        idx,
                        `${member.email}-${member.fullName}`
                      );
                      return (
                        <div
                          key={`${member.email}-${idx}`}
                          onClick={() => setSelectedIdx(idx)}
                          className={`p-3.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                            isSelected
                              ? "border-brand-lime bg-brand-lime/10 ring-1 ring-brand-lime/30"
                              : "border-border bg-muted/30 hover:border-brand-lime/40"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-foreground truncate">
                                {member.fullName}
                              </span>
                              {isSelected && (
                                <span className="px-1.5 py-0.5 rounded bg-brand-lime text-ink-void text-[9px] font-bold uppercase shrink-0">
                                  Viewing Badge
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-muted-foreground block truncate mt-0.5">
                              {member.title} • {member.email}
                            </span>
                            <span className="text-[10px] font-mono text-brand-emerald block mt-0.5">
                              {passId}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveMember(idx);
                            }}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 shrink-0"
                            title="Remove member & revoke pass"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Live Official Badge Preview for Selected Member */}
              <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
                {activeMember ? (
                  <div className="flex flex-col items-center">
                    <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-6 border-b border-border print:hidden">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-brand-lime tracking-wider">
                          Selected Member Badge
                        </span>
                        <h3 className="text-base font-bold text-foreground">
                          {activeMember.fullName}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handlePrint}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold border border-border bg-background hover:border-brand-lime text-foreground transition-all flex items-center gap-1.5"
                        >
                          <Printer className="w-3.5 h-3.5 text-brand-lime" />
                          <span>Print Badge</span>
                        </button>
                        <button
                          type="button"
                          onClick={handlePrint}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-brand-lime text-ink-void hover:opacity-95 transition-all flex items-center gap-1.5 shadow-sm"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download PDF</span>
                        </button>
                      </div>
                    </div>

                    <OfficialBadgeCard
                      fullName={activeMember.fullName}
                      title={activeMember.title}
                      organization={orgName}
                      email={activeMember.email}
                      roleRibbon={roleRibbon}
                      tierLabel={tierLabel}
                      passId={generateMemberPassId(
                        passPrefix,
                        safeSelectedIdx,
                        `${activeMember.email}-${activeMember.fullName}`
                      )}
                    />
                  </div>
                ) : (
                  <div className="py-16 text-center text-xs text-muted-foreground">
                    Add a team member to generate and preview their official conference badge.
                  </div>
                )}
              </div>
            </div>

            {/* All Issued Team Badges Gallery */}
            {teamMembers.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-border print:hidden">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <Award className="w-4 h-4 text-brand-lime" />
                    <span>All Issued Team Badges ({teamMembers.length})</span>
                  </h2>
                  <span className="text-[11px] text-muted-foreground">
                    Click any badge to print or download
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {teamMembers.map((member, idx) => {
                    const passId = generateMemberPassId(
                      passPrefix,
                      idx,
                      `${member.email}-${member.fullName}`
                    );
                    const isSelected = idx === safeSelectedIdx;
                    return (
                      <div
                        key={`gallery-${member.email}-${idx}`}
                        onClick={() => {
                          setSelectedIdx(idx);
                          window.scrollTo({ top: 180, behavior: "smooth" });
                        }}
                        className={`cursor-pointer rounded-3xl p-1 transition-all ${
                          isSelected
                            ? "ring-2 ring-brand-lime"
                            : "hover:ring-1 hover:ring-brand-lime/50"
                        }`}
                      >
                        <OfficialBadgeCard
                          fullName={member.fullName}
                          title={member.title}
                          organization={orgName}
                          roleRibbon={roleRibbon}
                          tierLabel={tierLabel}
                          passId={passId}
                          compact
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* Add Member Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4 text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h3 className="text-sm font-bold text-foreground">
                  {isSponsor ? "Add Sponsor Delegation Member" : "Add Exhibitor Staff Member"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-1 rounded-lg hover:bg-muted text-muted-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddMember} className="space-y-3">
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newMember.fullName}
                    onChange={(e) =>
                      setNewMember({ ...newMember, fullName: e.target.value })
                    }
                    placeholder="e.g. Jane Doe"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={newMember.email}
                    onChange={(e) =>
                      setNewMember({ ...newMember, email: e.target.value })
                    }
                    placeholder="member@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-1">
                    Job Title / Role
                  </label>
                  <input
                    type="text"
                    value={newMember.title || ""}
                    onChange={(e) =>
                      setNewMember({ ...newMember, title: e.target.value })
                    }
                    placeholder="e.g. VP Engineering / Product Specialist"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-xl border border-border text-muted-foreground hover:text-foreground font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingMember}
                    className="px-5 py-2 rounded-xl bg-brand-lime text-ink-void font-bold hover:opacity-95 disabled:opacity-50"
                  >
                    {isSavingMember ? "Issuing Badge..." : "Add Member & Issue Badge"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // STANDARD DELEGATE / AUTHOR / REVIEWER / SPEAKER BADGE & CERTIFICATE VIEW
  // =========================================================================
  if (!isVerified) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 sm:p-12 text-center max-w-xl mx-auto shadow-lg">
        <Lock className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold font-display text-foreground">
          Badge &amp; Certificate Locked
        </h2>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          Official attendance passes with verifiable QR tokens and certificates are unlocked upon admin credential verification.
        </p>
      </div>
    );
  }

  const delegateId = badge?.badgeId || "E4S-2027-D-1042";
  const fullName = badge?.fullName || user?.fullName || "Conference Delegate";
  const institution =
    badge?.institution || user?.institution || "North Carolina A&T State University";
  const roleTitle = badge?.category?.toUpperCase() || "DELEGATE";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border print:hidden">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
            <Award className="w-6 h-6 text-brand-lime" />
            <span>Delegate Pass &amp; Attendance Certificate</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            E4S International Conference 2027 — North Carolina A&amp;T State University (June 15–16, 2027)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("badge")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "badge"
                ? "bg-brand-lime text-ink-void font-bold shadow-sm"
                : "border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            Conference Pass
          </button>
          <button
            onClick={() => setActiveTab("certificate")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "certificate"
                ? "bg-brand-emerald text-white font-bold shadow-sm"
                : "border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            Attendance Certificate
          </button>
        </div>
      </div>

      {activeTab === "badge" ? (
        <div className="flex flex-col items-center justify-center py-6">
          <div className="mb-6 flex gap-3 print:hidden">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-card hover:bg-muted border border-border text-foreground transition-all flex items-center gap-2"
            >
              <Printer className="w-3.5 h-3.5 text-brand-lime" />
              <span>Print Badge</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-lime text-ink-void hover:opacity-95 transition-all flex items-center gap-2 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF Pass</span>
            </button>
          </div>

          <OfficialBadgeCard
            fullName={fullName}
            organization={institution}
            email={user?.email}
            roleRibbon={roleTitle}
            tierLabel={badge?.trackAffiliation ? `Track: ${badge.trackAffiliation}` : undefined}
            passId={delegateId}
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-6">
          <div className="mb-6 flex gap-3 print:hidden">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-card hover:bg-muted border border-border text-foreground transition-all flex items-center gap-2"
            >
              <Printer className="w-3.5 h-3.5 text-brand-emerald" />
              <span>Print Certificate</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-emerald text-white hover:opacity-95 transition-all flex items-center gap-2 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF Certificate</span>
            </button>
          </div>

          <div className="w-full max-w-3xl rounded-3xl border-4 border-double border-brand-emerald/40 bg-gradient-to-b from-[#141c2e] via-[#0b0f19] to-[#141c2e] p-10 sm:p-14 text-center shadow-2xl relative overflow-hidden">
            <div className="flex flex-col items-center gap-2 mb-8">
              <E4SLogo size="lg" />
              <div className="text-xs uppercase tracking-widest text-brand-lime font-bold font-mono mt-2">
                International Conference on Energy, Engineering, and Environment for Sustainability
              </div>
              <div className="text-xs text-gray-400">
                North Carolina A&amp;T State University | Greensboro, NC, USA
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
                has actively participated in the technical sessions, peer-reviewed research discussions, and international sustainability symposia of the E4S International Conference held June 15–16, 2027.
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
