"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { userService } from "@/services/userService";
import { paperService } from "@/services/paperService";
import { auditService } from "@/services/auditService";
import { UserProfile } from "@/types/user";
import { Paper } from "@/types/paper";
import { Users, Mail, UserPlus, CheckCircle2, Star, ShieldCheck, X, Building2, BookOpen, User, Sparkles } from "lucide-react";
import { getFirebaseFirestore } from "@/services/firebase/app";
import { doc, setDoc } from "firebase/firestore";

export default function AdminReviewersPage() {
  const { isRtl } = useI18n();
  const [reviewers, setReviewers] = useState<UserProfile[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
      const uRes = await userService.listUsers({ role: "reviewer", limit: 50 });
      setReviewers(uRes.users);

      const pRes = await paperService.listPapers({ limit: 100 });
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
      const existingUser = (await userService.listUsers({ limit: 100 })).users.find(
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
          country: "United States",
          roles: ["reviewer"],
          primaryRole: "reviewer",
          verificationStatus: "approved",
          assignedTrack: inviteTrack,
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
          className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 text-ink-void hover:bg-amber-400 transition-all flex items-center gap-1.5"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>{isRtl ? "دعوة محكّم جديد" : "Invite Reviewer"}</span>
        </button>
      </div>

      {/* Reviewers Grid or Genuine Empty State */}
      {isLoading ? (
        <div className="py-12 text-center text-muted-foreground text-xs">
          <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          {isRtl ? "جاري تحميل قائمة المحكمين..." : "Loading reviewers pool..."}
        </div>
      ) : reviewers.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center max-w-md mx-auto shadow-sm">
          <Users className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
          <h3 className="text-sm font-bold text-foreground">
            {isRtl ? "لا يوجد محكّمون مسجلون حالياً" : "No Reviewers Enrolled Yet"}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {isRtl
              ? "يمكنك دعوة أعضاء هيئة التدريس والخبراء للانضمام لهيئة تحكيم مؤتمر E4S 2027."
              : "Invite academic faculty and domain experts to join the E4S 2027 review board."}
          </p>
          <button
            onClick={() => setInviteOpen(true)}
            className="mt-4 px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 text-ink-void hover:bg-amber-400 transition-all inline-flex items-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{isRtl ? "دعوة محكّم الآن" : "Invite Reviewer Now"}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviewers.map((rev) => {
            const assignedCount = papers.filter((p) => p.assignedReviewerIds?.includes(rev.id)).length;
            return (
              <div
                key={rev.id}
                className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between shadow-sm"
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
      )}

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
                    {isRtl ? "دعوة محكّم علمي لهيئة المؤتمر" : "Invite Peer Reviewer to Board"}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {isRtl
                      ? "إضافة باحث أو أستاذ جامعي معتمد لتحكيم الأبحاث في مساره التخصصي"
                      : "Enroll an accredited academic scholar to evaluate submitted manuscripts"}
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
                  {isRtl ? "الاسم الكامل واللقب الأكاديمي" : "Scholar Full Name & Academic Title"}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder={isRtl ? "مثال: أ.د. محمد عبيدات" : "e.g. Prof. / Dr. Jane Smith"}
                    className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground/60 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-foreground font-semibold mb-1.5">
                  {isRtl ? "البريد الإلكتروني الأكاديمي الرسمي" : "Official Academic Email"}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder={isRtl ? "scholar@university.edu" : "scholar@university.edu"}
                    className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground/60 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-foreground font-semibold mb-1.5">
                  {isRtl ? "الجامعة أو المؤسسة البحثية" : "Academic Affiliation / University"}
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={inviteAffiliation}
                    onChange={(e) => setInviteAffiliation(e.target.value)}
                    placeholder={isRtl ? "جامعة ولاية كارولاينا الشمالية A&T" : "North Carolina A&T State University"}
                    className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground/60 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-foreground font-semibold mb-1.5">
                  {isRtl ? "المسار العلمي المخصص للتحكيم" : "Primary Track Assignment"}
                </label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={inviteTrack}
                    onChange={(e) => setInviteTrack(e.target.value)}
                    className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                  >
                    <option value="energy">
                      {isRtl ? "المسار 1: الطاقة وتقنيات التحول النظيف" : "Track 1: Energy & Clean Technologies"}
                    </option>
                    <option value="engineering">
                      {isRtl ? "المسار 2: الهندسة والبنية التحتية الذكية" : "Track 2: Engineering & Smart Infrastructure"}
                    </option>
                    <option value="environment">
                      {isRtl ? "المسار 3: حماية البيئة والتغير المناخي" : "Track 3: Environmental Stewardship"}
                    </option>
                    <option value="sustainability">
                      {isRtl ? "المسار 4: الاستدامة والاقتصاد الدائري" : "Track 4: Sustainability & Circular Economy"}
                    </option>
                  </select>
                </div>
              </div>

              {/* Informational Capsule */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[11px] flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {isRtl
                    ? "سيتم اعتماد الحساب تلقائياً وإدراجه في هيئة التحكيم الأعمى وتفعيل لوحة تقييم الأبحاث له."
                    : "Reviewer profile will be auto-approved, assigned to double-blind pool, and granted rubric access."}
                </span>
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-border flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setInviteOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-border bg-muted/50 hover:bg-muted text-foreground font-semibold transition-colors"
                >
                  {isRtl ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl font-bold bg-amber-500 text-ink-void hover:bg-amber-400 transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-ink-void border-t-transparent rounded-full animate-spin" />
                      <span>{isRtl ? "جاري الإرسال..." : "Sending..."}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isRtl ? "إرسال الدعوة الرسمية" : "Send Official Invitation"}</span>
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
