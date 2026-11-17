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
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  X,
  Sparkles,
  ShieldCheck,
  Lock,
  BookOpen
} from "lucide-react";

export default function NewAbstractSubmissionPage() {
  const { isRtl, t } = useI18n();
  const { user } = useAuth();
  const router = useRouter();

  // Form State
  const [title, setTitle] = useState("");
  const [abstract, setAbstract] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keywords, setKeywords] = useState<string[]>([
    "Sustainability",
    "Energy Transition",
    "Smart Grid"
  ]);
  const [trackId, setTrackId] = useState<TrackId>("energy");
  const [topic, setTopic] = useState<string>("Renewable Energy Technologies");
  const [coAuthors, setCoAuthors] = useState<
    Array<{ name: string; email: string; affiliation: string; country: string; isCorresponding: boolean }>
  >([]);

  // Declarations
  const [declarations, setDeclarations] = useState({
    originalWork: true,
    ethicsCompliance: true,
    noConflictsOfInterest: true,
    agreedToPublicationTerms: true,
  });

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedPaper, setSubmittedPaper] = useState<{ id: string; code: string } | null>(null);

  // Live word counter
  const wordCount = abstract.trim() ? abstract.trim().split(/\s+/).filter(Boolean).length : 0;
  const isWordCountExceeded = wordCount > 300;

  // Selected Track info
  const selectedTrack = CONFERENCE_TRACKS.find((tr) => tr.id === trackId) || CONFERENCE_TRACKS[0];

  const handleTrackChange = (newTrackId: TrackId) => {
    setTrackId(newTrackId);
    const tr = CONFERENCE_TRACKS.find((t) => t.id === newTrackId);
    if (tr && tr.topicsEn.length > 0) {
      setTopic(tr.topicsEn[0]);
    }
  };

  const handleAddKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      if (keywords.length >= 6) {
        setErrorMsg(isRtl ? "الحد الأقصى للكلمات المفتاحية هو 6" : "Maximum 6 keywords allowed.");
        return;
      }
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput("");
      setErrorMsg(null);
    }
  };

  const handleRemoveKeyword = (kw: string) => {
    setKeywords(keywords.filter((k) => k !== kw));
  };

  const handleAddCoAuthor = () => {
    setCoAuthors([
      ...coAuthors,
      { name: "", email: "", affiliation: "", country: "USA", isCorresponding: false },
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

    if (!title.trim()) {
      setErrorMsg(isRtl ? "يرجى إدخال عنوان الورقة البحثية." : "Please enter the paper title.");
      return;
    }

    if (!abstract.trim() || wordCount < 50) {
      setErrorMsg(
        isRtl
          ? "يجب ألا يقل الملخص عن 50 كلمة."
          : "Abstract must be at least 50 words."
      );
      return;
    }

    if (isWordCountExceeded) {
      setErrorMsg(
        isRtl
          ? `تجاوز الملخص الحد الأقصى (300 كلمة). عدد الكلمات الحالي: ${wordCount}`
          : `Abstract exceeds the 300-word limit. Current count: ${wordCount} words.`
      );
      return;
    }

    if (keywords.length < 3) {
      setErrorMsg(isRtl ? "يرجى إضافة 3 كلمات مفتاحية على الأقل." : "Please provide at least 3 keywords.");
      return;
    }

    if (
      !declarations.originalWork ||
      !declarations.ethicsCompliance ||
      !declarations.noConflictsOfInterest ||
      !declarations.agreedToPublicationTerms
    ) {
      setErrorMsg(
        isRtl
          ? "يجب الموافقة على جميع إقرارات الأصالة والنزاهة العلمية للمتابعة."
          : "You must agree to all integrity declarations to submit."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const authorId = user?.id || "usr-author";
      const authorInfo = {
        name: user?.fullName || "Dr. Primary Author",
        email: user?.email || "author@e4s.org",
        affiliation: user?.institution || "North Carolina A&T State University",
      };

      const newPaper = await paperService.submitAbstract(authorId, authorInfo, {
        title,
        abstract,
        keywords,
        trackId,
        topic,
        coAuthors,
        declarations,
      });

      setSubmittedPaper({ id: newPaper.id, code: newPaper.paperCode });
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit abstract.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedPaper) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6">
        <div className="bg-[#141c2e] border border-lime-500/30 rounded-2xl p-8 sm:p-12 text-center shadow-2xl relative overflow-hidden">
          <div className="w-20 h-20 bg-lime-500/10 border border-lime-400/40 rounded-full flex items-center justify-center mx-auto mb-6 text-lime-400">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-lime-500/10 text-lime-400 border border-lime-500/20 mb-3">
            {isRtl ? "المرحلة الأولى: تم استلام الملخص" : "Stage 1: Abstract Submitted"}
          </span>

          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            {isRtl ? "تم تقديم الملخص بنجاح!" : "Abstract Submission Received!"}
          </h2>

          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto mb-6">
            {isRtl
              ? `تم تسجيل الملخص في سجلات هيئة التحرير برمز مرجعي رسمي. سيتم مراجعة الملخص من قبل محكمي المسار وإشعارك بالقرار.`
              : `Your abstract has been successfully submitted to the editorial review desk. You will receive notification once the track chairs complete initial screening.`}
          </p>

          <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-4 max-w-sm mx-auto mb-8 text-center">
            <div className="text-xs text-slate-500 uppercase tracking-widest mb-1">
              {isRtl ? "رمز الورقة المرجعي" : "Paper Reference Code"}
            </div>
            <div className="text-2xl font-mono font-bold text-lime-400">
              {submittedPaper.code}
            </div>
          </div>

          {/* Stage 2 Lock Reminder */}
          <div className="bg-blue-950/30 border border-blue-500/30 rounded-xl p-5 mb-8 text-left max-w-lg mx-auto flex items-start gap-3">
            <Lock className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-blue-300">
                {isRtl ? "المرحلة الثانية: رفع الورقة الكاملة المقنّعة" : "Stage 2: Blinded Full Paper Upload"}
              </h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {isRtl
                  ? "سيتم تفعيل رفع ملف الـ PDF المقنّع (Blinded Manuscript حتى 10 صفحات) تلقائياً بمجرد قبول الملخص من قبل لجنة التحرير."
                  : "Blinded full paper PDF upload (max 10 pages) will unlock automatically in your portal once your abstract is formally accepted."}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={`/portal/submissions/${submittedPaper.id}`}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-lime-400 text-slate-950 font-bold hover:bg-lime-300 transition-colors shadow-lg shadow-lime-400/20 text-center"
            >
              {isRtl ? "عرض تفاصيل الورقة والمرحلة" : "View Submission Tracker"}
            </Link>
            <Link
              href="/portal/submissions"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-800 text-slate-200 font-semibold hover:bg-slate-700 transition-colors border border-slate-700 text-center"
            >
              {isRtl ? "العودة لبوابة الأوراق" : "Back to Submissions"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/portal/submissions"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-lime-400 transition-colors mb-3"
        >
          {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          {isRtl ? "العودة إلى قائمة الأوراق" : "Back to My Submissions"}
        </Link>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-lime-500/10 text-lime-400 border border-lime-500/30">
                {isRtl ? "المرحلة الأولى من 3" : "Stage 1 of 3"}
              </span>
              <span className="text-xs text-slate-400">
                E4S International Conference 2027
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              {isRtl ? "تقديم ملخص ورقة بحثية جديدة" : "Submit New Paper Abstract"}
            </h1>
          </div>
        </div>
        <p className="text-sm text-slate-400 mt-2">
          {isRtl
            ? "نظام التقديم على مرحلتين: تقديم الملخص الأولي (أقل من 300 كلمة). تُفتح المرحلة الثانية (رفع الورقة الكاملة المقنّعة) فور قبول الملخص."
            : "E4S Two-Stage Submission: Initial screening is conducted via abstract review (<= 300 words). Stage 2 (Blinded Full Manuscript) unlocks upon abstract acceptance."}
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 1: Track & Topic */}
        <div className="bg-[#141c2e] border border-slate-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-lime-400/20 text-lime-400 text-xs flex items-center justify-center font-bold">1</span>
            {isRtl ? "مسار المؤتمر والموضوع البحثي" : "Conference Track & Topic"}
          </h2>
          <p className="text-xs text-slate-400 mb-6">
            {isRtl
              ? "اختر المسار الأنسب لبحثك من بين المسارات الأربعة المعتمدة لمؤتمر E4S 2027"
              : "Select the primary track and focal topic that best matches your research scope."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {CONFERENCE_TRACKS.map((track) => {
              const isSelected = trackId === track.id;
              return (
                <div
                  key={track.id}
                  onClick={() => handleTrackChange(track.id as TrackId)}
                  className={`cursor-pointer rounded-xl p-4 border transition-all ${
                    isSelected
                      ? "bg-lime-500/10 border-lime-400/60 shadow-lg shadow-lime-500/5 ring-1 ring-lime-400/40"
                      : "bg-[#0b0f19] border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold tracking-wider text-lime-400 uppercase">
                      {track.code}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-lime-400" />
                    )}
                  </div>
                  <h3 className="text-base font-bold text-white">
                    {isRtl ? track.titleAr : track.titleEn}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                    {isRtl ? track.descriptionAr : track.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Specific Topic Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              {isRtl ? "الموضوع المتخصص في المسار" : "Specialized Topic in Track"}
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0b0f19] border border-slate-700 text-white focus:outline-none focus:border-lime-400 text-sm"
            >
              {(isRtl ? selectedTrack.topicsAr : selectedTrack.topicsEn).map((top, idx) => (
                <option key={idx} value={selectedTrack.topicsEn[idx]}>
                  {top}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Step 2: Title & Abstract */}
        <div className="bg-[#141c2e] border border-slate-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-lime-400/20 text-lime-400 text-xs flex items-center justify-center font-bold">2</span>
            {isRtl ? "العنوان والملخص التنفيذي" : "Paper Title & Executive Abstract"}
          </h2>
          <p className="text-xs text-slate-400 mb-6">
            {isRtl
              ? "يجب أن يكون العنوان دقيقاً ومعبراً، والملخص مكثفاً بحد أقصى 300 كلمة يوضح الهدف والمنهجية والنتائج المتوقعة."
              : "Title must be concise. Abstract must be <= 300 words outlining background, methodology, and key contributions."}
          </p>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                {isRtl ? "عنوان الورقة البحثية" : "Manuscript Title"} <span className="text-lime-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isRtl ? "مثال: تقييم كفاءة خلايا الهيدروجين المتقدمة في دعم الشبكات الذكية..." : "e.g., High-Efficiency Perovskite Solar Cells for Urban Smart Microgrids..."}
                className="w-full px-4 py-3 rounded-xl bg-[#0b0f19] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-lime-400 text-sm"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  {isRtl ? "نص الملخص" : "Abstract Text"} <span className="text-lime-400">*</span>
                </label>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">{isRtl ? "عدد الكلمات:" : "Word Count:"}</span>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded-full ${
                      isWordCountExceeded
                        ? "bg-red-500/20 text-red-400 border border-red-500/40"
                        : wordCount >= 50
                        ? "bg-lime-500/20 text-lime-400 border border-lime-500/40"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {wordCount} / 300
                  </span>
                </div>
              </div>
              <textarea
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                rows={6}
                placeholder={isRtl ? "اكتب أو الصق نص الملخص هنا (بين 50 إلى 300 كلمة)..." : "Paste or write your structured abstract here (50 to 300 words)..."}
                className={`w-full px-4 py-3 rounded-xl bg-[#0b0f19] border text-white placeholder-slate-500 focus:outline-none text-sm leading-relaxed ${
                  isWordCountExceeded
                    ? "border-red-500 focus:border-red-400"
                    : "border-slate-700 focus:border-lime-400"
                }`}
                required
              />
              {isWordCountExceeded && (
                <p className="text-xs text-red-400 mt-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {isRtl
                    ? `تجاوزت الحد المسموح به بمقدار ${wordCount - 300} كلمة.`
                    : `You have exceeded the 300-word limit by ${wordCount - 300} words.`}
                </p>
              )}
            </div>

            {/* Keywords */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                {isRtl ? "الكلمات المفتاحية (3 - 6 كلمات)" : "Keywords (3 to 6 tags)"} <span className="text-lime-400">*</span>
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {keywords.map((kw, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium bg-slate-800 border border-slate-700 text-slate-200"
                  >
                    {kw}
                    <button
                      type="button"
                      onClick={() => handleRemoveKeyword(kw)}
                      className="text-slate-400 hover:text-red-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              {keywords.length < 6 && (
                <div className="flex gap-2">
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
                    placeholder={isRtl ? "أضف كلمة مفتاحية واضغط إضافة..." : "Type keyword and press Add..."}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-lime-400 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddKeyword}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs border border-slate-700 transition-colors"
                  >
                    {isRtl ? "إضافة" : "Add"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Step 3: Authors & Co-Authors */}
        <div className="bg-[#141c2e] border border-slate-800 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-lime-400/20 text-lime-400 text-xs flex items-center justify-center font-bold">3</span>
                {isRtl ? "المؤلفون والباحثون المشاركون" : "Authors & Co-Authors"}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {isRtl
                  ? "أنت مسجل كالمؤلف الرئيسي. يمكنك إضافة الباحثين المشاركين إن وجدوا."
                  : "You are the primary author. Add any collaborating co-authors."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddCoAuthor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-lime-500/10 border border-lime-500/30 text-lime-400 hover:bg-lime-500/20 font-semibold text-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              {isRtl ? "إضافة مؤلف مشارك" : "Add Co-Author"}
            </button>
          </div>

          {/* Primary Author Badge */}
          <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800 mb-4 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">
                  {user?.fullName || "Dr. Primary Author"}
                </span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-lime-400/10 text-lime-400 border border-lime-400/20">
                  {isRtl ? "المؤلف الرئيسي" : "Primary Author"}
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {user?.email || "author@e4s.org"} • {user?.institution || "North Carolina A&T State University"}
              </div>
            </div>
            <ShieldCheck className="w-5 h-5 text-lime-400" />
          </div>

          {/* Co-Authors List */}
          {coAuthors.length > 0 && (
            <div className="space-y-4">
              {coAuthors.map((coa, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800 space-y-3 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400 uppercase">
                      {isRtl ? `المؤلف المشارك #${idx + 1}` : `Co-Author #${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCoAuthor(idx)}
                      className="text-slate-500 hover:text-red-400 text-xs flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {isRtl ? "حذف" : "Remove"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder={isRtl ? "الاسم الكامل" : "Full Name"}
                      value={coa.name}
                      onChange={(e) => handleCoAuthorChange(idx, "name", e.target.value)}
                      className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-lime-400"
                      required
                    />
                    <input
                      type="email"
                      placeholder={isRtl ? "البريد الإلكتروني الجامعي/الرسمي" : "Institutional Email"}
                      value={coa.email}
                      onChange={(e) => handleCoAuthorChange(idx, "email", e.target.value)}
                      className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-lime-400"
                      required
                    />
                    <input
                      type="text"
                      placeholder={isRtl ? "الجامعة أو المؤسسة" : "Affiliation / Institution"}
                      value={coa.affiliation}
                      onChange={(e) => handleCoAuthorChange(idx, "affiliation", e.target.value)}
                      className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-lime-400"
                      required
                    />
                    <input
                      type="text"
                      placeholder={isRtl ? "الدولة" : "Country"}
                      value={coa.country}
                      onChange={(e) => handleCoAuthorChange(idx, "country", e.target.value)}
                      className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-lime-400"
                      required
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Step 4: Author Integrity Declarations */}
        <div className="bg-[#141c2e] border border-slate-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-lime-400/20 text-lime-400 text-xs flex items-center justify-center font-bold">4</span>
            {isRtl ? "إقرارات الأصالة والنزاهة الأكاديمية" : "Author Declarations & Scientific Integrity"}
          </h2>
          <p className="text-xs text-slate-400 mb-6">
            {isRtl
              ? "يتطلب مؤتمر E4S 2027 التزاماً صارماً بأخلاقيات النشر العلمي والنزاهة البحثية."
              : "All E4S submissions are subject to strict IEEE / Springer peer-review integrity guidelines."}
          </p>

          <div className="space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={declarations.originalWork}
                onChange={(e) => setDeclarations({ ...declarations, originalWork: e.target.checked })}
                className="mt-1 w-4 h-4 rounded text-lime-400 bg-slate-900 border-slate-700 focus:ring-lime-400"
              />
              <span className="text-xs text-slate-300 leading-relaxed">
                {isRtl
                  ? "أقر بأن هذا العمل البحثي أصيل ولم يُنشر سابقاً، وغير مقدم للنشر في أي مجلة أو مؤتمر آخر في نفس الوقت."
                  : "I declare that this manuscript is an original work, has not been published previously, and is not currently under consideration for publication elsewhere."}
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={declarations.ethicsCompliance}
                onChange={(e) => setDeclarations({ ...declarations, ethicsCompliance: e.target.checked })}
                className="mt-1 w-4 h-4 rounded text-lime-400 bg-slate-900 border-slate-700 focus:ring-lime-400"
              />
              <span className="text-xs text-slate-300 leading-relaxed">
                {isRtl
                  ? "أقر بالامتثال لجميع المعايير الأخلاقية المعتمدة في إجراء التجارب والأبحاث والتعامل مع البيانات."
                  : "I confirm compliance with all relevant institutional and international research ethics protocols and scientific data integrity standards."}
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={declarations.noConflictsOfInterest}
                onChange={(e) => setDeclarations({ ...declarations, noConflictsOfInterest: e.target.checked })}
                className="mt-1 w-4 h-4 rounded text-lime-400 bg-slate-900 border-slate-700 focus:ring-lime-400"
              />
              <span className="text-xs text-slate-300 leading-relaxed">
                {isRtl
                  ? "أقر بعدم وجود أي تضارب في المصالح غير معلن قد يؤثر على نتائج وموضوعية هذا البحث."
                  : "I confirm that there are no undisclosed financial, personal, or institutional conflicts of interest related to this manuscript."}
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={declarations.agreedToPublicationTerms}
                onChange={(e) => setDeclarations({ ...declarations, agreedToPublicationTerms: e.target.checked })}
                className="mt-1 w-4 h-4 rounded text-lime-400 bg-slate-900 border-slate-700 focus:ring-lime-400"
              />
              <span className="text-xs text-slate-300 leading-relaxed">
                {isRtl
                  ? "أوافق على سياسة التحكيم المقنع المزدوج (Double-Blind Review) والالتزام بتقديم الورقة الكاملة المقنّعة عند قبول الملخص."
                  : "I agree to the E4S double-blind review process and commit to providing a blinded full manuscript PDF if the abstract is accepted."}
              </span>
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end gap-4">
          <Link
            href="/portal/submissions"
            className="px-6 py-3 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold text-sm transition-colors"
          >
            {isRtl ? "إلغاء" : "Cancel"}
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || isWordCountExceeded}
            className="px-8 py-3 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-lime-400/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                {isRtl ? "جاري التقديم..." : "Submitting Abstract..."}
              </>
            ) : (
              <>
                {isRtl ? "تقديم الملخص الرسمي" : "Submit Stage 1 Abstract"}
                {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
