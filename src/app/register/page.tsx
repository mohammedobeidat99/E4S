"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/authService";
import { RegistrationFormData, DocumentType, ParticipationType } from "@/types/user";
import {
  User,
  Mail,
  Lock,
  Building,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Upload,
  ArrowRight,
  ArrowLeft,
  FileText,
  Calendar,
  Globe,
  Phone,
  Sparkles,
  Eye,
  EyeOff,
} from "lucide-react";

const INITIAL_FORM: RegistrationFormData = {
  email: "",
  password: "",
  confirmPassword: "",
  fullName: "",
  fullNameArabic: "",
  gender: "male",
  dateOfBirth: "1992-05-14",
  nationality: "Jordanian",
  countryOfResidence: "Jordan",
  city: "Amman",
  phoneNumber: "+962 79 ",
  title: "Dr.",
  institution: "",
  department: "",
  position: "Senior Researcher",
  academicDegree: "Ph.D.",
  orcid: "",
  linkedin: "",
  participationType: "Presenter",
  idDocumentType: "national_id",
  idDocumentNumber: "",
  idExpiryDate: "2029-12-31",
  termsAccepted: false,
  privacyAccepted: false,
  dataProcessingConsent: false,
};

const STORAGE_DRAFT_KEY = "xmerg_registration_draft";

