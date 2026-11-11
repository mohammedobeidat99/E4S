"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { paperService } from "@/services/paperService";
import { TrackId } from "@/types/paper";
import { CONFERENCE_TRACKS } from "@/config/site";
import {
  FileText,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  X,
} from "lucide-react";

export default function NewSubmissionPage() {
  const { isRtl, t } = useI18n();
  const { user } = useAuth();
  const router = useRouter();

  const isVerified = user?.verificationStatus === "approved";

  // Form State
  const [title, setTitle] = useState("");
  const [abstract, setAbstract] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keywords, setKeywords] = useState<string[]>(["Artificial Intelligence", "Autonomous Systems"]);
  const [trackId, setTrackId] = useState<TrackId>("aias");
  const [coAuthors, setCoAuthors] = useState<Array<{ name: string; email: string; affiliation: string; country: string; isCorresponding: boolean }>>([]);
  const [file, setFile] = useState<File | null>(null);
  const [supplementaryFiles, setSupplementaryFiles] = useState<File[]>([]);
  const [originality, setOriginality] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  // Live word counter
  const wordCount = abstract.trim() ? abstract.trim().split(/\s+/).length : 0;

  const handleAddKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput("");
    }
  };

  const handleRemoveKeyword = (kw: string) => {
    setKeywords(keywords.filter((k) => k !== kw));
  };

  const handleAddCoAuthor = () => {
    setCoAuthors([
      ...coAuthors,
      { name: "", email: "", affiliation: "", country: "Jordan", isCorresponding: false },
    ]);
  };

  const handleRemoveCoAuthor = (index: number) => {
    setCoAuthors(coAuthors.filter((_, i) => i !== index));
  };

  const handleCoAuthorChange = (index: number, field: string, value: any) => {
    const updated = [...coAuthors];
    (updated[index] as any)[field] = value;
    setCoAuthors(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isVerified) {
      setErrorMsg(isRtl ? "لا يمكنك تقديم الأوراق حتى يتم اعتماد توثيق هويتك رسمياً." : "Your account must be verified before submitting manuscripts.");
      return;
    }

    if (!title.trim()) {
      setErrorMsg(isRtl ? "يرجى إدخال عنوان الورقة البحثية" : "Manuscript title is required");
      return;
    }

    if (wordCount < 100) {
      setErrorMsg(isRtl ? "يجب ألا يقل الملخص عن 100 كلمة" : "Abstract must contain at least 100 words");
      return;
    }

    if (keywords.length < 3) {
      setErrorMsg(isRtl ? "يرجى إضافة 3 كلمات مفتاحية على الأقل" : "Please provide at least 3 keywords");
      return;
    }

    if (!file) {
      setErrorMsg(isRtl ? "يرجى إرفاق ملف الورقة البحثية (PDF أو DOCX)" : "Please attach the paper manuscript file (PDF/DOCX)");
      return;
    }

    if (!originality) {
      setErrorMsg(isRtl ? "يجب تأكيد إقرار الأصالة وعدم النشر المسبق" : "You must certify the Declaration of Originality");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await paperService.submitPaper(user!.id, {
        title,
        abstract,
        keywords,
        trackId,
        coAuthors,
        file,
        supplementaryFiles,
        declarationOfOriginality: originality,
      });

      setSuccessCode(created.paperCode);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit paper.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // If user is not verified, show locked state explanation
  if (!isVerified) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-ink-surface p-8 sm:p-12 text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 mx-auto mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/25">
          {isRtl ? "تقديم الأوراق مقفل مؤقتاً" : "PAPER SUBMISSION LOCKED"}
        </span>

        <h2 className="text-2xl font-bold font-display text-foreground mt-4">
          {isRtl ? "يلزم اعتماد توثيق الهوية قبل تقديم الأوراق" : "ID Verification Required to Submit Manuscripts"}
        </h2>

        <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
          {isRtl
            ? "حالة حسابك الحالية هي (" + (user?.verificationStatus || "pending") + "). لضمان النزاهة الأكاديمية والحد من الحسابات الوهمية، يُشترط تدقيق بطاقة الهوية أو جواز السفر واعتماده من قِبل أمانة المؤتمر قبل فتح نموذج التقديم."
            : `Your current status is "${user?.verificationStatus || "pending"}". To safeguard academic rigor, paper submission is only available to accredited authors whose government ID or Passport has been authenticated.`}
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/portal/profile"
            className="px-6 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void text-center"
          >
            {isRtl ? "معاينة وتعديل وثيقة الهوية" : "Inspect & Update ID Document"}
          </Link>
          <Link
            href="/portal"
            className="px-6 py-2.5 rounded-lg text-xs font-semibold border border-border hover:bg-white/5 text-foreground text-center"
          >
            {isRtl ? "العودة للوحة الباحث" : "Back to Overview"}
          </Link>
        </div>
      </div>
    );
  }

  if (successCode) {
    return (
      <div className="rounded-2xl border border-brand-emerald/30 bg-ink-surface p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-2xl">
        <CheckCircle2 className="w-16 h-16 text-brand-emerald mx-auto mb-4" />
        <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/25">
          {isRtl ? "تم إرسال الورقة بنجاح" : "SUBMISSION CONFIRMED"}
        </span>
        <h2 className="text-2xl font-bold font-display text-foreground mt-4">
          {isRtl ? "تم تسجيل ورقتكم البحثية بنجاح!" : "Manuscript Enrolled for Double-Blind Review"}
        </h2>
        <div className="my-6 p-4 rounded-xl bg-ink-raised border border-border text-xs text-muted-foreground font-mono">
          {isRtl ? "رمز الورقة المرجعي:" : "Official Tracking Code:"}{" "}
          <span className="text-brand-lime font-bold text-sm">{successCode}</span>
        </div>
        <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
          {isRtl
            ? "تم إدراج الورقة في طابور التقييم العلمي. ستصلكم إشعارات بملاحظات المحكّمين وتحديثات الحالة عبر بوابتكم والبريد الإلكتروني."
            : "Your manuscript has been logged. You can track progress, interact with the editorial chair, and view reviewer feedback directly in your portal."}
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/portal/submissions"
            className="px-6 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void text-center"
          >
            {isRtl ? "عرض أوراقي البحثية" : "View My Submissions"}
          </Link>
          <Link
            href="/portal"
            className="px-6 py-2.5 rounded-lg text-xs font-semibold border border-border hover:bg-white/5 text-foreground text-center"
          >
            {isRtl ? "لوحة الباحث" : "Portal Overview"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-ink-surface p-6 sm:p-10 shadow-xl">
      <div className="pb-6 border-b border-border mb-8">
        <div className="flex items-center gap-2 mb-1">
          <FileText className="w-5 h-5 text-brand-lime" />
          <h1 className="text-2xl font-bold font-display text-foreground">
            {isRtl ? "تقديم ورقة بحثية جديدة" : "Submit New Research Manuscript"}
          </h1>
        </div>
        <p className="text-xs text-muted-foreground">
          {isRtl
            ? "مؤتمر إكسميرج — الدورة الأولى • خاضع للتحكيم المزدوج الأعمى (Double-Blind)"
            : "Xmerg Conference — 1st Edition • Rigorous Double-Blind Peer Review"}
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Track Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
            {isRtl ? "المسار العلمي المستهدف *" : "Target Scientific Track *"}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CONFERENCE_TRACKS.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setTrackId(t.id as TrackId)}
                className={`p-3.5 rounded-xl border text-start transition-all ${
                  trackId === t.id
                    ? "border-brand-lime bg-brand-lime/10 text-foreground"
                    : "border-border bg-ink-raised hover:border-border text-muted-foreground"
                }`}
              >
                <span className="text-[10px] font-mono font-bold text-brand-lime block mb-1">
                  {t.code}
                </span>
                <span className="text-xs font-bold text-foreground block">
                  {isRtl ? t.titleAr : t.titleEn}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
            {isRtl ? "عنوان البحث الكامل *" : "Full Manuscript Title *"}
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Verifiable Neuro-Symbolic Guardrails for Autonomous Swarm Navigation"
            className="w-full px-4 py-3 rounded-xl border border-border bg-ink-raised text-foreground text-sm font-semibold focus:border-brand-lime focus:outline-none"
          />
        </div>

        {/* Abstract with Live Word Counter */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {isRtl ? "الملخص العلمي (Abstract) *" : "Abstract (150 – 300 words recommended) *"}
            </label>
            <span
              className={`text-xs font-mono font-bold tabular-nums ${
                wordCount < 100 ? "text-amber-400" : "text-brand-emerald"
              }`}
            >
              {wordCount} {isRtl ? "كلمة" : "words"} {wordCount < 100 && "(min 100)"}
            </span>
          </div>
          <textarea
            required
            rows={6}
            value={abstract}
            onChange={(e) => setAbstract(e.target.value)}
            placeholder="Summarize the core technical contribution, theoretical or empirical methodology, and quantitative findings..."
            className="w-full px-4 py-3 rounded-xl border border-border bg-ink-raised text-foreground text-xs leading-relaxed focus:border-brand-lime focus:outline-none"
          />
        </div>

        {/* Keywords Chips */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
            {isRtl ? "الكلمات المفتاحية (3 كلمات على الأقل) *" : "Keywords (At least 3) *"}
          </label>
          <div className="flex items-center gap-2 mb-2">
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddKeyword();
                }
              }}
              placeholder="Type keyword and press Add or Enter"
              className="flex-1 px-3.5 py-2 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddKeyword}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-white/5 hover:bg-brand-lime hover:text-ink-void border border-border transition-all"
            >
              {isRtl ? "إضافة" : "Add"}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {keywords.map((kw, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/5 border border-border text-foreground"
              >
                <span>{kw}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveKeyword(kw)}
                  className="text-muted-foreground hover:text-rose-400"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Dynamic Co-Authors */}
        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-foreground">
                {isRtl ? "المؤلفون المشاركون (Co-Authors)" : "Co-Authors & Collaborators"}
              </h3>
              <p className="text-[11px] text-muted-foreground">
                {isRtl ? "أنت المؤلف الرئيسي (Primary Author). أضف الباحثين المشاركين إن وجدوا." : "You are the primary author. Add any academic co-authors below."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddCoAuthor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-lime/30 text-brand-lime text-xs font-semibold hover:bg-brand-lime/10 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isRtl ? "إضافة مؤلف مشارك" : "Add Co-Author"}</span>
            </button>
          </div>

          {coAuthors.length > 0 && (
            <div className="space-y-3">
              {coAuthors.map((coa, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-border bg-ink-raised grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-3">
                    <input
                      type="text"
                      required
                      placeholder="Co-author Name"
                      value={coa.name}
                      onChange={(e) => handleCoAuthorChange(idx, "name", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-ink-surface text-foreground text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="email"
                      required
                      placeholder="Email"
                      value={coa.email}
                      onChange={(e) => handleCoAuthorChange(idx, "email", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-ink-surface text-foreground text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="text"
                      placeholder="Affiliation / Org"
                      value={coa.affiliation}
                      onChange={(e) => handleCoAuthorChange(idx, "affiliation", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-ink-surface text-foreground text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-2">
                    <label className="text-[11px] text-muted-foreground flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={coa.isCorresponding}
                        onChange={(e) => handleCoAuthorChange(idx, "isCorresponding", e.target.checked)}
                        className="rounded text-brand-lime"
                      />
                      <span>Corr.</span>
                    </label>
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveCoAuthor(idx)}
                      className="p-1.5 text-muted-foreground hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Paper Manuscript Upload */}
        <div className="pt-4 border-t border-border">
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
            {isRtl ? "ملف الورقة البحثية (PDF أو DOCX - بحد أقصى 10MB) *" : "Paper Manuscript File (PDF or DOCX - Max 10MB) *"}
          </label>
          <p className="text-[11px] text-muted-foreground mb-3">
            {isRtl
              ? "ملاحظة: تأكد من إخفاء أسماء المؤلفين من النسخة الأولى للتحكيم المزدوج الأعمى."
              : "Double-blind review requirement: Anonymize the manuscript before uploading (remove author names and affiliations)."}
          </p>

          <input
            type="file"
            id="paper-file"
            accept=".pdf,.docx"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                const f = e.target.files[0];
                if (f.size > 10 * 1024 * 1024) {
                  setErrorMsg(isRtl ? "حجم الملف يتجاوز 10 ميغابايت" : "File exceeds 10MB limit");
                  return;
                }
                setFile(f);
              }
            }}
          />

          <label
            htmlFor="paper-file"
            className="block rounded-xl border-2 border-dashed border-white/15 bg-ink-raised/50 hover:border-brand-lime p-6 text-center cursor-pointer transition-all"
          >
            <Upload className="w-8 h-8 text-brand-lime mx-auto mb-2 opacity-80" />
            <p className="text-xs font-bold text-foreground">
              {file ? file.name : (isRtl ? "اختر ملف الورقة البحثية (PDF / DOCX)" : "Click to select or drop manuscript")}
            </p>
            {file && (
              <p className="text-[11px] text-brand-emerald font-semibold mt-1">
                {(file.size / 1024 / 1024).toFixed(2)} MB • Ready
              </p>
            )}
          </label>
        </div>

        {/* Declaration of Originality */}
        <div className="pt-4 border-t border-border">
          <label className="flex items-start gap-3 p-4 rounded-xl border border-border bg-ink-raised cursor-pointer hover:border-brand-lime/30 transition-all">
            <input
              type="checkbox"
              required
              checked={originality}
              onChange={(e) => setOriginality(e.target.checked)}
              className="w-4 h-4 rounded text-brand-lime focus:ring-brand-lime mt-1"
            />
            <div className="text-xs">
              <span className="font-bold text-foreground">
                {isRtl ? "إقرار الأصالة العلمية وعدم النشر المسبق *" : "Declaration of Originality & Ethical Research *"}
              </span>
              <p className="text-muted-foreground mt-0.5 leading-relaxed">
                {isRtl
                  ? "أقر بأن هذا العمل البحثي أصلي بالكامل ولم يُنشر أو يُقدم في أي مؤتمر أو مجلة أخرى، وأوافق على خضوعه للفحص الآلي للاقتباس والانتحال."
                  : "I certify that this manuscript represents novel, unpublished scholarship with no duplicate submissions, and consent to automated plagiarism screening."}
              </p>
            </div>
          </label>
        </div>

        {/* Submit Button */}
        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3.5 rounded-lg text-xs font-black bg-brand-gradient text-ink-void hover:shadow-glow-md transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {isSubmitting ? (
              <span>{t("ui.loading")}</span>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                <span>{isRtl ? "تقديم الورقة للتحكيم الرسمي" : "Submit Manuscript for Review"}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
