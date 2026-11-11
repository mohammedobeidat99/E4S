"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { userService } from "@/services/userService";
import { paperService } from "@/services/paperService";
import { UserProfile } from "@/types/user";
import { Paper } from "@/types/paper";
import { Users, Mail, UserPlus, CheckCircle2, Star, ShieldCheck, X } from "lucide-react";

export default function AdminReviewersPage() {
  const { isRtl } = useI18n();
  const [reviewers, setReviewers] = useState<UserProfile[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Invite modal
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteTrack, setInviteTrack] = useState("aias");

  useEffect(() => {
    async function load() {
      try {
        const uRes = await userService.listUsers({ role: "reviewer", limit: 50 });
        setReviewers(uRes.users);

        const pRes = await paperService.listPapers({ limit: 100 });
        setPapers(pRes.papers);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Invitation dispatched to ${inviteEmail} for track ${inviteTrack.toUpperCase()}!`);
    setInviteOpen(false);
    setInviteEmail("");
    setInviteName("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            {isRtl ? "هيئة المحكمين العلميين" : "Peer Reviewers & Editorial Board"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isRtl ? "إدارة لجان التحكيم وتوزيع أعباء التقييم حسب المسارات العلمية" : "Manage domain experts, review assignments, and track workloads"}
          </p>
        </div>

        <button
          onClick={() => setInviteOpen(true)}
          className="px-4 py-2 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all flex items-center gap-1.5"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>{isRtl ? "دعوة محكّم جديد" : "Invite Reviewer"}</span>
        </button>
      </div>

      {/* Reviewers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reviewers.map((rev) => {
          const assignedCount = papers.filter((p) => p.assignedReviewerIds?.includes(rev.id)).length;
          return (
            <div
              key={rev.id}
              className="rounded-2xl border border-border bg-ink-surface p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="w-8 h-8 rounded-full bg-brand-emerald/10 text-brand-emerald font-bold flex items-center justify-center text-xs">
                    {rev.fullName[0]}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/5 text-brand-lime border border-border">
                    Active Reviewer
                  </span>
                </div>

                <h3 className="text-base font-bold text-foreground">{rev.fullName}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{rev.institution}</p>
                <p className="text-[11px] text-muted-foreground font-mono mt-0.5">{rev.email}</p>

                <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Workload:</span>
                  <span className="font-bold text-foreground">{assignedCount} Assigned Papers</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border flex justify-end">
                <a
                  href={`mailto:${rev.email}`}
                  className="text-xs font-semibold text-brand-lime hover:underline flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Contact Reviewer</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Invite Reviewer Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md rounded-2xl border border-white/15 bg-ink-surface p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
              <h3 className="text-base font-bold text-foreground">Invite Peer Reviewer</h3>
              <button onClick={() => setInviteOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleInvite} className="space-y-4 text-xs">
              <div>
                <label className="block text-muted-foreground mb-1 font-semibold">Scholar Full Name:</label>
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="Prof. / Dr. Name"
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
                />
              </div>

              <div>
                <label className="block text-muted-foreground mb-1 font-semibold">Academic Email:</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="scholar@university.edu"
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
                />
              </div>

              <div>
                <label className="block text-muted-foreground mb-1 font-semibold">Primary Track Assignment:</label>
                <select
                  value={inviteTrack}
                  onChange={(e) => setInviteTrack(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground"
                >
                  <option value="aias">AIAS (Artificial Intelligence)</option>
                  <option value="ndnc">NDNC (Distributed Networks)</option>
                  <option value="ecps">ECPS (Cyber Security)</option>
                  <option value="cesc">CESC (CleanTech)</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setInviteOpen(false)}
                  className="px-4 py-2 rounded-lg border border-border text-muted-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg font-bold bg-brand-gradient text-ink-void"
                >
                  Send Official Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
