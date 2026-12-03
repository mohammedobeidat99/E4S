"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { userService } from "@/services/userService";
import { paperService } from "@/services/paperService";
import { auditService } from "@/services/auditService";
import { UserProfile } from "@/types/user";
import { Paper } from "@/types/paper";
import {
  Users,
  Mail,
  UserPlus,
  CheckCircle2,
  X,
  Building2,
  BookOpen,
  User,
  Sparkles,
  Search,
  Filter,
  Layers,
} from "lucide-react";
import { getFirebaseFirestore } from "@/services/firebase/app";
import { doc, setDoc } from "firebase/firestore";

const TRACK_META: Record<string, { label: string; cls: string }> = {
  energy: {
    label: "Energy",
    cls: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  },
  engineering: {
    label: "Engineering",
    cls: "bg-sky-500/15 text-sky-500 border-sky-500/30",
  },
  environment: {
    label: "Environment",
    cls: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  },
  sustainability: {
    label: "Sustainability",
    cls: "bg-lime-500/15 text-lime-500 border-lime-500/30",
  },
};

function getReviewerTracks(rev: UserProfile): string[] {
  const tracks = Array.isArray(rev.assignedTracks) ? rev.assignedTracks : [];
  if (tracks.length > 0) return tracks;
  const dep = (rev.department || "").trim().toLowerCase();
  if (dep && TRACK_META[dep]) return [dep];
  return [];
}

