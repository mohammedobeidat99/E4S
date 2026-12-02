import type { Translations } from "../types";

/**
 * E4S International Conference 2027 — Platform, RBAC Roles, Workflows & UI Dictionary
 * Covers all 11 platform roles, identity verification, two-stage submissions, and UI controls.
 */
export const PLATFORM_DICTIONARY: Translations = {
  // Roles Group Labels
  "roles.self_registration": {
    en: "Self-Registration Roles",
    ar: "أدوار التسجيل الذاتي",
  },
  "roles.admin_assigned": {
    en: "Committee & Admin-Assigned Roles",
    ar: "الأدوار المعتمدة من الإدارة واللجان",
  },
  "roles.select_hint": {
    en: "Select one or more roles that reflect your participation in E4S 2027.",
    ar: "اختر دوراً واحداً أو أكثر يمثل طبيعة مشاركتك في مؤتمر E4S الدولي 2027.",
  },

  // All 11 Authoritative Roles (7 Self-Registration + 4 Admin-Assigned)
  "role.attendee": { en: "Attendee", ar: "مشارك / حضور" },
  "role.author": { en: "Author", ar: "مؤلف / باحث" },
  "role.reviewer": { en: "Reviewer", ar: "محكّم علمي" },
  "role.startup_participant": {
    en: "Startup Participant",
    ar: "مشارك في تحدي الشركات الناشئة",
  },
  "role.student_competitor": {
    en: "Student Competitor",
    ar: "متسابق في تحدي الابتكار الطلابي",
  },
  "role.sponsor": { en: "Sponsor", ar: "راعٍ رسمي" },
  "role.exhibitor": { en: "Exhibitor", ar: "عارض" },
  "role.speaker": { en: "Speaker", ar: "متحدث رسمي" },
  "role.session_chair": { en: "Session Chair", ar: "رئيس جلسة علمية" },
  "role.committee_member": { en: "Committee Member", ar: "عضو لجنة" },
  "role.administrator": { en: "Administrator", ar: "مدير النظام والمؤتمر" },
  // Backward-compatible alias for legacy role checks
  "role.admin": { en: "Administrator", ar: "مدير النظام والمؤتمر" },

  // Role Descriptions
  "roleDesc.attendee": {
    en: "General conference participant with access to sessions, exhibition, and schedule.",
    ar: "مشارك في فعاليات المؤتمر مع صلاحية الوصول إلى الجلسات والمعرض والبرنامج الزمني.",
  },
  "roleDesc.author": {
    en: "Submit abstracts and full papers, track peer reviews, and upload camera-ready manuscripts.",
    ar: "تقديم الملخصات والأوراق البحثية الكاملة، ومتابعة التحكيم، ورفع النسخة النهائية للنشر.",
  },
  "roleDesc.reviewer": {
    en: "Evaluate assigned abstracts and papers under double-blind peer review.",
    ar: "تقييم الملخصات والأوراق البحثية الموكلة وفق نظام التحكيم الأعمى المزدوج.",
  },
  "roleDesc.startup_participant": {
    en: "Apply to the Startup Innovation Challenge and submit venture pitch decks.",
    ar: "التقديم في تحدي ابتكار الشركات الناشئة ورفع العروض التقديمية للمشاريع الريادية.",
  },
  "roleDesc.student_competitor": {
    en: "Compete in the Student Innovation Challenge with academic enrollment verification.",
    ar: "المشاركة في تحدي الابتكار الطلابي مع تقديم إثبات القيد الأكاديمي.",
  },
  "roleDesc.sponsor": {
    en: "Manage sponsorship tier deliverables, brand assets, and partner passes.",
    ar: "إدارة متطلبات الرعاية، والشعارات المؤسسية، وبطاقات الشركاء.",
  },
  "roleDesc.exhibitor": {
    en: "Manage exhibition booth specifications, team badges, and showcase profile.",
    ar: "إدارة مواصفات جناح العرض، وبطاقات فريق المعرض، والملف التعريفي.",
  },
  "roleDesc.speaker": {
    en: "Keynote and invited speaker profile with assigned conference sessions.",
    ar: "ملف المتحدث الرئيسي أو المدعو مع الجلسات المدرجة في البرنامج العلمي.",
  },
  "roleDesc.session_chair": {
    en: "Coordinate technical sessions, introduce presenters, and moderate Q&A.",
    ar: "إدارة الجلسات العلمية، وتقديم الباحثين، وتيسير النقاشات والأسئلة.",
  },
  "roleDesc.committee_member": {
    en: "Organizing and scientific committee member with scoped evaluation oversight.",
    ar: "عضو اللجنة العلمية أو التنظيمية مع صلاحيات الإشراف على المسارات.",
  },
  "roleDesc.administrator": {
    en: "Executive conference administrator with full governance and platform oversight.",
    ar: "مدير تنفيذي للمؤتمر بصلاحيات كاملة لإدارة المنصة والحوكمة.",
  },

  // Verification Statuses
  "status.pending_verification": {
    en: "Pending Verification",
    ar: "قيد التدقيق والاعتماد",
  },
  "status.approved": {
    en: "Verified & Approved",
    ar: "معتمد وموثق",
  },
  "status.rejected": {
    en: "Verification Rejected",
    ar: "تم رفض الاعتماد",
  },
  "status.needs_correction": {
    en: "Action Required / Re-upload",
    ar: "مطلوب تصحيح الوثيقة وإعادة الرفع",
  },

  // Identity Document Types
  "doc.national_id": { en: "National ID Card", ar: "بطاقة الهوية الوطنية" },
  "doc.passport": { en: "International Passport", ar: "جواز السفر" },
  "doc.student_id": { en: "University Student ID", ar: "البطاقة الجامعية للطالب" },
  "doc.enrollment_proof": {
    en: "Proof of Academic Enrollment",
    ar: "شهادة إثبات القيد الجامعي",
  },

  // Paper & Two-Stage Submission Statuses
  "paper.submitted": { en: "Submitted", ar: "تم التقديم" },
  "paper.under_review": { en: "Under Review", ar: "قيد التحكيم" },
  "paper.revision_required": {
    en: "Major Revision Required",
    ar: "مطلوب تعديلات جوهرية",
  },
  "paper.accepted_with_minor_revision": {
    en: "Accepted with Minor Revisions",
    ar: "مقبول مع تعديلات طفيفة",
  },
  "paper.accepted": {
    en: "Accepted for Presentation",
    ar: "مقبول للعرض العلمي",
  },
  "paper.rejected": { en: "Declined", ar: "غير مقبول" },
  "paper.camera_ready": {
    en: "Camera-Ready Received",
    ar: "تم استلام النسخة الجاهزة للنشر",
  },
  "paper.scheduled": {
    en: "Programmed / Scheduled",
    ar: "مُدرج في جدول الجلسات",
  },
  "paper.abstract_submitted": { en: "Abstract Submitted", ar: "تم تقديم الملخص" },
  "paper.abstract_under_review": {
    en: "Abstract Under Review",
    ar: "الملخص قيد التحكيم",
  },
  "paper.abstract_accepted": {
    en: "Abstract Accepted (Full Paper Unlocked)",
    ar: "تم قبول الملخص (تقديم الورقة الكاملة متاح)",
  },
  "paper.abstract_rejected": { en: "Abstract Declined", ar: "الملخص غير مقبول" },
  "paper.paper_submitted": {
    en: "Full Paper Submitted",
    ar: "تم تقديم الورقة الكاملة",
  },
  "paper.paper_under_review": {
    en: "Full Paper Under Review",
    ar: "الورقة الكاملة قيد التحكيم",
  },

  // Submission Stages
  "submission.stage.abstract": { en: "Stage 1: Abstract", ar: "المرحلة الأولى: الملخص" },
  "submission.stage.full_paper": {
    en: "Stage 2: Full Paper",
    ar: "المرحلة الثانية: الورقة الكاملة",
  },
  "submission.stage.camera_ready": {
    en: "Final: Camera-Ready",
    ar: "النسخة النهائية الجاهزة للنشر",
  },

  // Review Rubric & Recommendations
  "review.originality": { en: "Originality", ar: "الأصالة العلمية" },
  "review.methodology": { en: "Methodology", ar: "المنهجية البحثية" },
  "review.relevance": { en: "Relevance to E4S", ar: "الارتباط بمحاور E4S" },
  "review.clarity": { en: "Clarity & Structure", ar: "وضوح الصياغة والهيكلة" },
  "review.significance": { en: "Impact & Significance", ar: "الأهمية والأثر العلمي" },
  "review.rec.strong_accept": { en: "Strong Accept", ar: "قبول قوي" },
  "review.rec.accept": { en: "Accept", ar: "قبول" },
  "review.rec.weak_accept": { en: "Weak Accept", ar: "قبول مشروط" },
  "review.rec.minor_revision": { en: "Minor Revision", ar: "تعديلات طفيفة" },
  "review.rec.major_revision": { en: "Major Revision", ar: "تعديلات جوهرية" },
  "review.rec.reject": { en: "Reject", ar: "رفض" },

  // Auth & Portal
  "auth.signin_title": {
    en: "Sign In to E4S 2027 Portal",
    ar: "تسجيل الدخول إلى بوابة مؤتمر E4S 2027",
  },
  "auth.signin_subtitle": {
    en: "Access your submissions, peer reviews, challenge applications, and conference pass.",
    ar: "الوصول إلى أوراقك البحثية، ومهام التحكيم، وطلبات التحديات، وبطاقة المؤتمر.",
  },
  "auth.register_title": {
    en: "E4S 2027 Participant Registration",
    ar: "التسجيل في مؤتمر E4S الدولي 2027",
  },
  "auth.email": { en: "Email Address", ar: "البريد الإلكتروني" },
  "auth.password": { en: "Password", ar: "كلمة المرور" },
  "auth.confirm_password": { en: "Confirm Password", ar: "تأكيد كلمة المرور" },
  "auth.forgot_password": { en: "Forgot Password?", ar: "نسيت كلمة المرور؟" },
  "auth.no_account": {
    en: "Don't have an account yet?",
    ar: "ليس لديك حساب حتى الآن؟",
  },
  "auth.has_account": {
    en: "Already registered?",
    ar: "لديك حساب مسجل بالفعل؟",
  },

  // Portal Navigation & Labels
  "portal.title": { en: "Participant Portal", ar: "بوابة المشاركين والباحثين" },
  "portal.overview": { en: "Overview & Status", ar: "نظرة عامة والحالة" },
  "portal.submissions": { en: "My Submissions", ar: "أبحاثي ومشاركاتي" },
  "portal.new_submission": { en: "New Submission", ar: "تقديم مشاركة جديدة" },
  "portal.badge": { en: "Pass & Certificate", ar: "البطاقة والشهادة" },
  "portal.profile": { en: "Profile & Credentials", ar: "الملف الشخصي والوثائق" },
  "portal.public_site": { en: "Public Site", ar: "الموقع العام" },

  // Admin Navigation & Labels
  "admin.title": { en: "Executive Administration Desk", ar: "لوحة الإدارة التنفيذية للمؤتمر" },
  "admin.overview": { en: "Overview & Analytics", ar: "المؤشرات والتحليلات" },
  "admin.users": { en: "Users & Verification", ar: "المستخدمون وتدقيق الهويات" },
  "admin.papers": { en: "Papers & Review Hub", ar: "الأوراق العلمية والتحكيم" },
  "admin.reviewers": { en: "Reviewers Pool", ar: "هيئة المحكمين" },
  "admin.program": { en: "Program & Sessions", ar: "إدارة البرنامج والجلسات" },
  "admin.communications": { en: "Communications & Emails", ar: "المراسلات والقوالب" },
  "admin.audit": { en: "Security Audit Log", ar: "سجل التدقيق الأمني" },
  "admin.settings": { en: "Conference CMS & Settings", ar: "إعدادات المؤتمر والمحتوى" },

  // Common UI Controls
  "ui.loading": { en: "Loading...", ar: "جاري التحميل..." },
  "ui.save": { en: "Save Changes", ar: "حفظ التعديلات" },
  "ui.cancel": { en: "Cancel", ar: "إلغاء" },
  "ui.view": { en: "View Details", ar: "عرض التفاصيل" },
  "ui.edit": { en: "Edit", ar: "تعديل" },
  "ui.delete": { en: "Delete", ar: "حذف" },
  "ui.download": { en: "Download", ar: "تحميل" },
  "ui.upload": { en: "Upload File", ar: "رفع ملف" },
  "ui.search": { en: "Search...", ar: "بحث..." },
  "ui.filter": { en: "Filter", ar: "تصفية" },
  "ui.all": { en: "All", ar: "الكل" },
  "ui.back": { en: "Back", ar: "رجوع" },
  "ui.next": { en: "Next Step", ar: "الخطوة التالية" },
  "ui.submit": { en: "Submit", ar: "إرسال" },
  "ui.confirm": { en: "Confirm", ar: "تأكيد" },
  "ui.close": { en: "Close", ar: "إغلاق" },
  "ui.reset": { en: "Reset", ar: "إعادة تعيين" },
  "ui.export_csv": { en: "Export CSV", ar: "تصدير CSV" },
  "ui.no_results": { en: "No matching records found.", ar: "لم يتم العثور على نتائج مطابقة." },
  "ui.required_field": { en: "This field is required.", ar: "هذا الحقل مطلوب." },
  "ui.demo_accounts": { en: "Demo Accounts", ar: "حسابات تجريبية" },
  "ui.switch_to_ar": { en: "التبديل إلى العربية", ar: "التبديل إلى العربية" },
  "ui.switch_to_en": { en: "Switch to English", ar: "Switch to English" },
};
