"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { authService, firebaseAuthService } from "@/services/authService";
import { storageService } from "@/services/storageService";
import { getSponsors, saveSponsor } from "@/services/sponsorService";
import { SponsorProfile } from "@/contracts/sponsors";
import {
  getExhibitorByUser,
  saveExhibitor,
  ExhibitorProfile,
} from "@/services/exhibitorService";
import { DocumentType } from "@/types/user";
import {
  User,
  ShieldCheck,
  AlertTriangle,
  Upload,
  Save,
  CheckCircle2,
  FileText,
  Lock,
  Building,
  Globe,
  Mail,
  Phone,
  Calendar,
  Trash2,
  X,
  Image as ImageIcon,
  Video,
  Link2,
} from "lucide-react";

export default function ProfilePage() {
  const { isRtl, t } = useI18n();
  const { user, role, refreshUser } = useAuth();
  const activeRole = (role || user?.role || "author") as string;
  const isOrgRole = activeRole === "sponsor" || activeRole === "exhibitor";
  const isChallengeRole =
    activeRole === "student_competitor" || activeRole === "startup_participant";
  const hideIdVerification = isOrgRole || isChallengeRole;

  // Sponsor / Exhibitor Company Branding Profile state
  const [sponsorRecord, setSponsorRecord] = useState<SponsorProfile | null>(null);
  const [exhibitorRecord, setExhibitorRecord] = useState<ExhibitorProfile | null>(null);
  const [orgName, setOrgName] = useState("");
  const [orgPhone, setOrgPhone] = useState("");
  const [orgWebsite, setOrgWebsite] = useState("");
  const [orgLogoUrl, setOrgLogoUrl] = useState("");
  const [orgBannerUrl, setOrgBannerUrl] = useState("");
  const [orgPromoVideoUrl, setOrgPromoVideoUrl] = useState("");
  const [orgLinkedinUrl, setOrgLinkedinUrl] = useState("");
  const [orgTwitterUrl, setOrgTwitterUrl] = useState("");
  const [orgBio, setOrgBio] = useState("");
  const [uploadingAsset, setUploadingAsset] = useState<"logo" | "banner" | "video" | "challenge_video" | null>(null);
  const [isSavingOrgProfile, setIsSavingOrgProfile] = useState(false);
  const [orgNotice, setOrgNotice] = useState<string | null>(null);
  const [orgError, setOrgError] = useState<string | null>(null);

  // Student / Startup Pitch Video state
  const [challengeVideoUrl, setChallengeVideoUrl] = useState("");
  const [isSavingChallengeVideo, setIsSavingChallengeVideo] = useState(false);
  const [challengeVideoNotice, setChallengeVideoNotice] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [fullNameArabic, setFullNameArabic] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [institution, setInstitution] = useState("");
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  const [academicDegree, setAcademicDegree] = useState("");
  const [orcid, setOrcid] = useState("");
  const [linkedin, setLinkedin] = useState("");

  // Self-Delete Account Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  // ID Document state
  const [docType, setDocType] = useState<DocumentType>("national_id");
  const [docNumber, setDocNumber] = useState("");
  const [docExpiry, setDocExpiry] = useState("");
  const [newFile, setNewFile] = useState<File | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setFullNameArabic(user.fullNameArabic || "");
      setPhoneNumber(user.phoneNumber || "");
      setInstitution(user.institution || "");
      setDepartment(user.department || "");
      setPosition(user.position || "");
      setAcademicDegree(user.academicDegree || "Ph.D.");
      setOrcid(user.orcid || "");
      setLinkedin(user.linkedin || "");
      setChallengeVideoUrl((user as any).pitchVideoUrl || "");

      if (user.idDocument) {
        setDocType(user.idDocument.type);
        setDocNumber(user.idDocument.documentNumber);
        setDocExpiry(user.idDocument.expiryDate || "");
      }
    }
  }, [user]);

  // Load Sponsor or Exhibitor company branding record
  useEffect(() => {
    if (!user?.email) return;
    if (activeRole === "sponsor") {
      getSponsors()
        .then((all) => {
          const found =
            all.find(
              (s) => s.contactEmail?.toLowerCase() === user.email.toLowerCase()
            ) || null;
          setSponsorRecord(found);
          setOrgName(
            found?.companyName ||
              user.sponsorDetails?.organizationName ||
              user.institution ||
              ""
          );
          setOrgPhone(found?.contactPhone || user.phoneNumber || "");
          setOrgWebsite(found?.websiteUrl || "");
          setOrgLogoUrl(found?.logoUrl || "");
          setOrgBannerUrl(found?.bannerUrl || "");
          setOrgPromoVideoUrl(found?.promoVideoUrl || "");
          setOrgLinkedinUrl(found?.linkedinUrl || "");
          setOrgTwitterUrl(found?.twitterUrl || "");
          setOrgBio(found?.descriptionEn || "");
        })
        .catch(() => {});
    } else if (activeRole === "exhibitor") {
      getExhibitorByUser(user.id, user.email)
        .then((found) => {
          setExhibitorRecord(found);
          setOrgName(
            found?.companyName ||
              user.exhibitorDetails?.companyName ||
              user.institution ||
              ""
          );
          setOrgPhone(found?.contactPhone || user.phoneNumber || "");
          setOrgWebsite(found?.websiteUrl || "");
          setOrgLogoUrl(found?.logoUrl || "");
          setOrgBannerUrl(found?.bannerUrl || "");
          setOrgPromoVideoUrl(found?.promoVideoUrl || "");
          setOrgLinkedinUrl(found?.linkedinUrl || "");
          setOrgTwitterUrl(found?.twitterUrl || "");
          setOrgBio(found?.descriptionEn || "");
        })
        .catch(() => {});
    }
  }, [user?.id, user?.email, activeRole]);

  const handleUploadBrandingFile = async (
    kind: "logo" | "banner" | "video" | "challenge_video",
    file: File
  ) => {
    setUploadingAsset(kind);
    setOrgError(null);
    try {
      const isVideo = kind === "video" || kind === "challenge_video";
      const folder = isVideo ? "promo_videos" : kind === "banner" ? "org_banners" : "org_logos";
      const res = await storageService.uploadFile(file, folder, {
        maxSizeMb: isVideo ? 50 : 10,
        allowedTypes: isVideo
          ? ["video/mp4", "video/webm", "video/quicktime", "video/ogg"]
          : ["image/jpeg", "image/png", "image/webp", "image/svg+xml", "image/jpg"],
      });
      if (kind === "logo") setOrgLogoUrl(res.fileUrl);
      else if (kind === "banner") setOrgBannerUrl(res.fileUrl);
      else if (kind === "video") setOrgPromoVideoUrl(res.fileUrl);
      else if (kind === "challenge_video") setChallengeVideoUrl(res.fileUrl);
    } catch (err: any) {
      setOrgError(err?.message || "Upload failed. Please check file format and size.");
    } finally {
      setUploadingAsset(null);
    }
  };

  const handleSaveChallengeVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSavingChallengeVideo(true);
    setChallengeVideoNotice(null);
    try {
      await authService.updateCurrentUserProfile({
        pitchVideoUrl: challengeVideoUrl.trim(),
      } as any);
      await refreshUser();
      setChallengeVideoNotice("Project / Pitch video saved successfully!");
      setTimeout(() => setChallengeVideoNotice(null), 4000);
    } catch (err: any) {
      alert(err?.message || "Failed to save video.");
    } finally {
      setIsSavingChallengeVideo(false);
    }
  };

  const handleSaveOrgProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSavingOrgProfile(true);
    setOrgNotice(null);
    setOrgError(null);
    try {
      const nowIso = new Date().toISOString();
      if (activeRole === "sponsor") {
        const updated: SponsorProfile = {
          id: sponsorRecord?.id || `spn-${user.id.slice(0, 12)}`,
          companyName: orgName.trim() || user.institution || user.fullName,
          tier: sponsorRecord?.tier || "gold",
          logoUrl: orgLogoUrl.trim(),
          bannerUrl: orgBannerUrl.trim(),
          promoVideoUrl: orgPromoVideoUrl.trim(),
          linkedinUrl: orgLinkedinUrl.trim(),
          twitterUrl: orgTwitterUrl.trim(),
          websiteUrl: orgWebsite.trim(),
          descriptionEn: orgBio.trim(),
          contactEmail: user.email,
          contactPhone: orgPhone.trim(),
          boothNumber: sponsorRecord?.boothNumber || "Pending Allocation",
          boothDimensionsM2: sponsorRecord?.boothDimensionsM2 ?? 0,
          allocatedBadges: sponsorRecord?.allocatedBadges || [
            {
              fullName: user.fullName,
              email: user.email,
              title: user.position || "Primary Representative",
            },
          ],
          status: sponsorRecord?.status || "pending_payment",
          createdAt: sponsorRecord?.createdAt || nowIso,
          updatedAt: nowIso,
        };
        await saveSponsor(updated, user.id);
        setSponsorRecord(updated);
        setOrgNotice("Sponsor organization profile saved successfully.");
      } else if (activeRole === "exhibitor") {
        const updated: ExhibitorProfile = {
          id: exhibitorRecord?.id || `exh-${user.id.slice(0, 12)}`,
          userId: user.id,
          companyName: orgName.trim() || user.institution || user.fullName,
          packageId: exhibitorRecord?.packageId || "standard",
          addOnIds: exhibitorRecord?.addOnIds || [],
          totalUsd: exhibitorRecord?.totalUsd ?? 0,
          logoUrl: orgLogoUrl.trim(),
          bannerUrl: orgBannerUrl.trim(),
          promoVideoUrl: orgPromoVideoUrl.trim(),
          linkedinUrl: orgLinkedinUrl.trim(),
          twitterUrl: orgTwitterUrl.trim(),
          websiteUrl: orgWebsite.trim(),
          descriptionEn: orgBio.trim(),
          contactEmail: user.email,
          contactPhone: orgPhone.trim(),
          boothNumber: exhibitorRecord?.boothNumber || "Pending Allocation",
          boothDimensions: exhibitorRecord?.boothDimensions || "Pending Package",
          allocatedBadges: exhibitorRecord?.allocatedBadges || [
            {
              fullName: user.fullName,
              email: user.email,
              title: user.position || "Lead Exhibitor",
            },
          ],
          status: exhibitorRecord?.status || "pending_payment",
          createdAt: exhibitorRecord?.createdAt || nowIso,
          updatedAt: nowIso,
        };
        await saveExhibitor(updated, user.id);
        setExhibitorRecord(updated);
        setOrgNotice("Exhibitor company profile & showcase details saved successfully.");
      }
      setTimeout(() => setOrgNotice(null), 4000);
    } catch (err: any) {
      setOrgError(err?.message || "Failed to save organization profile. Please try again.");
    } finally {
      setIsSavingOrgProfile(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setSuccessBanner(null);

    try {
      // Check if ID document fields changed (only when ID verification section is shown)
      const docChanged =
        !hideIdVerification &&
        Boolean(user.idDocument) &&
        (docType !== user.idDocument.type ||
          docNumber !== user.idDocument.documentNumber ||
          docExpiry !== user.idDocument.expiryDate ||
          newFile !== null);

      const updatedPayload: any = {
        fullName,
        fullNameArabic,
        phoneNumber,
        institution,
        department,
        position,
        academicDegree,
        orcid,
        linkedin,
      };

      if (docChanged) {
        updatedPayload.verificationStatus = "pending_verification";
        updatedPayload.statusNotes = "Updated identification documents submitted. Currently awaiting re-verification by the credentials desk.";
        updatedPayload.idDocument = {
          ...user.idDocument,
          type: docType,
          documentNumber: docNumber,
          expiryDate: docExpiry,
          fileName: newFile ? newFile.name : user.idDocument.fileName,
          uploadedAt: new Date().toISOString(),
        };
      }

      await authService.updateCurrentUserProfile(updatedPayload);
      await refreshUser();

      setSuccessBanner(
        docChanged
          ? (isRtl ? "تم تحديث البيانات وإرسال الوثيقة للتدقيق الإداري مجدداً." : "Profile updated. Changed ID credentials submitted for re-verification.")
          : (isRtl ? "تم حفظ التعديلات بنجاح!" : "Profile details saved successfully!")
      );

      setNewFile(null);
    } catch (err: any) {
      alert("Failed to save changes: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-border">
        <h1 className="text-2xl font-bold font-display text-foreground">
          {activeRole === "sponsor"
            ? "Organization Profile"
            : activeRole === "exhibitor"
            ? "Company Profile"
            : isRtl
            ? "الملف الشخصي والتحقق من الهوية"
            : "Profile & Identity Credentials"}
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          {activeRole === "sponsor"
            ? "Manage your organization branding, conference directory profile, and contact details"
            : activeRole === "exhibitor"
            ? "Manage your exhibitor showcase profile, company branding, and contact details"
            : isRtl
            ? "إدارة بيانات الباحث والوثائق الثبوتية الرسمية"
            : "Manage your verified profile, affiliations, and government ID scans"}
        </p>
      </div>

      {/* Company Branding & Directory Profile (for Sponsor & Exhibitor) */}
      {(activeRole === "sponsor" || activeRole === "exhibitor") && (
        <form
          onSubmit={handleSaveOrgProfile}
          className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-4 shadow-sm text-xs"
        >
          <h2 className="text-sm font-bold text-foreground pb-3 border-b border-border flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-lime" />
            <span>
              {activeRole === "sponsor"
                ? "Company Branding & Directory Profile"
                : "Exhibitor Showcase & Directory Profile"}
            </span>
          </h2>

          {orgNotice && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{orgNotice}</span>
            </div>
          )}
          {orgError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 font-semibold">
              {orgError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-foreground mb-1">
                {activeRole === "sponsor" ? "Organization Name" : "Company / Institution Name"}
              </label>
              <input
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Organization Name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
              />
            </div>
            <div>
              <label className="block font-semibold text-foreground mb-1">Contact Phone</label>
              <input
                type="text"
                value={orgPhone}
                onChange={(e) => setOrgPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block font-semibold text-foreground mb-1">Website URL</label>
              <input
                type="url"
                value={orgWebsite}
                onChange={(e) => setOrgWebsite(e.target.value)}
                placeholder="https://company.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-foreground mb-1">
              {activeRole === "sponsor"
                ? "Company Bio / Program Description"
                : "Product / Booth Showcase Description"}
            </label>
            <textarea
              rows={3}
              value={orgBio}
              onChange={(e) => setOrgBio(e.target.value)}
              placeholder={
                activeRole === "sponsor"
                  ? "Short description featured in the E4S 2027 conference catalog and website..."
                  : "Describe the technologies, products, or opportunities you will showcase at E4S 2027..."
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
            />
          </div>

          {/* Branding Media Uploads */}
          <div className="pt-4 border-t border-border space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-lime flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Branding</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Upload Logo */}
              <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
                <label className="block font-semibold text-foreground">Upload Logo</label>
                {orgLogoUrl && (
                  <div className="h-20 rounded-lg bg-white p-2 border border-border flex items-center justify-center overflow-hidden">
                    <img
                      src={orgLogoUrl}
                      alt="Organization Logo"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                )}
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border bg-card hover:border-brand-lime text-foreground font-semibold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-brand-lime" />
                  <span>
                    {uploadingAsset === "logo"
                      ? "Uploading logo..."
                      : orgLogoUrl
                      ? "Replace Logo"
                      : "Upload Logo File"}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    disabled={uploadingAsset !== null}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadBrandingFile("logo", f);
                    }}
                  />
                </label>
              </div>

              {/* Upload Banner or Background Photo */}
              <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
                <label className="block font-semibold text-foreground">
                  Upload Banner or Background Photo
                </label>
                {orgBannerUrl && (
                  <div className="h-20 rounded-lg border border-border overflow-hidden bg-muted">
                    <img
                      src={orgBannerUrl}
                      alt="Organization Banner"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border bg-card hover:border-brand-lime text-foreground font-semibold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-brand-lime" />
                  <span>
                    {uploadingAsset === "banner"
                      ? "Uploading banner..."
                      : orgBannerUrl
                      ? "Replace Banner Photo"
                      : "Upload Banner Photo"}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    disabled={uploadingAsset !== null}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadBrandingFile("banner", f);
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Promotional Video Upload or Link */}
            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-semibold text-foreground flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-brand-lime" />
                  <span>Upload a Promotional Video or Paste a Link</span>
                </label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:border-brand-lime text-foreground font-semibold cursor-pointer transition-colors self-start sm:self-auto">
                  <Upload className="w-3.5 h-3.5 text-brand-lime" />
                  <span>
                    {uploadingAsset === "video" ? "Uploading video..." : "Upload Video File (MP4/WebM)"}
                  </span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    disabled={uploadingAsset !== null}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadBrandingFile("video", f);
                    }}
                  />
                </label>
              </div>
              <input
                type="url"
                value={orgPromoVideoUrl}
                onChange={(e) => setOrgPromoVideoUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=... or uploaded video link"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
              />
            </div>
          </div>

          {/* Optional Social Links */}
          <div className="pt-4 border-t border-border space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-lime flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5" />
              <span>Links (Optional)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-foreground mb-1">
                  LinkedIn Company Page
                </label>
                <input
                  type="url"
                  value={orgLinkedinUrl}
                  onChange={(e) => setOrgLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/company/your-company"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                />
              </div>
              <div>
                <label className="block font-semibold text-foreground mb-1">
                  X (Twitter)
                </label>
                <input
                  type="url"
                  value={orgTwitterUrl}
                  onChange={(e) => setOrgTwitterUrl(e.target.value)}
                  placeholder="https://x.com/yourhandle"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSavingOrgProfile || uploadingAsset !== null}
              className="px-5 py-2.5 rounded-xl bg-brand-lime hover:opacity-95 text-ink-void font-bold shadow-sm transition-all disabled:opacity-50"
            >
              {isSavingOrgProfile
                ? "Saving..."
                : activeRole === "sponsor"
                ? "Save Organization Profile"
                : "Save Exhibitor Profile"}
            </button>
          </div>
        </form>
      )}

      {/* Project / Pitch Video Upload (for Student Competitor & Startup Participant) */}
      {isChallengeRole && (
        <form
          onSubmit={handleSaveChallengeVideo}
          className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-4 shadow-sm text-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Video className="w-4 h-4 text-brand-lime" />
              <span>
                {activeRole === "startup_participant"
                  ? "Startup Pitch & Demo Video"
                  : "Student Competition Project Video"}
              </span>
            </h2>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-background hover:border-brand-lime text-foreground font-semibold cursor-pointer transition-colors self-start sm:self-auto">
              <Upload className="w-3.5 h-3.5 text-brand-lime" />
              <span>
                {uploadingAsset === "challenge_video"
                  ? "Uploading video..."
                  : "Upload Video File (MP4/WebM)"}
              </span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                disabled={uploadingAsset !== null}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadBrandingFile("challenge_video", f);
                }}
              />
            </label>
          </div>

          {challengeVideoNotice && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{challengeVideoNotice}</span>
            </div>
          )}

          <div>
            <label className="block font-semibold text-foreground mb-1">
              Video Link (or Uploaded Video URL)
            </label>
            <input
              type="url"
              value={challengeVideoUrl}
              onChange={(e) => setChallengeVideoUrl(e.target.value)}
              placeholder="Upload a video above or paste a YouTube / Vimeo / Drive link..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSavingChallengeVideo || uploadingAsset !== null}
              className="px-5 py-2.5 rounded-xl bg-brand-lime hover:opacity-95 text-ink-void font-bold shadow-sm transition-all disabled:opacity-50"
            >
              {isSavingChallengeVideo ? "Saving..." : "Save Video"}
            </button>
          </div>
        </form>
      )}

      {successBanner && (
        <div className="p-4 rounded-xl bg-brand-emerald/10 border border-brand-emerald/30 text-brand-emerald text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successBanner}</span>
        </div>
      )}

      {/* ID Verification Section with Re-verification Warning (hidden for Sponsor, Exhibitor, Student, Startup) */}
      {!hideIdVerification && (
      <div className="rounded-2xl border border-border bg-ink-surface p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-border gap-4">
          <div>
            <h3 className="text-base font-bold font-display text-foreground flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-brand-lime" />
              <span>{isRtl ? "وثيقة إثبات الهوية الرسمية (مشفرة وآمنة)" : "Government Identity Verification (AES-256)"}</span>
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isRtl ? "مطلوبة لاعتماد الأهلية الأكاديمية وإصدار تأشيرات الدخول" : "Mandatory for author accreditation and official conference proceedings"}
            </p>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
              user?.verificationStatus === "approved"
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : user?.verificationStatus === "rejected"
                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                : user?.verificationStatus === "needs_correction"
                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
            }`}
          >
            {user ? t(`status.${user.verificationStatus}`) : "Pending"}
          </span>
        </div>

        {/* Directorate Status Note Banner */}
        {user?.statusNotes && (
          <div
            className={`p-4 rounded-xl border flex items-start gap-3 text-xs leading-relaxed ${
              user.verificationStatus === "approved"
                ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                : user.verificationStatus === "rejected"
                ? "bg-rose-500/10 border-rose-500/25 text-rose-400"
                : user.verificationStatus === "needs_correction"
                ? "bg-blue-500/10 border-blue-500/25 text-blue-400"
                : "bg-amber-500/10 border-amber-500/25 text-amber-400"
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block mb-0.5">
                {user.verificationStatus === "approved"
                  ? isRtl ? "ملاحظة الاعتماد والمصادقة:" : "Accreditation Note:"
                  : user.verificationStatus === "rejected"
                  ? isRtl ? "سبب الرفض الصادر من الإدارة:" : "Directorate Rejection Reason:"
                  : user.verificationStatus === "needs_correction"
                  ? isRtl ? "المطلوب لتصحيح الوثيقة:" : "Correction Request:"
                  : isRtl ? "ملاحظة التدقيق الإداري:" : "Verification Desk Note:"}
              </span>
              <span>{user.statusNotes}</span>
            </div>
          </div>
        )}

        {/* Warning if ID fields changed */}
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3 text-xs text-amber-400">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">
              {isRtl ? "تنبيه هام حول إعادة التحقق:" : "Notice on Document Modifications:"}
            </span>
            <p className="text-muted-foreground mt-0.5 leading-relaxed">
              {isRtl
                ? "أي تعديل في رقم الوثيقة أو تاريخ الانتهاء أو إعادة رفع صورة جديدة سينقل الحساب تلقائياً إلى حالة (قيد التدقيق) لحين مراجعتها من قِبل اللجنة."
                : "Modifying your document number, expiry date, or re-uploading an ID file will automatically revert your status to 'Pending Verification' until re-authenticated by the credentials team."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              {isRtl ? "نوع الوثيقة" : "Document Type"}
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as DocumentType)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
            >
              <option value="national_id">{isRtl ? "بطاقة الهوية الوطنية" : "National ID"}</option>
              <option value="passport">{isRtl ? "جواز السفر" : "Passport"}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              {isRtl ? "رقم الوثيقة" : "Document Number"}
            </label>
            <input
              type="text"
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs font-mono focus:border-brand-lime focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              {isRtl ? "تاريخ الانتهاء" : "Expiry Date"}
            </label>
            <input
              type="date"
              value={docExpiry}
              onChange={(e) => setDocExpiry(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
            />
          </div>
        </div>

        {/* Current Document View & Re-upload */}
        <div className="pt-2">
          <label className="block text-xs font-semibold text-muted-foreground mb-2">
            {isRtl ? "ملف الوثيقة الحالي / إعادة الرفع" : "Current Uploaded Document / Replace Scan"}
          </label>

          <div className="p-4 rounded-xl border border-border bg-ink-raised flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-brand-lime shrink-0" />
              <div>
                <p className="text-xs font-bold text-foreground">
                  {newFile ? newFile.name : (user?.idDocument?.fileName || "Identity_Document_Verified.pdf")}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {newFile
                    ? (isRtl ? "ملف جديد جاهز للحفظ والإرسال" : "New replacement file selected")
                    : (isRtl ? "تم الرفع والاعتماد المسبق" : "Verified file on record")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="file"
                id="doc-reupload"
                accept=".jpg,.jpeg,.png,.pdf"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setNewFile(e.target.files[0]);
                  }
                }}
              />
              <label
                htmlFor="doc-reupload"
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white/5 hover:bg-brand-lime hover:text-ink-void border border-border cursor-pointer transition-all flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isRtl ? "اختيار ملف بديل" : "Select Replacement Scan"}</span>
              </label>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Personal & Professional Info Form (Contact Info for Sponsor & Exhibitor) */}
      <form onSubmit={handleSave} className="rounded-2xl border border-border bg-ink-surface p-6 sm:p-8 space-y-6">
        <h3 className="text-base font-bold font-display text-foreground pb-3 border-b border-border flex items-center gap-2">
          <User className="w-5 h-5 text-brand-emerald" />
          <span>
            {isOrgRole
              ? "Contact Info"
              : "Personal & Academic Information"}
          </span>
        </h3>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              Full Legal Name *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              Position
            </label>
            <input
              type="text"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
            />
          </div>

          {isOrgRole ? (
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ""}
                readOnly
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-muted/40 text-muted-foreground text-xs font-mono cursor-not-allowed"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Academic Degree
              </label>
              <input
                type="text"
                value={academicDegree}
                onChange={(e) => setAcademicDegree(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
              />
            </div>
          )}
        </div>

        {!isOrgRole && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Institution / University *
                </label>
                <input
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Department
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  ORCID ID
                </label>
                <input
                  type="text"
                  value={orcid}
                  onChange={(e) => setOrcid(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  LinkedIn
                </label>
                <input
                  type="url"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:shadow-glow-sm transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? t("ui.loading") : t("ui.save")}</span>
          </button>
        </div>
      </form>

      {/* Danger Zone: Permanently Delete Own Account */}
      {user && user.email.toLowerCase() !== "admin@e4s-usa.com" && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.04] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-rose-500 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Danger Zone — Delete Account</span>
            </h3>
            <p className="text-xs text-muted-foreground max-w-xl leading-relaxed">
              Permanently delete your E4S 2027 conference account, profile, and login credentials. This action cannot be undone.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeleteError(null);
              setDeletePassword("");
              setDeleteConfirmText("");
              setDeleteModalOpen(true);
            }}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/40 text-xs font-bold transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete My Account</span>
          </button>
        </div>
      )}

      {/* Self-Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-card shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-rose-500/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-rose-500">
                <Trash2 className="w-5 h-5" />
                <h3 className="text-sm font-bold">Confirm Permanent Account Deletion</h3>
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="p-1 text-muted-foreground hover:text-foreground"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setDeleteError(null);
                if (deleteConfirmText.trim().toUpperCase() !== "DELETE") {
                  setDeleteError('Please type "DELETE" in the confirmation box.');
                  return;
                }
                setIsDeletingAccount(true);
                try {
                  await firebaseAuthService.deleteOwnAccount(deletePassword);
                  window.location.assign("/login");
                } catch (err: any) {
                  setDeleteError(err?.message || "Failed to delete account.");
                  setIsDeletingAccount(false);
                }
              }}
              className="p-6 space-y-4 text-xs"
            >
              <p className="text-muted-foreground leading-relaxed">
                This will permanently remove your account (<strong className="text-foreground">{user?.email}</strong>) and sign you out immediately.
              </p>

              {deleteError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 font-medium">
                  {deleteError}
                </div>
              )}

              <div>
                <label className="block font-semibold text-foreground mb-1.5">
                  Current Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Enter your current password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-1.5">
                  Type <span className="font-mono text-rose-500">DELETE</span> to confirm <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="DELETE"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground font-mono focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(false)}
                  disabled={isDeletingAccount}
                  className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-foreground font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isDeletingAccount || deleteConfirmText.trim().toUpperCase() !== "DELETE" || !deletePassword}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:opacity-50 transition-colors"
                >
                  {isDeletingAccount ? "Deleting..." : "Permanently Delete"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
