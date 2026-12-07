"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/authService";
import {
  RegistrationFormData,
  DocumentType,
  UserRole,
  StudentProfileDetails,
  StartupProfileDetails,
  SponsorProfileDetails,
  ExhibitorProfileDetails,
} from "@/types/user";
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
  GraduationCap,
  Rocket,
  Briefcase,
  Store,
  BookOpen,
  Search,
  Ticket,
  ExternalLink,
} from "lucide-react";

const COUNTRIES_LIST: string[] = [
  "United States",
  "Jordan",
  "United Arab Emirates",
  "Saudi Arabia",
  "Qatar",
  "Kuwait",
  "Bahrain",
  "Oman",
  "Egypt",
  "Lebanon",
  "Palestine",
  "Iraq",
  "Morocco",
  "Tunisia",
  "Algeria",
  "United Kingdom",
  "Canada",
  "Germany",
  "France",
  "Italy",
  "Spain",
  "Netherlands",
  "Switzerland",
  "Sweden",
  "Norway",
  "Turkey",
  "India",
  "Pakistan",
  "China",
  "Japan",
  "South Korea",
  "Singapore",
  "Malaysia",
  "Indonesia",
  "Australia",
  "New Zealand",
  "Brazil",
  "Mexico",
  "South Africa",
  "Nigeria",
  "Kenya",
  "Other",
];

const ACADEMIC_DEGREES: string[] = [
  "Ph.D. / Doctorate",
  "Master's (M.Sc. / M.A. / MBA)",
  "Bachelor's (B.Sc. / B.A. / B.Eng.)",
  "M.D. / Professional Doctorate",
  "Associate / Diploma",
  "Undergraduate Student",
  "Other",
];

const INITIAL_FORM: RegistrationFormData = {
  email: "",
  password: "",
  confirmPassword: "",
  selectedRoles: ["author"],
  attendanceMode: "in_person",
  fullName: "",
  fullNameArabic: "",
  gender: "male",
  dateOfBirth: "",
  nationality: "United States",
  countryOfResidence: "United States",
  city: "",
  phoneNumber: "",
  title: "Dr.",
  institution: "",
  department: "",
  position: "",
  academicDegree: "",
  orcid: "",
  linkedin: "",
  participationType: "Presenter",
  studentDetails: {
    universityName: "",
    degreeLevel: "masters",
    expectedGraduation: "2027-05",
    advisorName: "",
  },
  startupDetails: {
    startupName: "",
    website: "",
    targetTrack: "Energy",
    prototypeStage: "mvp",
  },
  sponsorDetails: {
    organizationName: "",
    representativeTitle: "",
  },
  exhibitorDetails: {
    companyName: "",
  },
  idDocumentType: "national_id",
  idDocumentNumber: "",
  idExpiryDate: "2029-12-31",
  termsAccepted: false,
  privacyAccepted: false,
  dataProcessingConsent: false,
};

const STORAGE_DRAFT_KEY = "e4s_registration_draft_v2";

interface RoleOption {
  role: UserRole;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    role: "author",
    titleEn: "Author / Attendee",
    titleAr: "مؤلف / مشارك وحاضر للمؤتمر",
    descEn:
      "Submit abstracts and full papers to technical tracks for double-blind review or register as an attendee (no paper submission is required).",
    descAr:
      "تقديم ملخصات وأوراق بحثية محكمة للمسارات العلمية أو التسجيل كحاضر للمؤتمر (بدون اشتراط تقديم ورقة بحثية).",
    icon: BookOpen,
    tag: "Papers & Delegates",
  },
  {
    role: "student_competitor",
    titleEn: "Student Competitor",
    titleAr: "متسابق في التحدي الطلابي",
    descEn: "Participate in the Student Innovation Challenge with subsidized rates.",
    descAr: "المنافسة في تحدي الابتكار والتميز الطلابي مع رسوم تسجيل مخفضة.",
    icon: GraduationCap,
    tag: "Innovation Challenge",
  },
  {
    role: "startup_participant",
    titleEn: "Startup Venture",
    titleAr: "مؤسس شركة ناشئة",
    descEn: "Compete in the Startup Challenge, pitch to investors, and exhibit prototypes.",
    descAr: "المشاركة في تحدي الشركات الناشئة وعرض الحلول أمام المستثمرين.",
    icon: Rocket,
    tag: "Pitch Challenge",
  },
  {
    role: "reviewer",
    titleEn: "Peer Reviewer",
    titleAr: "محكّم علمي وخبير",
    descEn: "Join the scientific evaluation board for double-blind paper reviews.",
    descAr: "الانضمام إلى هيئة التحكيم العلمية لمراجعة الأوراق البحثية.",
    icon: Search,
    tag: "Scientific Board",
  },
  {
    role: "sponsor",
    titleEn: "Corporate Sponsor",
    titleAr: "شريك وراعٍ رسمي",
    descEn: "Support sustainability research with high executive brand visibility.",
    descAr: "رعاية برامج المؤتمر وبناء شراكات إستراتيجية مع الباحثين.",
    icon: Briefcase,
    tag: "Partnership",
  },
  {
    role: "exhibitor",
    titleEn: "Exhibitor Booth",
    titleAr: "عارض في المعرض المصاحب",
    descEn: "Showcase technology hardware and green solutions in the exhibition hall.",
    descAr: "حجز جناح تقني في المعرض المصاحب لعرض النماذج والتقنيات الخضراء.",
    icon: Store,
    tag: "Exhibition Hall",
  },
];