export default function AdminReviewersPage() {
  const { isRtl } = useI18n();
  const [reviewers, setReviewers] = useState<UserProfile[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState<string>("all");

  // Invite modal
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteTrack, setInviteTrack] = useState("energy");
  const [inviteAffiliation, setInviteAffiliation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const uRes = await userService.listUsers({ role: "reviewer", limit: 200 });
      setReviewers(uRes.users);

      const pRes = await paperService.listPapers({ limit: 200 });
      setPapers(pRes.papers);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const db = getFirebaseFirestore();
      const existingUser = (await userService.listUsers({ limit: 200 })).users.find(
        (u) => u.email.toLowerCase() === inviteEmail.toLowerCase()
      );

      if (existingUser) {
        await userService.updateUserRole(existingUser.id, "reviewer");
      } else if (db) {
        const newUid = `usr-rev-${Date.now().toString(36)}`;
        await setDoc(doc(db, "users", newUid), {
          id: newUid,
          email: inviteEmail.trim().toLowerCase(),
          fullName: inviteName.trim(),
          institution: inviteAffiliation.trim() || "Independent Scholar",
          countryOfResidence: "United States",
          role: "reviewer",
          roles: ["reviewer"],
          primaryRole: "reviewer",
          verificationStatus: "approved",
          assignedTracks: [inviteTrack],
          track: inviteTrack,
          department: inviteTrack.toUpperCase(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }

      await auditService.logAction({
        action: "reviewer_invited",
        actorId: "usr-admin",
        actorName: "E4S Conference Directorate",
        actorRole: "admin",
        targetId: inviteEmail,
        targetName: inviteName,
        targetType: "user",
        details: { track: inviteTrack },
      });

      setInviteOpen(false);
      setInviteEmail("");
      setInviteName("");
      setInviteAffiliation("");
      await loadData();
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredReviewers = reviewers.filter((rev) => {
    const revTracks = getReviewerTracks(rev);
    if (trackFilter !== "all" && !revTracks.includes(trackFilter)) {
      return false;
    }
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      rev.fullName.toLowerCase().includes(q) ||
      rev.email.toLowerCase().includes(q) ||
      (rev.institution || "").toLowerCase().includes(q) ||
      (rev.countryOfResidence || "").toLowerCase().includes(q) ||
      revTracks.some((tr) => tr.includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            Peer Reviewers &amp; Editorial Board
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage domain experts, track assignments, and review workloads
          </p>
        </div>

        <button
          onClick={() => setInviteOpen(true)}
          className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 text-white hover:bg-amber-600 transition-all flex items-center gap-1.5 shadow-sm"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Invite Reviewer</span>
        </button>
      </div>

      {/* Search & Track Filter Toolbar */}
      <div className="p-4 rounded-xl border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reviewer, email, university, track..."
            className="w-full ps-9 pe-4 py-1.5 rounded-lg border border-border bg-muted text-foreground text-xs focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-muted-foreground" />
            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-border bg-muted text-foreground text-xs font-semibold focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Tracks</option>
              <option value="energy">Energy</option>
              <option value="engineering">Engineering</option>
              <option value="environment">Environment</option>
              <option value="sustainability">Sustainability</option>
            </select>
          </div>
          <span className="text-muted-foreground">
            Showing <strong className="text-foreground">{filteredReviewers.length}</strong> of{" "}
            {reviewers.length} reviewers
          </span>
        </div>
      </div>

      {/* Reviewers List Table (matching Users & ID Verification layout) */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-muted-foreground font-semibold">
                <th className="py-3.5 px-4 text-start">Reviewer</th>
                <th className="py-3.5 px-4 text-start">Affiliation &amp; Country</th>
                <th className="py-3.5 px-4 text-start">Tracks</th>
                <th className="py-3.5 px-4 text-start">Workload</th>
                <th className="py-3.5 px-4 text-start">Status</th>
                <th className="py-3.5 px-4 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-muted-foreground">
                    <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading reviewers pool...
                  </td>
                </tr>
              ) : filteredReviewers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-semibold text-foreground">No reviewers matched your criteria</p>
                    <p className="text-[11px] mt-1">
                      Invite reviewers individually or bulk-import them from Users &amp; ID Verification.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredReviewers.map((rev) => {
                  const assignedCount = papers.filter((p) =>
                    p.assignedReviewerIds?.includes(rev.id)
                  ).length;
                  const revTracks = getReviewerTracks(rev);

                  return (
                    <tr key={rev.id} className="hover:bg-muted/40 transition-colors">
                      {/* Reviewer Name & Email */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-500 font-bold flex items-center justify-center shrink-0">
                            {(rev.fullName || "R")[0].toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-foreground block">
                              {rev.fullName}
                            </span>
                            <span className="text-[11px] text-muted-foreground font-mono block">
                              {rev.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Affiliation & Country */}
                      <td className="py-3.5 px-4">
                        <span className="text-foreground font-medium block truncate max-w-[220px]">
                          {rev.institution || "—"}
                        </span>
                        <span className="text-[11px] text-muted-foreground block">
                          {rev.countryOfResidence || "—"}
                        </span>
                      </td>

                      {/* Assigned Tracks */}
                      <td className="py-3.5 px-4">
                        {revTracks.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {revTracks.map((tr) => {
                              const meta = TRACK_META[tr] || {
                                label: tr,
                                cls: "bg-muted text-foreground border-border",
                              };
                              return (
                                <span
                                  key={tr}
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${meta.cls}`}
                                >
                                  <Layers className="w-2.5 h-2.5" />
                                  {meta.label}
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="text-[11px] text-muted-foreground italic">
                            Not assigned
                          </span>
                        )}
                      </td>

                      {/* Workload */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-foreground">
                          {assignedCount}
                        </span>{" "}
                        <span className="text-muted-foreground">
                          {assignedCount === 1 ? "Paper" : "Papers"}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/25">
                          Active Reviewer
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-end">
                        <a
                          href={`mailto:${rev.email}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border hover:border-amber-500 bg-card hover:bg-amber-500/10 text-foreground hover:text-amber-500 font-semibold text-xs transition-all"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Contact</span>
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>Total Reviewers: {reviewers.length}</span>
          <span>Double-blind peer review pool synced with Firestore</span>
        </div>
      </div>

      {/* Invite Reviewer Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-2xl text-foreground">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center shrink-0">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-display text-foreground">
                    Invite Peer Reviewer to Board
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Enroll an accredited academic scholar to evaluate submitted manuscripts
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleInvite} className="mt-5 space-y-4 text-xs">
              <div>
                <label className="block text-foreground font-semibold mb-1.5">
                  Scholar Full Name &amp; Academic Title
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="e.g. Prof. / Dr. Jane Smith"
                    className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground/60 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-foreground font-semibold mb-1.5">
                  Official Academic Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="scholar@university.edu"
                    className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground/60 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-foreground font-semibold mb-1.5">
                  Academic Affiliation / University
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={inviteAffiliation}
                    onChange={(e) => setInviteAffiliation(e.target.value)}
                    placeholder="North Carolina A&T State University"
                    className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground/60 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-foreground font-semibold mb-1.5">
                  Primary Track Assignment
                </label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={inviteTrack}
                    onChange={(e) => setInviteTrack(e.target.value)}
                    className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                  >
                    <option value="energy">Track 1: Energy &amp; Clean Technologies</option>
                    <option value="engineering">Track 2: Engineering &amp; Smart Infrastructure</option>
                    <option value="environment">Track 3: Environmental Stewardship</option>
                    <option value="sustainability">Track 4: Sustainability &amp; Circular Economy</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[11px] flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  Reviewer profile will be auto-approved, assigned to double-blind pool, and granted rubric access.
                </span>
              </div>

              <div className="pt-4 border-t border-border flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setInviteOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-border bg-muted/50 hover:bg-muted text-foreground font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl font-bold bg-amber-500 text-white hover:bg-amber-600 transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Send Official Invitation</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