export default function RegisterWizardPage() {
  const { isRtl, t } = useI18n();
  const { login } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState<RegistrationFormData>(INITIAL_FORM);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Restore autosaved draft from localStorage on load
  useEffect(() => {
    try {
      const draft = localStorage.getItem(STORAGE_DRAFT_KEY);
      if (draft) {
        const parsed = JSON.parse(draft);
        setFormData((prev) => ({ ...prev, ...parsed }));
      }
    } catch {}
  }, []);

  // Autosave draft on change
  useEffect(() => {
    try {
      const { ...serializable } = formData;
      // Exclude file object
      delete (serializable as any).idDocumentFile;
      delete (serializable as any).personalPhoto;
      localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(serializable));
    } catch {}
  }, [formData]);

  const updateField = (field: keyof RegistrationFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrorMsg(null);
  };

  // Password strength score (0-4)
  const getPasswordStrength = (pass: string = "") => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const passwordStrength = getPasswordStrength(formData.password);

  const handleFileUpload = (file: File) => {
    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg(isRtl ? "حجم الملف يتجاوز الحد الأقصى المسموح به (5 ميغابايت)" : "File size exceeds 5MB limit");
      return;
    }

    const validExtensions = ["jpg", "jpeg", "png", "pdf"];
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !validExtensions.includes(ext)) {
      setErrorMsg(isRtl ? "صيغة الملف غير مدعومة. يرجى رفع ملف JPG أو PNG أو PDF" : "Invalid file format. Allowed: JPG, PNG, PDF");
      return;
    }

    updateField("idDocumentFile", file);
    updateField("idDocumentFileName", file.name);

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => setFilePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setFilePreview("/mock-documents/pdf-icon.png");
    }
  };

  const validateCurrentStep = (): boolean => {
    setErrorMsg(null);
    if (step === 1) {
      if (!formData.email || !formData.email.includes("@")) {
        setErrorMsg(isRtl ? "يرجى إدخال بريد إلكتروني صحيح" : "Please provide a valid email address");
        return false;
      }
      if (!formData.password || formData.password.length < 8) {
        setErrorMsg(isRtl ? "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل" : "Password must be at least 8 characters");
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setErrorMsg(isRtl ? "كلمتا المرور غير متطابقتين" : "Passwords do not match");
        return false;
      }
    } else if (step === 2) {
      if (!formData.fullName.trim()) {
        setErrorMsg(isRtl ? "يرجى كتابة الاسم الكامل كما في وثيقة الهوية الرسمية" : "Full legal name as in ID is required");
        return false;
      }
      if (!formData.phoneNumber.trim()) {
        setErrorMsg(isRtl ? "يرجى إدخال رقم الهاتف مع رمز الدولة" : "Phone number with country code is required");
        return false;
      }
    } else if (step === 3) {
      if (!formData.institution.trim()) {
        setErrorMsg(isRtl ? "يرجى إدخال اسم المؤسسة أو الجامعة" : "Institution / Organization is required");
        return false;
      }
      if (!formData.department.trim()) {
        setErrorMsg(isRtl ? "يرجى إدخال اسم الكلية أو القسم" : "Department is required");
        return false;
      }
    } else if (step === 4) {
      if (!formData.idDocumentNumber.trim()) {
        setErrorMsg(isRtl ? "يرجى إدخال الرقم الوطني أو رقم جواز السفر" : "Document number is required");
        return false;
      }
      if (!formData.idDocumentFileName && !filePreview) {
        setErrorMsg(isRtl ? "يرجى رفع صورة أو ملف وثيقة الهوية (JPG/PNG/PDF)" : "Please upload your ID or Passport document file");
        return false;
      }
    } else if (step === 5) {
      if (!formData.termsAccepted || !formData.privacyAccepted || !formData.dataProcessingConsent) {
        setErrorMsg(isRtl ? "يجب الموافقة على جميع بنود الشروط وسياسة البيانات للمتابعة" : "You must accept terms, privacy policy, and data consent to proceed");
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateCurrentStep()) {
      setStep((prev) => Math.min(prev + 1, 6));
      window.scrollTo({ top: 100, behavior: "smooth" });
    }
  };

  const prevStep = () => {
    setErrorMsg(null);
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleFinalSubmit = async () => {
    if (!validateCurrentStep()) return;
    setIsSubmitting(true);
    try {
      await authService.signUp(formData);
      localStorage.removeItem(STORAGE_DRAFT_KEY);
      setIsSubmittedSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || "Registration failed. Please check your data.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepLabels = [
    { num: 1, labelEn: "Account", labelAr: "الحساب" },
    { num: 2, labelEn: "Personal", labelAr: "البيانات الشخصية" },
    { num: 3, labelEn: "Professional", labelAr: "المعلومات المهنية" },
    { num: 4, labelEn: "Identity", labelAr: "توثيق الهوية" },
    { num: 5, labelEn: "Consent", labelAr: "الإقرارات" },
    { num: 6, labelEn: "Review", labelAr: "المراجعة والإرسال" },
  ];

  const ArrowNext = isRtl ? ArrowLeft : ArrowRight;
  const ArrowPrev = isRtl ? ArrowRight : ArrowLeft;

  if (isSubmittedSuccess) {
    return (
      <div className="py-20 max-w-2xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-border bg-ink-surface p-8 sm:p-10 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 mx-auto mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/25">
            {isRtl ? "قيد التدقيق والاعتماد الإداري" : "PENDING ADMINISTRATIVE VERIFICATION"}
          </span>

          <h2 className="text-2xl sm:text-3xl font-bold font-display text-foreground mt-4">
            {isRtl ? "تم استلام طلب التسجيل بنجاح!" : "Registration & ID Submitted!"}
          </h2>

          <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
            {isRtl
              ? `شكراً لك، د. / أ. ${formData.fullName}. وثيقة إثبات هويتك رقم (${formData.idDocumentNumber}) قيد المراجعة حالياً من قِبل لجنة الاعتماد الأكاديمي. ستصلك رسالة تأكيد بالبريد فور الاعتماد لتتمكن من تقديم الأوراق البحثية.`
              : `Thank you, ${formData.fullName}. Your identity credentials (${formData.idDocumentType}: ${formData.idDocumentNumber}) are currently queued for verification by the secretariat. Paper submissions will unlock immediately upon approval.`}
          </p>

          <div className="mt-8 p-4 rounded-xl bg-ink-raised border border-border text-xs text-start space-y-2 max-w-md mx-auto">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{isRtl ? "البريد الإلكتروني:" : "Registered Email:"}</span>
              <span className="font-semibold text-foreground">{formData.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{isRtl ? "نوع الوثيقة المرفوعة:" : "Document Type:"}</span>
              <span className="font-semibold text-foreground uppercase">{formData.idDocumentType.replace("_", " ")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{isRtl ? "حالة الحساب المبدئية:" : "Initial Account Status:"}</span>
              <span className="text-amber-400 font-bold">pending_verification</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/portal"
              className="px-6 py-3 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-all text-center"
            >
              {isRtl ? "الدخول إلى بوابة الباحث" : "Enter Author Portal"}
            </Link>
            <Link
              href="/"
              className="px-6 py-3 rounded-lg text-xs font-semibold border border-border hover:bg-white/5 text-foreground transition-all text-center"
            >
              {isRtl ? "العودة للرئيسية" : "Return to Homepage"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isRtl ? "بوابة التسجيل والاعتماد" : "XMERG 2026 REGISTRATION"}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "تسجيل باحث جديد وتوثيق الهوية" : "Researcher Registration & ID Verification"}
          </h1>
          <p className="mt-2 text-xs text-muted-foreground">
            {isRtl ? "يتم حفظ مسودة التسجيل تلقائياً في متصفحك." : "Draft is automatically autosaved in your browser."}
          </p>
        </div>

        {/* Multi-Step Wizard Progress Bar */}
        <div className="mb-10">
          <div className="grid grid-cols-6 gap-2">
            {stepLabels.map((s) => {
              const isPast = step > s.num;
              const isCurrent = step === s.num;
              return (
                <button
                  key={s.num}
                  disabled={step < s.num}
                  onClick={() => setStep(s.num)}
                  className={`flex flex-col items-center py-2 text-center rounded-lg border transition-all ${
                    isCurrent
                      ? "border-brand-lime bg-brand-lime/10 text-brand-lime"
                      : isPast
                      ? "border-brand-emerald/40 bg-brand-emerald/10 text-brand-emerald"
                      : "border-border bg-ink-surface text-muted-foreground/60"
                  }`}
                >
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mb-1 border border-current">
                    {isPast ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                  </div>
                  <span className="text-[10px] font-semibold hidden sm:inline truncate max-w-[90%]">
                    {isRtl ? s.labelAr : s.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="w-full bg-white/5 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-brand-gradient transition-all duration-300"
              style={{ width: `${(step / 6) * 100}%` }}
            />
          </div>
        </div>

        {/* Error Banner */}
        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Wizard Step Forms Container */}
        <div className="rounded-2xl border border-border bg-ink-surface p-6 sm:p-10 shadow-xl">
          {/* STEP 1: Account */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-xl font-bold font-display text-foreground pb-3 border-b border-border flex items-center gap-2">
                <Lock className="w-5 h-5 text-brand-lime" />
                <span>{isRtl ? "الخطوة 1: بيانات الحساب وكلمة المرور" : "Step 1: Account Credentials"}</span>
              </h2>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  {isRtl ? "البريد الإلكتروني الأساسي" : "Email Address *"}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted-foreground absolute start-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="researcher@university.edu"
                    className="w-full ps-10 pe-4 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "كلمة المرور" : "Password *"}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => updateField("password", e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none pe-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute end-3 top-3 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password strength meter */}
                  <div className="mt-2 flex items-center gap-1.5">
                    {[1, 2, 3, 4].map((bar) => (
                      <div
                        key={bar}
                        className={`h-1 flex-1 rounded-full ${
                          passwordStrength >= bar
                            ? passwordStrength <= 2
                              ? "bg-amber-400"
                              : "bg-brand-emerald"
                            : "bg-white/10"
                        }`}
                      />
                    ))}
                    <span className="text-[10px] text-muted-foreground font-mono ms-1">
                      {passwordStrength <= 1
                        ? "Weak"
                        : passwordStrength === 2
                        ? "Fair"
                        : passwordStrength === 3
                        ? "Good"
                        : "Strong"}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "تأكيد كلمة المرور" : "Confirm Password *"}
                  </label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => updateField("confirmPassword", e.target.value)}
                    placeholder="Re-type password"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Personal Info */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-xl font-bold font-display text-foreground pb-3 border-b border-border flex items-center gap-2">
                <User className="w-5 h-5 text-brand-lime" />
                <span>{isRtl ? "الخطوة 2: المعلومات الشخصية الرسمية" : "Step 2: Legal Personal Information"}</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "الاسم الكامل بالإنجليزية (كما في الجواز)" : "Full Legal Name (as in Passport/ID) *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    placeholder="e.g. Dr. Reem Al-Khatib"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "الاسم الكامل بالعربية" : "Full Name in Arabic (Optional)"}
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={formData.fullNameArabic || ""}
                    onChange={(e) => updateField("fullNameArabic", e.target.value)}
                    placeholder="د. ريم الخطيب"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none font-arabic"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "الجنس" : "Gender *"}
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => updateField("gender", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  >
                    <option value="male">{isRtl ? "ذكر" : "Male"}</option>
                    <option value="female">{isRtl ? "أنثى" : "Female"}</option>
                    <option value="prefer_not_to_say">{isRtl ? "أفضل عدم التحديد" : "Prefer not to say"}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "تاريخ الميلاد" : "Date of Birth *"}
                  </label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => updateField("dateOfBirth", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "الجنسية" : "Nationality *"}
                  </label>
                  <input
                    type="text"
                    value={formData.nationality}
                    onChange={(e) => updateField("nationality", e.target.value)}
                    placeholder="e.g. Jordanian"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "دولة الإقامة" : "Country of Residence *"}
                  </label>
                  <input
                    type="text"
                    value={formData.countryOfResidence}
                    onChange={(e) => updateField("countryOfResidence", e.target.value)}
                    placeholder="e.g. Jordan"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "المدينة" : "City *"}
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="e.g. Amman"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "رقم الهاتف مع الرمز الدولي" : "Phone (with country code) *"}
                  </label>
                  <input
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={(e) => updateField("phoneNumber", e.target.value)}
                    placeholder="+962 79 XXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Professional Info */}
          {step === 3 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-xl font-bold font-display text-foreground pb-3 border-b border-border flex items-center gap-2">
                <Building className="w-5 h-5 text-brand-lime" />
                <span>{isRtl ? "الخطوة 3: المعلومات الأكاديمية والمهنية" : "Step 3: Academic & Professional Details"}</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "اللقب الأكاديمي" : "Title *"}
                  </label>
                  <select
                    value={formData.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  >
                    <option value="Dr.">Dr.</option>
                    <option value="Prof.">Prof.</option>
                    <option value="Eng.">Eng.</option>
                    <option value="Mr.">Mr.</option>
                    <option value="Ms.">Ms.</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "الدرجة العلمية" : "Academic Degree *"}
                  </label>
                  <select
                    value={formData.academicDegree}
                    onChange={(e) => updateField("academicDegree", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  >
                    <option value="Ph.D.">Ph.D. / Doctorate</option>
                    <option value="Master">Master of Science / MA</option>
                    <option value="Bachelor">Bachelor of Science / BA</option>
                    <option value="PostDoc">Post-Doctoral Fellow</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "نوع المشاركة المستهدف" : "Participation Type *"}
                  </label>
                  <select
                    value={formData.participationType}
                    onChange={(e) => updateField("participationType", e.target.value as ParticipationType)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  >
                    <option value="Presenter">{isRtl ? "مؤلف / ملقي بحث (Presenter)" : "Paper Presenter"}</option>
                    <option value="Attendee">{isRtl ? "حضور ومشاركة علمية (Attendee)" : "General Attendee"}</option>
                    <option value="Student">{isRtl ? "طالب دراسات عليا (Student)" : "Graduate Student"}</option>
                    <option value="Speaker">{isRtl ? "متحدث مدعو (Speaker)" : "Invited Speaker"}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "المؤسسة / الجامعة / جهة العمل" : "Institution / University / Company *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.institution}
                    onChange={(e) => updateField("institution", e.target.value)}
                    placeholder="e.g. Jordan University of Science and Technology"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "الكلية / القسم الأكاديمي" : "Faculty / Department *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => updateField("department", e.target.value)}
                    placeholder="e.g. Computer Science & AI Department"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "المسمى الوظيفي الحالي" : "Job Position *"}
                  </label>
                  <input
                    type="text"
                    value={formData.position}
                    onChange={(e) => updateField("position", e.target.value)}
                    placeholder="e.g. Associate Professor"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    ORCID ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.orcid || ""}
                    onChange={(e) => updateField("orcid", e.target.value)}
                    placeholder="0000-0002-XXXX-XXXX"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    LinkedIn URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.linkedin || ""}
                    onChange={(e) => updateField("linkedin", e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Identity Verification */}
          {step === 4 && (
            <div className="space-y-5 animate-fade-in">
              <div className="pb-3 border-b border-border flex items-center justify-between">
                <h2 className="text-xl font-bold font-display text-foreground flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-brand-lime" />
                  <span>{isRtl ? "الخطوة 4: التحقق من الهوية الرسمية" : "Step 4: Identity Document Verification"}</span>
                </h2>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  CONFIDENTIAL & AES-256 ENCRYPTED
                </span>
              </div>

              <p className="text-xs text-muted-foreground">
                {isRtl
                  ? "يرجى اختيار نوع الوثيقة ورفع صورة واضحة ومقروءة لبطاقتك الشخصية أو جواز سفرك. هذه الوثيقة مشفرة وخاصة ولا يمكن الاطلاع عليها إلا من قِبل مسؤول الاعتماد."
                  : "Upload a legible scan of your National ID or Passport. Documents are stored in private encrypted storage strictly accessible to accreditation admins."}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "نوع الوثيقة" : "Document Type *"}
                  </label>
                  <select
                    value={formData.idDocumentType}
                    onChange={(e) => updateField("idDocumentType", e.target.value as DocumentType)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  >
                    <option value="national_id">{isRtl ? "بطاقة الهوية الوطنية (National ID)" : "National ID Card"}</option>
                    <option value="passport">{isRtl ? "جواز السفر (Passport)" : "Passport"}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "رقم الوثيقة الرسمي" : "Document Number *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.idDocumentNumber}
                    onChange={(e) => updateField("idDocumentNumber", e.target.value)}
                    placeholder={formData.idDocumentType === "national_id" ? "e.g. ID-962-XXXXXX" : "e.g. P12345678"}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "تاريخ انتهاء الوثيقة" : "Expiry Date *"}
                  </label>
                  <input
                    type="date"
                    value={formData.idExpiryDate}
                    onChange={(e) => updateField("idExpiryDate", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              {/* Drag and drop upload zone */}
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  {isRtl ? "رفع ملف الوثيقة (JPG, PNG, PDF - بحد أقصى 5MB) *" : "Upload Document File (JPG, PNG, PDF - Max 5MB) *"}
                </label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      handleFileUpload(e.dataTransfer.files[0]);
                    }
                  }}
                  className={`rounded-xl border-2 border-dashed p-6 text-center transition-all ${
                    dragActive
                      ? "border-brand-lime bg-brand-lime/10"
                      : "border-white/15 bg-ink-raised/50 hover:border-brand-lime/40"
                  }`}
                >
                  <Upload className="w-8 h-8 text-brand-lime mx-auto mb-2 opacity-80" />
                  <p className="text-xs font-semibold text-foreground">
                    {isRtl ? "اسحب وأفلت ملف الهوية هنا، أو انقر للاختيار" : "Drag and drop your ID scan here, or browse files"}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Supported: JPG, PNG, PDF (Max 5MB)
                  </p>

                  <input
                    type="file"
                    id="id-file-upload"
                    accept=".jpg,.jpeg,.png,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUpload(e.target.files[0]);
                      }
                    }}
                  />

                  <label
                    htmlFor="id-file-upload"
                    className="mt-4 inline-block px-4 py-2 rounded-lg text-xs font-semibold bg-white/5 hover:bg-brand-lime hover:text-ink-void border border-border cursor-pointer transition-all"
                  >
                    {isRtl ? "اختيار ملف من جهازك" : "Browse from Computer"}
                  </label>
                </div>

                {/* Uploaded File Preview Card */}
                {(formData.idDocumentFileName || filePreview) && (
                  <div className="mt-3 p-3.5 rounded-lg border border-brand-emerald/30 bg-brand-emerald/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-brand-emerald" />
                      <div>
                        <p className="text-xs font-bold text-foreground truncate max-w-xs">
                          {formData.idDocumentFileName || "Identity_Scan_Verified.pdf"}
                        </p>
                        <p className="text-[10px] text-brand-emerald font-semibold">
                          {isRtl ? "تم تحميل ومعاينة الملف بنجاح" : "File verified and attached"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        updateField("idDocumentFile", null);
                        updateField("idDocumentFileName", "");
                        setFilePreview(null);
                      }}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      {isRtl ? "إلغاء الملف" : "Remove"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 5: Consent */}
          {step === 5 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-xl font-bold font-display text-foreground pb-3 border-b border-border flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-lime" />
                <span>{isRtl ? "الخطوة 5: الإقرارات وسياسة البيانات" : "Step 5: Consent & Declarations"}</span>
              </h2>

              <div className="space-y-4 pt-2">
                <label className="flex items-start gap-3 p-4 rounded-xl border border-border bg-ink-raised cursor-pointer hover:border-brand-lime/30 transition-all">
                  <input
                    type="checkbox"
                    checked={formData.termsAccepted}
                    onChange={(e) => updateField("termsAccepted", e.target.checked)}
                    className="w-4 h-4 rounded text-brand-lime focus:ring-brand-lime mt-1"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-foreground">
                      {isRtl ? "الموافقة على شروط المؤتمر وسياسة النشر الأكاديمي *" : "Agreement to Conference Terms & Submission Policies *"}
                    </span>
                    <p className="text-muted-foreground mt-0.5 leading-relaxed">
                      {isRtl
                        ? "أقر بالتزامي بقواعد النزاهة العلمية، وتطبيق التحكيم المزدوج الأعمى، والتعهد بالحضور لتقديم البحث في حال قبوله."
                        : "I agree to the Xmerg Conference guidelines, double-blind review ethics, and presentation responsibilities."}
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 rounded-xl border border-border bg-ink-raised cursor-pointer hover:border-brand-lime/30 transition-all">
                  <input
                    type="checkbox"
                    checked={formData.privacyAccepted}
                    onChange={(e) => updateField("privacyAccepted", e.target.checked)}
                    className="w-4 h-4 rounded text-brand-lime focus:ring-brand-lime mt-1"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-foreground">
                      {isRtl ? "الموافقة على سياسة الخصوصية وحفظ وثائق الهوية *" : "Consent to Identity Verification & Privacy Policy *"}
                    </span>
                    <p className="text-muted-foreground mt-0.5 leading-relaxed">
                      {isRtl
                        ? "أوافق على قيام أمانة المؤتمر بالتحقق من وثيقة إثبات هويتي الرسمية وحفظها في بيئة مشفرة آمنة وحذفها بعد انتهاء الفعاليات."
                        : "I consent to the confidential verification of my official ID for accreditation purposes, stored securely with automated post-conference purge."}
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 rounded-xl border border-border bg-ink-raised cursor-pointer hover:border-brand-lime/30 transition-all">
                  <input
                    type="checkbox"
                    checked={formData.dataProcessingConsent}
                    onChange={(e) => updateField("dataProcessingConsent", e.target.checked)}
                    className="w-4 h-4 rounded text-brand-lime focus:ring-brand-lime mt-1"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-foreground">
                      {isRtl ? "إقرار صحة البيانات وتفويض المعالجة *" : "Certification of Accuracy & Data Processing *"}
                    </span>
                    <p className="text-muted-foreground mt-0.5 leading-relaxed">
                      {isRtl
                        ? "أقر بأن جميع البيانات الشخصية والأكاديمية المدخلة دقيقة وصحيحة وتطابق الوثائق الرسمية المقدمة."
                        : "I certify that all supplied personal and institutional details are true, correct, and matching the legal ID provided."}
                    </p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* STEP 6: Review & Final Submit */}
          {step === 6 && (
            <div className="space-y-6 animate-fade-in">
              <div className="pb-3 border-b border-border flex items-center justify-between">
                <h2 className="text-xl font-bold font-display text-foreground flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-brand-lime" />
                  <span>{isRtl ? "الخطوة 6: مراجعة البيانات وتأكيد الإرسال" : "Step 6: Review & Confirm Registration"}</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Account card */}
                <div className="p-4 rounded-xl border border-border bg-ink-raised relative">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-lime">1. Account</span>
                    <button onClick={() => setStep(1)} className="text-xs text-brand-lime hover:underline font-semibold">{t("ui.edit")}</button>
                  </div>
                  <p className="text-xs text-foreground font-semibold truncate">{formData.email}</p>
                </div>

                {/* Personal card */}
                <div className="p-4 rounded-xl border border-border bg-ink-raised relative">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-lime">2. Personal</span>
                    <button onClick={() => setStep(2)} className="text-xs text-brand-lime hover:underline font-semibold">{t("ui.edit")}</button>
                  </div>
                  <p className="text-xs text-foreground font-semibold">{formData.fullName}</p>
                  {formData.fullNameArabic && <p className="text-xs text-muted-foreground font-arabic">{formData.fullNameArabic}</p>}
                  <p className="text-[11px] text-muted-foreground mt-0.5">{formData.nationality} • {formData.city}, {formData.countryOfResidence}</p>
                </div>

                {/* Professional card */}
                <div className="p-4 rounded-xl border border-border bg-ink-raised relative">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-lime">3. Professional</span>
                    <button onClick={() => setStep(3)} className="text-xs text-brand-lime hover:underline font-semibold">{t("ui.edit")}</button>
                  </div>
                  <p className="text-xs text-foreground font-semibold">{formData.title} {formData.fullName}</p>
                  <p className="text-[11px] text-muted-foreground">{formData.position} • {formData.department}</p>
                  <p className="text-[11px] text-muted-foreground">{formData.institution}</p>
                  <p className="text-[10px] text-brand-emerald font-semibold mt-1">Role: {formData.participationType}</p>
                </div>

                {/* Identity card */}
                <div className="p-4 rounded-xl border border-border bg-ink-raised relative">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-lime">4. Identity</span>
                    <button onClick={() => setStep(4)} className="text-xs text-brand-lime hover:underline font-semibold">{t("ui.edit")}</button>
                  </div>
                  <p className="text-xs text-foreground font-semibold uppercase">{formData.idDocumentType.replace("_", " ")}</p>
                  <p className="text-[11px] text-muted-foreground font-mono">No: {formData.idDocumentNumber}</p>
                  <p className="text-[11px] text-muted-foreground">Expires: {formData.idExpiryDate}</p>
                  <span className="text-[10px] text-brand-emerald font-bold mt-1 inline-block">File: {formData.idDocumentFileName || "Verified"}</span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border bg-ink-raised hover:bg-white/5 text-xs font-semibold text-foreground transition-all"
              >
                <ArrowPrev className="w-4 h-4" />
                <span>{t("ui.back")}</span>
              </button>
            ) : (
              <div />
            )}

            {step < 6 ? (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex items-center gap-2 px-7 py-2.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:shadow-glow-sm transition-all"
              >
                <span>{t("ui.next")}</span>
                <ArrowNext className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-8 py-3 rounded-lg text-xs font-black bg-brand-gradient text-ink-void hover:shadow-glow-md transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>{t("ui.loading")}</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>{isRtl ? "تأكيد وإرسال طلب الاعتماد" : "Submit Registration for Verification"}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Bottom Login link */}
        <p className="mt-6 text-center text-xs text-muted-foreground">
          {isRtl ? "هل لديك حساب بالفعل؟" : "Already registered?"}{" "}
          <Link href="/login" className="text-brand-lime hover:underline font-semibold">
            {isRtl ? "تسجيل الدخول إلى بوابتك" : "Sign in to your portal"}
          </Link>
        </p>
      </div>
    </div>
  );
}