function RegisterWizardContent() {
  const { isRtl, t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState<RegistrationFormData>(INITIAL_FORM);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isCheckingStep1, setIsCheckingStep1] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);

  const cleanErrorMessage = (msg: string): string => {
    if (!msg) return "An unexpected error occurred. Please try again.";
    const lower = msg.toLowerCase();
    if (lower.includes("email-already-in-use")) {
      return "This email address is already registered in the conference. Please log in or use another email.";
    }
    if (lower.includes("invalid-email")) {
      return "The email address format is invalid.";
    }
    if (lower.includes("weak-password")) {
      return "Password must be at least 8 characters.";
    }
    if (lower.includes("network-request-failed")) {
      return "Network error. Please check your internet connection.";
    }
    const cleaned = msg
      .replace(/^Firebase:\s*/i, "")
      .replace(/\s*\(auth\/[^)]+\)\.?/gi, "")
      .trim();
    return cleaned || "Registration failed. Please verify your data and try again.";
  };

  // Read URL query param to pre-select role (e.g., /register?role=student_competitor)
  useEffect(() => {
    const roleParam = searchParams.get("role") as UserRole | null;
    if (roleParam && ROLE_OPTIONS.some((o) => o.role === roleParam)) {
      setFormData((prev) => ({
        ...prev,
        selectedRoles: [roleParam],
      }));
    }
  }, [searchParams]);

  // Restore draft
  useEffect(() => {
    try {
      const draft = localStorage.getItem(STORAGE_DRAFT_KEY);
      if (draft) {
        const parsed = JSON.parse(draft);
        setFormData((prev) => ({ ...prev, ...parsed }));
      }
    } catch {}
  }, []);

  // Autosave
  useEffect(() => {
    try {
      const { ...serializable } = formData;
      delete (serializable as any).idDocumentFile;
      delete (serializable as any).personalPhoto;
      localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(serializable));
    } catch {}
  }, [formData]);

  const updateField = (field: keyof RegistrationFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrorMsg(null);
    if (field === "email") {
      setEmailError(null);
    }
  };

  const handleEmailBlur = async () => {
    const trimmed = formData.email.trim();
    if (!trimmed || !trimmed.includes("@")) return;
    try {
      const res = await authService.checkEmailAvailable(trimmed);
      if (!res.available) {
        const clean = cleanErrorMessage(res.message || "");
        setEmailError(clean);
        setErrorMsg(clean);
      } else {
        setEmailError(null);
      }
    } catch {}
  };

  const toggleRole = (role: UserRole) => {
    setFormData((prev) => {
      const current = prev.selectedRoles || [];
      if (current.includes(role)) {
        if (current.length === 1) return prev; // Keep at least 1 role
        return { ...prev, selectedRoles: current.filter((r) => r !== role) };
      } else {
        return { ...prev, selectedRoles: [...current, role] };
      }
    });
    setErrorMsg(null);
  };

  const updateNestedField = (
    parent: "studentDetails" | "startupDetails" | "sponsorDetails" | "exhibitorDetails",
    key: string,
    value: any
  ) => {
    setFormData((prev) => ({
      ...prev,
      [parent]: {
        ...(prev[parent] as any),
        [key]: value,
      },
    }));
    setErrorMsg(null);
  };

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
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg(isRtl ? "حجم الملف يتجاوز الحد الأقصى (10 ميغابايت)" : "File exceeds maximum size of 10MB");
      return;
    }
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["jpg", "jpeg", "png", "pdf"].includes(ext)) {
      setErrorMsg(isRtl ? "صيغة الملف غير مدعومة. المقبول: JPG, PNG, PDF" : "Invalid file format. Allowed: JPG, PNG, PDF");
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

  const isRoleActive = (r: UserRole) => formData.selectedRoles.includes(r);

  const validateCurrentStep = (): boolean => {
    setErrorMsg(null);
    if (step === 1) {
      if (!formData.email || !formData.email.includes("@")) {
        setErrorMsg(isRtl ? "يرجى إدخال بريد إلكتروني صالح" : "Please provide a valid email address");
        return false;
      }
      if (!formData.password || formData.password.length < 8) {
        setErrorMsg(isRtl ? "كلمة المرور يجب أن لا تقل عن 8 خانات" : "Password must be at least 8 characters");
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setErrorMsg(isRtl ? "كلمتا المرور غير متطابقتين" : "Passwords do not match");
        return false;
      }
      if (!formData.selectedRoles || formData.selectedRoles.length === 0) {
        setErrorMsg(isRtl ? "يرجى تحديد دور واحد على الأقل للمشاركة" : "Please select at least one participation role");
        return false;
      }
    } else if (step === 2) {
      if (!formData.fullName.trim()) {
        setErrorMsg(isRtl ? "يرجى كتابة الاسم الكامل كما في وثيقة إثبات الهوية" : "Full legal name as in ID/Passport is required");
        return false;
      }
      if (!formData.phoneNumber.trim()) {
        setErrorMsg(isRtl ? "يرجى إدخال رقم الهاتف للتواصل" : "Phone number is required");
        return false;
      }
    } else if (step === 3) {
      if (isRoleActive("student_competitor")) {
        if (!formData.studentDetails?.universityName.trim()) {
          setErrorMsg(isRtl ? "يرجى إدخال اسم الجامعة أو الكلية للطالب" : "University / College name is required for student participants");
          return false;
        }
      }
      if (isRoleActive("startup_participant")) {
        if (!formData.startupDetails?.startupName.trim()) {
          setErrorMsg(isRtl ? "يرجى إدخال اسم الشركة الناشئة أو المشروع" : "Startup name is required");
          return false;
        }
      }
      if (isRoleActive("sponsor")) {
        if (!formData.sponsorDetails?.organizationName.trim()) {
          setErrorMsg(isRtl ? "يرجى إدخال اسم الجهة أو المؤسسة الراعية" : "Organization name is required for sponsors");
          return false;
        }
      }
      if (isRoleActive("exhibitor")) {
        if (!formData.exhibitorDetails?.companyName.trim()) {
          setErrorMsg(isRtl ? "يرجى إدخال اسم الشركة العارضة" : "Company name is required for exhibitors");
          return false;
        }
      }
      if (!formData.institution.trim()) {
        setErrorMsg(isRtl ? "يرجى إدخال اسم المؤسسة أو جهة العمل الرئيسية" : "Primary institution or affiliation is required");
        return false;
      }
    } else if (step === 4) {
      // Step 4 (ID Document) is optional during registration
      return true;
    } else if (step === 5) {
      if (!formData.termsAccepted || !formData.privacyAccepted || !formData.dataProcessingConsent) {
        setErrorMsg(isRtl ? "يجب الموافقة على الشروط وسياسة البيانات وقواعد المؤتمر للمتابعة" : "You must accept conference terms and data consent to register");
        return false;
      }
    }
    return true;
  };

  const nextStep = async () => {
    if (step === 1) {
      if (!validateCurrentStep()) return;
      setIsCheckingStep1(true);
      try {
        const res = await authService.validateAndPrepareAccount(formData.email, formData.password);
        if (!res.success) {
          const clean = cleanErrorMessage(res.message || "");
          setEmailError(clean);
          setErrorMsg(clean);
          window.scrollTo({ top: 100, behavior: "smooth" });
          return;
        }
        setEmailError(null);
        setErrorMsg(null);
        setStep(2);
        window.scrollTo({ top: 100, behavior: "smooth" });
      } catch (err: any) {
        const clean = cleanErrorMessage(err.message || "");
        setEmailError(clean);
        setErrorMsg(clean);
        window.scrollTo({ top: 100, behavior: "smooth" });
      } finally {
        setIsCheckingStep1(false);
      }
    } else {
      if (validateCurrentStep()) {
        setStep((prev) => Math.min(prev + 1, 5));
        window.scrollTo({ top: 100, behavior: "smooth" });
      }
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
      setErrorMsg(cleanErrorMessage(err.message || "Registration failed. Please check your data."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepLabels = [
    { num: 1, labelEn: "Account & Roles", labelAr: "الحساب والأدوار" },
    { num: 2, labelEn: "Personal Info", labelAr: "البيانات الشخصية" },
    { num: 3, labelEn: "Credentials", labelAr: "البيانات المهنية والتخصص" },
    { num: 4, labelEn: "ID Document (Optional)", labelAr: "توثيق الهوية (اختياري)" },
    { num: 5, labelEn: "Review & Submit", labelAr: "المراجعة والتأكيد" },
  ];

  const ArrowNext = isRtl ? ArrowLeft : ArrowRight;
  const ArrowPrev = isRtl ? ArrowRight : ArrowLeft;

  if (isSubmittedSuccess) {
    return (
      <div className="py-20 max-w-2xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-border/80 bg-card/90 backdrop-blur-sm p-8 sm:p-10 text-center shadow-xl">
          <div className="w-16 h-16 rounded-full bg-brand-emerald/15 border border-brand-emerald/40 flex items-center justify-center text-brand-lime mx-auto mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-brand-emerald/15 text-brand-lime border border-brand-emerald/30">
            {isRtl ? "تم استلام الطلب وبدء دورة التفعيل" : "REGISTRATION RECEIVED — 2-STEP ACTIVATION"}
          </span>

          <h2 className="text-2xl sm:text-3xl font-bold font-display text-foreground mt-4">
            {isRtl ? "تم تسجيل الحساب بنجاح!" : "Account Registered Successfully!"}
          </h2>

          <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
            {isRtl
              ? `أهلاً بك، ${formData.fullName}. يمر تفعيل حسابك بمرحلتين أساسيتين لضمان المصداقية الأكاديمية ومطابقة الهوية:`
              : `Welcome, ${formData.fullName}. Your account activation follows a 2-step process for academic authenticity and credential verification:`}
          </p>

          {/* 2-Step Activation Checklist */}
          <div className="mt-6 text-start space-y-3 max-w-lg mx-auto">
            {/* Step 1: Email Verification */}
            <div className="p-4 rounded-xl border border-brand-lime/30 bg-brand-lime/5 flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-brand-lime/20 text-brand-lime flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                1
              </div>
              <div>
                <h4 className="text-xs font-bold text-foreground">
                  {isRtl ? "الخطوة الأولى: تأكيد وتفعيل البريد الإلكتروني" : "Step 1: Confirm Email Address"}
                </h4>
                <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                  {isRtl
                    ? `تم إرسال رابط تأكيد الحساب إلى بريدك الإلكتروني (${formData.email}). يرجى فتح البريد والضغط على الرابط لتأكيد ملكية الحساب وتفعيله.`
                    : `A verification link has been sent to your email (${formData.email}). Please check your inbox and click the link to activate your account.`}
                </p>
              </div>
            </div>

            {/* Step 2: Admin Accreditation */}
            <div className="p-4 rounded-xl border border-border bg-muted/40 flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-muted text-muted-foreground flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                2
              </div>
              <div>
                <h4 className="text-xs font-bold text-foreground">
                  {isRtl ? "الخطوة الثانية: تدقيق وموافقة الإدارة (Admin Verification)" : "Step 2: Admin ID Accreditation"}
                </h4>
                <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                  {isRtl
                    ? "تقوم أمانة المؤتمر بتدقيق وثيقة الهوية المرفوعة ومطابقة الصفة الأكاديمية، وبمجرد الموافقة يتم فتح تقديم الأبحاث وتصاريح الحضور."
                    : "The Conference Directorate verifies your uploaded ID credentials. Once approved, submission and badge privileges unlock."}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-muted/60 border border-border/70 text-xs text-start space-y-2 max-w-lg mx-auto">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{isRtl ? "البريد الإلكتروني:" : "Email:"}</span>
              <span className="font-semibold text-foreground">{formData.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{isRtl ? "الأدوار المختارة:" : "Selected Roles:"}</span>
              <span className="font-semibold text-brand-lime">
                {formData.selectedRoles.join(", ")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{isRtl ? "نمط الحضور:" : "Attendance Mode:"}</span>
              <span className="font-semibold text-foreground">
                {formData.attendanceMode === "in_person"
                  ? isRtl ? "حضوري (جامعة ولاية كارولاينا الشمالية A&T)" : "In-Person (NC A&T)"
                  : isRtl ? "افتراضي عن بعد" : "Virtual"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{isRtl ? "حالة تدقيق الهوية:" : "ID Accreditation:"}</span>
              <span className="text-amber-400 font-bold font-mono">pending_verification</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/portal"
              className="px-6 py-3 rounded-lg text-xs font-bold bg-brand-gradient hover:bg-brand-gradient-hover text-ink-void shadow-glow-sm transition-all text-center"
            >
              {isRtl ? "الدخول إلى بوابتي" : "Enter Participant Portal"}
            </Link>
            <Link
              href="/"
              className="px-6 py-3 rounded-lg text-xs font-semibold border border-border/80 bg-card hover:bg-muted text-foreground transition-all text-center"
            >
              {isRtl ? "العودة للرئيسية" : "Return to Homepage"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16 md:py-20 bg-background transition-colors duration-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border/80 bg-card/80 text-foreground/90 shadow-sm mb-3 text-xs font-semibold">
            <Sparkles className="size-3.5 text-brand-lime" />
            <span>{isRtl ? "مؤتمر E4S الدولي 2027 • التسجيل الرسمي" : "E4S International Conference 2027 • Official Registration"}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-foreground tracking-tight">
            {isRtl ? "بوابة التسجيل والاعتماد للمؤتمر" : "Conference Registration & Credential Portal"}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto">
            {isRtl
              ? "سجل مشاركتك كباحث، أو طالب منافس، أو شركة ناشئة، أو راعٍ، أو مشارك عام مع توثيق الهوية المعتمد."
              : "Register as a researcher, student competitor, startup founder, sponsor, or attendee with verified credentials."}
          </p>
        </div>

        {/* Wizard Step Progress */}
        <div className="mb-8">
          {/* Mobile Compact Step Header */}
          <div className="sm:hidden flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-bold text-brand-lime font-mono">
              {isRtl ? `الخطوة ${step} من 5` : `Step ${step} of 5`}
            </span>
            <span className="text-xs font-bold text-foreground truncate max-w-[200px]">
              {isRtl ? stepLabels[step - 1].labelAr : stepLabels[step - 1].labelEn}
            </span>
          </div>

          {/* Desktop 5-step grid */}
          <div className="hidden sm:grid grid-cols-5 gap-2">
            {stepLabels.map((s) => {
              const isPast = step > s.num;
              const isCurrent = step === s.num;
              return (
                <button
                  key={s.num}
                  disabled={step < s.num}
                  onClick={() => setStep(s.num)}
                  className={`flex flex-col items-center py-2.5 text-center rounded-xl border transition-all ${
                    isCurrent
                      ? "border-brand-lime bg-brand-lime/10 text-brand-lime shadow-glow-sm"
                      : isPast
                      ? "border-brand-emerald/40 bg-brand-emerald/10 text-brand-lime"
                      : "border-border/80 bg-card/60 text-muted-foreground/60"
                  }`}
                >
                  <div className="size-6 rounded-full flex items-center justify-center text-xs font-bold mb-1 border border-current">
                    {isPast ? <CheckCircle2 className="size-3.5" /> : s.num}
                  </div>
                  <span className="text-[11px] font-semibold truncate max-w-[90%]">
                    {isRtl ? s.labelAr : s.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="w-full bg-muted/60 h-2 rounded-full mt-2 sm:mt-3 overflow-hidden">
            <div
              className="h-full bg-brand-gradient transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-400 text-xs font-semibold flex items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <AlertCircle className="size-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            {errorMsg.includes("مسجل مسبقاً") && (
              <Link
                href="/login"
                className="inline-flex items-center gap-1 font-bold underline hover:text-foreground shrink-0 text-xs px-3 py-1.5 rounded-lg bg-rose-500/20 text-foreground transition-colors"
              >
                <span>{isRtl ? "تسجيل الدخول الآن" : "Log In Now"}</span>
                <ArrowNext className="size-3.5" />
              </Link>
            )}
          </div>
        )}

        {/* Form Container */}
        <div className="rounded-2xl border border-border/80 bg-card/80 backdrop-blur-sm p-6 sm:p-10 shadow-xl">
          {/* STEP 1: Account Credentials & Role Multi-Select */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold font-display text-foreground pb-3 border-b border-border/70 flex items-center gap-2">
                <Lock className="size-5 text-brand-lime" />
                <span>{isRtl ? "الخطوة 1: الحساب وتحديد أدوار المشاركة" : "Step 1: Account & Role Selection"}</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "البريد الإلكتروني *" : "Email Address *"}
                  </label>
                  <div className="relative">
                    <Mail className="size-4 text-muted-foreground absolute start-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      onBlur={handleEmailBlur}
                      placeholder="scholar@university.edu"
                      className="w-full ps-10 pe-4 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                  {emailError && (
                    <div className="mt-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-400 text-xs flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="size-4 shrink-0" />
                        <span>{emailError}</span>
                      </div>
                      <Link
                        href="/login"
                        className="inline-flex items-center gap-1 font-bold underline hover:text-foreground shrink-0 text-xs px-2.5 py-1 rounded bg-rose-500/20 text-foreground transition-colors"
                      >
                        <span>{isRtl ? "تسجيل الدخول الآن" : "Log In"}</span>
                        <ArrowNext className="size-3" />
                      </Link>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "كلمة المرور *" : "Password *"}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => updateField("password", e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none pe-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute end-3 top-2.5 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  {/* Strength meter */}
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
                      {passwordStrength <= 1 ? "Weak" : passwordStrength === 2 ? "Fair" : passwordStrength === 3 ? "Good" : "Strong"}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "تأكيد كلمة المرور *" : "Confirm Password *"}
                  </label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => updateField("confirmPassword", e.target.value)}
                    placeholder="Re-type password"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>

              {/* Attendance Mode */}
              <div className="pt-4 border-t border-border/70">
                <label className="block text-xs font-semibold text-foreground mb-2">
                  {isRtl ? "نمط الحضور المفضل:" : "Attendance Mode:"}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updateField("attendanceMode", "in_person")}
                    className={`p-3 rounded-xl border text-start flex items-center justify-between transition-all ${
                      formData.attendanceMode === "in_person"
                        ? "border-brand-lime bg-brand-lime/10 text-brand-lime shadow-glow-sm"
                        : "border-border/80 bg-muted/30 text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold block">
                        {isRtl ? "حضوري في جامعة ولاية كارولاينا الشمالية A&T" : "In-Person (Greensboro, NC, USA)"}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {isRtl ? "الوصول للقاعات، المعارض، ووجبات الضيافة" : "Access to physical halls, exhibits, & banquets"}
                      </span>
                    </div>
                    {formData.attendanceMode === "in_person" && <CheckCircle2 className="size-4 shrink-0 text-brand-lime" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => updateField("attendanceMode", "virtual")}
                    className={`p-3 rounded-xl border text-start flex items-center justify-between transition-all ${
                      formData.attendanceMode === "virtual"
                        ? "border-brand-lime bg-brand-lime/10 text-brand-lime shadow-glow-sm"
                        : "border-border/80 bg-muted/30 text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold block">
                        {isRtl ? "افتراضي عن بعد (عبر المنصة)" : "Virtual Delegate (Global Stream)"}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {isRtl ? "بث حي للجلسات وشهادة حضور رقمية" : "Live stream access & digital certificate"}
                      </span>
                    </div>
                    {formData.attendanceMode === "virtual" && <CheckCircle2 className="size-4 shrink-0 text-brand-lime" />}
                  </button>
                </div>
              </div>

              {/* 7 Self-Registration Roles Multi-Select Cards */}
              <div className="pt-4 border-t border-border/70">
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-xs font-bold text-foreground">
                    {isRtl ? "اختر أدوار المشاركة (يمكن اختيار أكثر من دور) *" : "Select Your Roles (Multi-select supported) *"}
                  </label>
                  <span className="text-[11px] font-mono text-brand-lime">
                    {formData.selectedRoles.length} {isRtl ? "أدوار محددة" : "selected"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {ROLE_OPTIONS.map((opt) => {
                    const selected = isRoleActive(opt.role);
                    const Icon = opt.icon;

                    return (
                      <button
                        key={opt.role}
                        type="button"
                        onClick={() => toggleRole(opt.role)}
                        className={`p-3.5 rounded-xl border text-start transition-all relative flex flex-col justify-between ${
                          selected
                            ? "border-brand-lime bg-brand-lime/10 shadow-glow-sm"
                            : "border-border/80 bg-muted/30 hover:border-border hover:bg-muted/50"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="size-8 rounded-lg bg-muted flex items-center justify-center text-brand-lime border border-border/70">
                              <Icon className="size-4" />
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-muted border border-border/70 text-muted-foreground">
                              {opt.tag}
                            </span>
                          </div>

                          <h3 className="text-xs font-bold text-foreground">
                            {isRtl ? opt.titleAr : opt.titleEn}
                          </h3>
                          <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                            {isRtl ? opt.descAr : opt.descEn}
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-border/60 flex items-center justify-between text-[11px]">
                          <span className={selected ? "text-brand-lime font-bold" : "text-muted-foreground"}>
                            {selected ? (isRtl ? "✓ محدد" : "✓ Selected") : (isRtl ? "+ تحديد" : "+ Select")}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Legal Personal Information */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold font-display text-foreground pb-3 border-b border-border/70 flex items-center gap-2">
                <User className="size-5 text-brand-lime" />
                <span>{isRtl ? "الخطوة 2: البيانات الشخصية الرسمية" : "Step 2: Legal Personal Details"}</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Full Legal Name (as in Passport/ID) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    placeholder="e.g. Dr. Jane Smith"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "الجنس *" : "Gender *"}
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => updateField("gender", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  >
                    <option value="male">{isRtl ? "ذكر" : "Male"}</option>
                    <option value="female">{isRtl ? "أنثى" : "Female"}</option>
                    <option value="prefer_not_to_say">{isRtl ? "أفضل عدم التحديد" : "Prefer not to say"}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Date of Birth (Optional)
                  </label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => updateField("dateOfBirth", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Phone Number (with country code) *
                  </label>
                  <div className="relative">
                    <Phone className="size-4 text-muted-foreground absolute start-3 top-3" />
                    <input
                      type="tel"
                      required
                      value={formData.phoneNumber}
                      onChange={(e) => updateField("phoneNumber", e.target.value)}
                      placeholder="+1 336 285 7000"
                      className="w-full ps-10 pe-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Nationality *
                  </label>
                  <select
                    value={formData.nationality}
                    onChange={(e) => updateField("nationality", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  >
                    {COUNTRIES_LIST.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Country of Residence *
                  </label>
                  <select
                    value={formData.countryOfResidence}
                    onChange={(e) => updateField("countryOfResidence", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  >
                    {COUNTRIES_LIST.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    City (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="e.g. Greensboro"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Professional & Role-Specific Credentials */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold font-display text-foreground pb-3 border-b border-border/70 flex items-center gap-2">
                <Building className="size-5 text-brand-lime" />
                <span>{isRtl ? "الخطوة 3: البيانات المهنية والتخصصات" : "Step 3: Professional & Role Details"}</span>
              </h2>

              {/* Base Organization Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "المؤسسة / الجامعة / الشركة الأساسية *" : "Primary Institution / Affiliation *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.institution}
                    onChange={(e) => updateField("institution", e.target.value)}
                    placeholder="e.g. North Carolina A&T State University"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Department / Faculty (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => updateField("department", e.target.value)}
                    placeholder="e.g. College of Engineering"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Job Title / Position (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.position}
                    onChange={(e) => updateField("position", e.target.value)}
                    placeholder="e.g. Associate Professor / Founder"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Academic Degree (Optional)
                  </label>
                  <select
                    value={formData.academicDegree}
                    onChange={(e) => updateField("academicDegree", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  >
                    <option value="">Select Academic Degree (Optional)</option>
                    {ACADEMIC_DEGREES.map((deg) => (
                      <option key={deg} value={deg}>
                        {deg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Conditional Section: Student Challenge Details */}
              {isRoleActive("student_competitor") && (
                <div className="p-4 rounded-xl border border-brand-lime/30 bg-brand-lime/5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-brand-lime">
                    <GraduationCap className="size-4" />
                    <span>{isRtl ? "بيانات تحدي الابتكار والتميز الطلابي" : "Student Innovation Challenge Details"}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        {isRtl ? "اسم الجامعة أو الكلية *" : "University / College Name *"}
                      </label>
                      <input
                        type="text"
                        value={formData.studentDetails?.universityName || ""}
                        onChange={(e) => updateNestedField("studentDetails", "universityName", e.target.value)}
                        placeholder="e.g. North Carolina A&T State University"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        {isRtl ? "المستوى الدراسي *" : "Degree Program Level *"}
                      </label>
                      <select
                        value={formData.studentDetails?.degreeLevel || "masters"}
                        onChange={(e) => updateNestedField("studentDetails", "degreeLevel", e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      >
                        <option value="undergraduate">{isRtl ? "بكالوريوس (Undergraduate)" : "Undergraduate"}</option>
                        <option value="masters">{isRtl ? "ماجستير (Master's)" : "Master's"}</option>
                        <option value="phd">{isRtl ? "دكتوراه (Ph.D. Candidate)" : "Ph.D. Candidate"}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        {isRtl ? "اسم المشرف الأكاديمي" : "Faculty Advisor / Supervisor Name"}
                      </label>
                      <input
                        type="text"
                        value={formData.studentDetails?.advisorName || ""}
                        onChange={(e) => updateNestedField("studentDetails", "advisorName", e.target.value)}
                        placeholder="e.g. Prof. Michael Davis"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        {isRtl ? "تاريخ التخرج المتوقع" : "Expected Graduation Date"}
                      </label>
                      <input
                        type="month"
                        value={formData.studentDetails?.expectedGraduation || "2027-05"}
                        onChange={(e) => updateNestedField("studentDetails", "expectedGraduation", e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Conditional Section: Startup Challenge Details */}
              {isRoleActive("startup_participant") && (
                <div className="p-4 rounded-xl border border-brand-emerald/30 bg-brand-emerald/5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-brand-emerald">
                    <Rocket className="size-4" />
                    <span>{isRtl ? "بيانات تحدي الشركات الناشئة والابتكار" : "Startup Innovation Challenge Details"}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        {isRtl ? "اسم الشركة الناشئة أو المشروع *" : "Startup / Venture Name *"}
                      </label>
                      <input
                        type="text"
                        value={formData.startupDetails?.startupName || ""}
                        onChange={(e) => updateNestedField("startupDetails", "startupName", e.target.value)}
                        placeholder="e.g. SolarGrid Robotics"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        {isRtl ? "الموقع الإلكتروني أو رابط العرض" : "Website or Demo URL"}
                      </label>
                      <input
                        type="url"
                        value={formData.startupDetails?.website || ""}
                        onChange={(e) => updateNestedField("startupDetails", "website", e.target.value)}
                        placeholder="https://solargrid.tech"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        {isRtl ? "المسار التقني للمشروع" : "Innovation Domain / Track"}
                      </label>
                      <select
                        value={formData.startupDetails?.targetTrack || "Energy"}
                        onChange={(e) => updateNestedField("startupDetails", "targetTrack", e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      >
                        <option value="Energy">Energy (Renewable & Smart Grids)</option>
                        <option value="Engineering">Engineering (Advanced Systems & Robotics)</option>
                        <option value="Environment">Environment (Pollution & Resource Tech)</option>
                        <option value="Sustainability">Sustainability (Circular Economy & Mobility)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        {isRtl ? "مرحلة نضوج النموذج" : "Prototype / Venture Stage"}
                      </label>
                      <select
                        value={formData.startupDetails?.prototypeStage || "mvp"}
                        onChange={(e) => updateNestedField("startupDetails", "prototypeStage", e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      >
                        <option value="idea">{isRtl ? "فكرة / نموذج أولي معملي" : "Concept / Lab Prototype"}</option>
                        <option value="prototype">{isRtl ? "نموذج تجريبي قيد الاختبار" : "Working Prototype"}</option>
                        <option value="mvp">{isRtl ? "منتج جاهز للسوق (MVP)" : "Minimum Viable Product (MVP)"}</option>
                        <option value="commercialized">{isRtl ? "شركة في مرحلة النمو التجاري" : "Commercialized / Revenue Generating"}</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Conditional Section: Sponsor Details */}
              {isRoleActive("sponsor") && (
                <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                    <Briefcase className="size-4" />
                    <span>Sponsor Organization Details</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        Sponsor Entity Name *
                      </label>
                      <input
                        type="text"
                        value={formData.sponsorDetails?.organizationName || ""}
                        onChange={(e) => updateNestedField("sponsorDetails", "organizationName", e.target.value)}
                        placeholder="e.g. Global Sustainability Council"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        Representative Title (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.sponsorDetails?.representativeTitle || ""}
                        onChange={(e) => updateNestedField("sponsorDetails", "representativeTitle", e.target.value)}
                        placeholder="e.g. Director of Partnerships"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    You will choose and manage your sponsorship package directly inside your Sponsor Portal after signing in.
                  </p>
                </div>
              )}

              {/* Conditional Section: Exhibitor Details */}
              {isRoleActive("exhibitor") && (
                <div className="p-4 rounded-xl border border-brand-lime/30 bg-brand-lime/5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-brand-lime">
                    <Store className="size-4" />
                    <span>Exhibitor Company Details</span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      Exhibitor Company / Organization Name *
                    </label>
                    <input
                      type="text"
                      value={formData.exhibitorDetails?.companyName || ""}
                      onChange={(e) => updateNestedField("exhibitorDetails", "companyName", e.target.value)}
                      placeholder="e.g. GreenTech Solutions Inc."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-card text-foreground text-xs focus:border-brand-lime focus:outline-none"
                    />
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    You will select your exhibition booth package and optional add-ons directly inside your Exhibitor Portal after signing in.
                  </p>
                </div>
              )}

              {/* Author / Reviewer academic links */}
              {(isRoleActive("author") || isRoleActive("reviewer")) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-border/60">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      ORCID Identifier (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.orcid}
                      onChange={(e) => updateField("orcid", e.target.value)}
                      placeholder="0000-0002-1825-0097"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      LinkedIn / Scholar URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={formData.linkedin}
                      onChange={(e) => updateField("linkedin", e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Identity & Credential Documents */}
          {step === 4 && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold font-display text-foreground pb-3 border-b border-border/70 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <ShieldCheck className="size-5 text-brand-lime" />
                  <span>{isRtl ? "الخطوة 4: توثيق الهوية والاعتماد الرسمي (اختياري)" : "Step 4: Identity & Accreditation Verification (Optional)"}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-brand-lime/10 text-brand-lime border border-brand-lime/25">
                  Optional
                </span>
              </h2>

              <div className="p-3.5 rounded-xl bg-brand-emerald/10 border border-brand-emerald/25 text-xs text-foreground/90 flex items-start gap-3">
                <ShieldCheck className="size-4 text-brand-lime shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {isRtl
                    ? "هذه الخطوة اختيارية أثناء التسجيل — يمكنك رفع وثيقة الهوية الآن أو تجاوز هذه الخطوة وإضافتها لاحقاً من ملفك الشخصي."
                    : "This step is optional during registration. You may upload your identity document now, or click Next Step to skip and upload it later from your profile."}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "نوع الوثيقة الرسمية (اختياري)" : "Identity Document Type (Optional)"}
                  </label>
                  <select
                    value={formData.idDocumentType}
                    onChange={(e) => updateField("idDocumentType", e.target.value as DocumentType)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none"
                  >
                    <option value="national_id">{isRtl ? "بطاقة الهوية الوطنية" : "National Identity Card"}</option>
                    <option value="passport">{isRtl ? "جواز السفر الدولي" : "International Passport"}</option>
                    {isRoleActive("student_competitor") && (
                      <>
                        <option value="student_id">{isRtl ? "البطاقة الجامعية للطلاب (Student ID)" : "University Student ID Card"}</option>
                        <option value="enrollment_proof">{isRtl ? "إثبات قيد دراسي رسمي" : "Official Proof of Enrollment"}</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    {isRtl ? "رقم الوثيقة الرسمية (اختياري)" : "Document Identification Number (Optional)"}
                  </label>
                  <input
                    type="text"
                    value={formData.idDocumentNumber}
                    onChange={(e) => updateField("idDocumentNumber", e.target.value)}
                    placeholder="e.g. P12345678 / ID-987654"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border/80 bg-muted/40 text-foreground text-xs focus:border-brand-lime focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Drag & Drop File Upload */}
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-2">
                  {isRtl ? "رفع ملف أو صورة الوثيقة (JPG, PNG, PDF بحد أقصى 10MB) — اختياري" : "Upload Document File (JPG, PNG, PDF up to 10MB) — Optional"}
                </label>

                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      handleFileUpload(e.dataTransfer.files[0]);
                    }
                  }}
                  className="rounded-xl border-2 border-dashed border-border/80 bg-muted/20 hover:border-brand-lime/60 hover:bg-brand-lime/5 transition-all p-6 text-center cursor-pointer relative"
                >
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUpload(e.target.files[0]);
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />

                  <div className="flex flex-col items-center">
                    <Upload className="size-8 text-brand-lime mb-2" />
                    <span className="text-xs font-bold text-foreground">
                      {formData.idDocumentFileName
                        ? formData.idDocumentFileName
                        : isRtl ? "اسحب الملف وأفلته هنا أو اضغط للاختيار" : "Drag and drop your document here, or click to browse"}
                    </span>
                    <span className="text-[11px] text-muted-foreground mt-1">
                      {isRtl ? "الحد الأقصى 10 ميغابايت • صيغ مدعومة: JPG, PNG, PDF" : "Max 10MB • Supported formats: JPG, PNG, PDF"}
                    </span>
                  </div>
                </div>

                {formData.idDocumentFileName && (
                  <div className="mt-3 p-3 rounded-lg border border-border/80 bg-card flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-foreground font-medium">
                      <FileText className="size-4 text-brand-lime" />
                      <span>{formData.idDocumentFileName}</span>
                    </div>
                    <span className="text-brand-lime font-semibold">✓ {isRtl ? "جاهز للإرسال" : "Ready"}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 5: Review, Consent & Submission */}
          {step === 5 && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold font-display text-foreground pb-3 border-b border-border/70 flex items-center gap-2">
                <CheckCircle2 className="size-5 text-brand-lime" />
                <span>{isRtl ? "الخطوة 5: مراجعة البيانات والإقرارات الرسمية" : "Step 5: Review, Consent & Submit"}</span>
              </h2>

              {/* Summary Card */}
              <div className="p-4 rounded-xl border border-border/80 bg-muted/30 space-y-3 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                  <span className="text-muted-foreground">{isRtl ? "الأدوار المحددة:" : "Selected Roles:"}</span>
                  <div className="flex flex-wrap gap-1">
                    {formData.selectedRoles.map((r) => (
                      <span key={r} className="px-2 py-0.5 rounded-full bg-brand-emerald/15 text-brand-lime border border-brand-emerald/30 font-bold">
                        {r}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between pb-2 border-b border-border/60">
                  <span className="text-muted-foreground">{isRtl ? "الاسم القانوني:" : "Legal Name:"}</span>
                  <span className="font-semibold text-foreground">{formData.fullName}</span>
                </div>

                <div className="flex justify-between pb-2 border-b border-border/60">
                  <span className="text-muted-foreground">{isRtl ? "البريد الإلكتروني:" : "Email:"}</span>
                  <span className="font-semibold text-foreground">{formData.email}</span>
                </div>

                <div className="flex justify-between pb-2 border-b border-border/60">
                  <span className="text-muted-foreground">{isRtl ? "المؤسسة / الجامعة:" : "Institution:"}</span>
                  <span className="font-semibold text-foreground">{formData.institution}</span>
                </div>

                <div className="flex justify-between pb-2 border-b border-border/60">
                  <span className="text-muted-foreground">{isRtl ? "نمط الحضور:" : "Attendance Mode:"}</span>
                  <span className="font-semibold text-foreground">
                    {formData.attendanceMode === "in_person"
                      ? isRtl ? "حضوري في جامعة ولاية كارولاينا الشمالية A&T" : "In-Person (Greensboro, NC, USA)"
                      : isRtl ? "افتراضي عن بعد" : "Virtual"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">{isRtl ? "وثيقة الإثبات المرفوعة:" : "Verification Document:"}</span>
                  <span className={`font-mono ${formData.idDocumentFileName ? "text-brand-lime" : "text-muted-foreground"}`}>
                    {formData.idDocumentFileName || "Not Uploaded (Optional)"}
                  </span>
                </div>
              </div>

              {/* Consent & Agreement Summary Box */}
              <div className="p-4 sm:p-5 rounded-xl border border-brand-emerald/30 bg-brand-emerald/5 space-y-2.5 text-xs leading-relaxed">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <ShieldCheck className="size-4 text-brand-lime shrink-0" />
                    <span>Consent &amp; Agreement</span>
                  </h3>
                  <Link
                    href="/policies"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-lime hover:underline underline-offset-4"
                  >
                    <span>Read Full Policies</span>
                    <ExternalLink className="size-3" />
                  </Link>
                </div>
                <p className="text-foreground/85">
                  By registering for E4S International Conference 2027, you agree to the conference{" "}
                  <Link
                    href="/policies#terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-lime font-semibold underline underline-offset-2 hover:text-brand-emerald"
                  >
                    Terms &amp; Conditions
                  </Link>
                  ,{" "}
                  <Link
                    href="/policies#credentials"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-lime font-semibold underline underline-offset-2 hover:text-brand-emerald"
                  >
                    Privacy Policy
                  </Link>
                  , and{" "}
                  <Link
                    href="/policies#terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-lime font-semibold underline underline-offset-2 hover:text-brand-emerald"
                  >
                    Academic Participation Policies
                  </Link>
                  . You consent to the processing of your personal information for conference administration, communications, publication activities, and related event operations. You also acknowledge compliance with E4S academic integrity, ethical conduct, and intellectual property requirements.
                </p>
              </div>

              {/* Consent Checkboxes */}
              <div className="space-y-3.5 text-xs">
                <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl border border-border/70 bg-muted/20 hover:border-brand-lime/40 transition-colors">
                  <input
                    type="checkbox"
                    checked={formData.termsAccepted}
                    onChange={(e) => updateField("termsAccepted", e.target.checked)}
                    className="mt-0.5 rounded border-border text-brand-lime focus:ring-brand-lime shrink-0"
                  />
                  <span className="text-foreground/90 leading-relaxed">
                    I have read and agree to the E4S International Conference 2027{" "}
                    <Link
                      href="/policies#terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-brand-lime font-semibold underline underline-offset-2 hover:text-brand-emerald"
                    >
                      Terms &amp; Conditions, Privacy Policy, and Academic Participation Policies
                    </Link>
                    .
                  </span>
                </label>

                <div className="p-3 rounded-xl border border-border/70 bg-muted/20 hover:border-brand-lime/40 transition-colors space-y-2.5">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.privacyAccepted}
                      onChange={(e) => updateField("privacyAccepted", e.target.checked)}
                      className="mt-0.5 rounded border-border text-brand-lime focus:ring-brand-lime shrink-0"
                    />
                    <span className="text-foreground/90 leading-relaxed">
                      I consent to the{" "}
                      <Link
                        href="/policies#credentials"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-brand-lime font-semibold underline underline-offset-2 hover:text-brand-emerald"
                      >
                        E4S Privacy Policy
                      </Link>{" "}
                      and to the secure storage and processing of my submitted credentials and supporting information for accreditation, verification, audit, and conference administration purposes.
                    </span>
                  </label>
                  <p className="text-[11px] text-muted-foreground leading-relaxed ps-6">
                    By providing academic, professional, or organizational credentials, you authorize E4S International Conference 2027 to securely collect, verify, store, and process such information solely for accreditation, participant verification, academic review, audit compliance, conference administration, and related event operations. Credential information will be used only by authorized E4S personnel and approved service providers and will not be sold or disclosed to unrelated third parties except where required by law or with your consent.
                  </p>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl border border-border/70 bg-muted/20 hover:border-brand-lime/40 transition-colors">
                  <input
                    type="checkbox"
                    checked={formData.dataProcessingConsent}
                    onChange={(e) => updateField("dataProcessingConsent", e.target.checked)}
                    className="mt-0.5 rounded border-border text-brand-lime focus:ring-brand-lime shrink-0"
                  />
                  <span className="text-foreground/90 leading-relaxed">
                    I certify that all information, qualifications, credentials, affiliations, and supporting documents submitted to E4S International Conference 2027 are true, accurate, complete, and authentic to the best of my knowledge.{" "}
                    <Link
                      href="/policies#certification"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-brand-lime font-semibold underline underline-offset-2 hover:text-brand-emerald"
                    >
                      (View Certification Terms)
                    </Link>
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 pt-6 border-t border-border/70 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold border border-border/80 bg-card hover:bg-muted text-foreground transition-all min-h-[44px]"
              >
                <ArrowPrev className="size-4" />
                <span>{isRtl ? "السابق" : "Back"}</span>
              </button>
            ) : (
              <div className="hidden sm:block" />
            )}

            {step < 5 ? (
              <button
                type="button"
                disabled={isCheckingStep1}
                onClick={nextStep}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-brand-gradient hover:bg-brand-gradient-hover text-ink-void shadow-glow-sm hover:shadow-glow-md transition-all disabled:opacity-60 min-h-[44px]"
              >
                <span>
                  {isCheckingStep1
                    ? isRtl
                      ? "جارٍ التحقق من الحساب..."
                      : "Verifying Account..."
                    : isRtl
                    ? "التالي"
                    : "Next Step"}
                </span>
                <ArrowNext className="size-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleFinalSubmit}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-xs font-bold bg-brand-gradient hover:bg-brand-gradient-hover text-ink-void shadow-glow-md hover:scale-[1.01] transition-all disabled:opacity-50 min-h-[44px]"
              >
                <ShieldCheck className="size-4" />
                <span>{isSubmitting ? (isRtl ? "جارِ إرسال وتوثيق الطلب..." : "Submitting Credentials...") : (isRtl ? "تأكيد وإرسال طلب التسجيل" : "Confirm & Submit Registration")}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterWizardPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-muted-foreground text-xs">
          Loading registration portal...
        </div>
      }
    >
      <RegisterWizardContent />
    </Suspense>
  );
}
