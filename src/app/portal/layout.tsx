"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { XmergMark } from "@/components/brand/XmergLogo";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { ForcePasswordChangeModal } from "@/components/auth/ForcePasswordChangeModal";
import { UserRole } from "@/types/user";
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  Award,
  Building2,
  User,
  ShieldCheck,
  AlertCircle,
  Globe,
  Moon,
  Sun,
  LogOut,
  Lock,
  Calendar,
  Shield,
  Layers,
  Sparkles,
  ChevronDown,
  ExternalLink,
  Briefcase,
  CheckCircle2,
  Store,
} from "lucide-react";

interface RoleNavConfig {
  portalTitleEn: string;
  portalTitleAr: string;
  roleBadgeEn: string;
  roleBadgeAr: string;
  links: Array<{
    href: string;
    labelEn: string;
    labelAr: string;
    icon: React.ComponentType<{ className?: string }>;
    requiresApproved?: boolean;
    highlight?: boolean;
    external?: boolean;
  }>;
}

function getRoleNavConfig(role: string): RoleNavConfig {
  switch (role) {
    case "reviewer":
      return {
        portalTitleEn: "PEER REVIEWER DESK",
        portalTitleAr: "بوابة المحكّمين الأكاديميين",
        roleBadgeEn: "Peer Reviewer",
        roleBadgeAr: "محكّم أقران معتمد",
        links: [
          { href: "/portal", labelEn: "Reviewer Workspace", labelAr: "مساحة التحكيم والمهام", icon: LayoutDashboard },
          { href: "/portal/submissions", labelEn: "Assigned Manuscripts", labelAr: "الأبحاث المسندة للتقييم", icon: FileText },
          { href: "/schedule", labelEn: "Conference Program", labelAr: "برنامج وجلسات المؤتمر", icon: Calendar },
          { href: "/portal/badge", labelEn: "Reviewer Pass", labelAr: "تصريح وبطاقة المحكّم", icon: Award },
          { href: "/portal/profile", labelEn: "Academic Profile & Expertise", labelAr: "الملف والتخصصات الدقيقة", icon: User },
        ],
      };

    case "attendee":
      return {
        portalTitleEn: "CONFERENCE DELEGATE PORTAL",
        portalTitleAr: "بوابة الحضور والمشاركين",
        roleBadgeEn: "Conference Delegate",
        roleBadgeAr: "مشارك وحاضر معتمد",
        links: [
          { href: "/portal", labelEn: "Delegate Overview", labelAr: "نظرة عامة للمشارك", icon: LayoutDashboard },
          { href: "/schedule", labelEn: "Conference Program", labelAr: "جدول وبرنامج المؤتمر", icon: Calendar },
          { href: "/portal/badge", labelEn: "Entry Pass & QR Code", labelAr: "بطاقة الدخول ورمز QR", icon: Award },
          { href: "/portal/profile", labelEn: "Delegate Profile", labelAr: "الملف الشخصي والبيانات", icon: User },
        ],
      };

    case "sponsor":
      return {
        portalTitleEn: "SPONSOR PORTAL",
        portalTitleAr: "بوابة الرعاة الرسميين",
        roleBadgeEn: "Corporate Sponsor",
        roleBadgeAr: "شريك راعي معتمد",
        links: [
          { href: "/portal", labelEn: "Sponsor Overview", labelAr: "نظرة عامة للراعي", icon: LayoutDashboard },
          { href: "/portal/sponsor", labelEn: "Sponsorship Packages & Hub", labelAr: "باقات الرعاية والملف", icon: Award },
          { href: "/portal/badge", labelEn: "Team Passes & Badges", labelAr: "تصاريح وبطاقات الفريق", icon: Building2 },
          { href: "/portal/profile", labelEn: "Organization Profile", labelAr: "ملف المؤسسة والبيانات", icon: User },
        ],
      };

    case "exhibitor":
      return {
        portalTitleEn: "EXHIBITOR PORTAL",
        portalTitleAr: "بوابة العارضين والأجنحة",
        roleBadgeEn: "Conference Exhibitor",
        roleBadgeAr: "عارض تجاري وتقني",
        links: [
          { href: "/portal", labelEn: "Exhibitor Overview", labelAr: "نظرة عامة للعارض", icon: LayoutDashboard },
          { href: "/portal/exhibitor", labelEn: "Exhibitor Booth & Packages", labelAr: "باقات العارضين والجناح", icon: Store },
          { href: "/portal/badge", labelEn: "Exhibitor Passes & Badges", labelAr: "تصاريح وبطاقات العارضين", icon: Award },
          { href: "/portal/profile", labelEn: "Company Profile", labelAr: "ملف الشركة والبيانات", icon: User },
        ],
      };

    case "student_competitor":
    case "startup_participant":
      return {
        portalTitleEn: role === "startup_participant" ? "STARTUP EXPO PORTAL" : "STUDENT INNOVATION PORTAL",
        portalTitleAr: role === "startup_participant" ? "بوابة الشركات الناشئة والريادة" : "بوابة تحديات الابتكار والطلبة",
        roleBadgeEn: role === "startup_participant" ? "Startup Founder" : "Student Competitor",
        roleBadgeAr: role === "startup_participant" ? "رائد أعمال / شركة ناشئة" : "متسابق ابتكار طلابي",
        links: [
          { href: "/portal", labelEn: "Innovation Workspace", labelAr: "منصة الابتكار والمنافسة", icon: LayoutDashboard },
          { href: "/portal/submissions/new", labelEn: "Submit Pitch / Prototype", labelAr: "تقديم النموذج والعرض", icon: PlusCircle, requiresApproved: true },
          { href: "/portal/submissions", labelEn: "My Submissions", labelAr: "متابعة مشروعي والتقييم", icon: FileText },
          { href: "/schedule", labelEn: "Demo & Pitch Schedule", labelAr: "مواعيد العروض التقديمية", icon: Calendar },
          { href: "/portal/badge", labelEn: "Competitor Pass", labelAr: "بطاقة المتسابق", icon: Award },
          { href: "/portal/profile", labelEn: "Team & Project Profile", labelAr: "ملف الفريق والمشروع", icon: User },
        ],
      };

    case "speaker":
    case "session_chair":
      return {
        portalTitleEn: "SPEAKER & CHAIR DESK",
        portalTitleAr: "بوابة المتحدثين ورؤساء الجلسات",
        roleBadgeEn: role === "speaker" ? "Distinguished Speaker" : "Session Chair",
        roleBadgeAr: role === "speaker" ? "متحدث رئيسي" : "رئيس جلسة علمية",
        links: [
          { href: "/portal", labelEn: "Speaker Workspace", labelAr: "لوحة المتحدث والجلسات", icon: LayoutDashboard },
          { href: "/schedule", labelEn: "My Sessions & Schedule", labelAr: "جلساتي وجدول المؤتمر", icon: Calendar },
          { href: "/portal/badge", labelEn: "VIP Speaker Pass", labelAr: "بطاقة المتحدث الرسمية VIP", icon: Award },
          { href: "/portal/profile", labelEn: "Speaker Bio & Slides", labelAr: "السيرة الذاتية والملفات", icon: User },
        ],
      };

    case "administrator":
    case "admin":
      return {
        portalTitleEn: "CONFERENCE ADMINISTRATION",
        portalTitleAr: "بوابة الإدارة والتنظيم",
        roleBadgeEn: "Conference Directorate",
        roleBadgeAr: "إدارة المؤتمر العليا",
        links: [
          { href: "/admin", labelEn: "Admin Console (Full Control)", labelAr: "لوحة الإدارة العامة (تحكم كامل)", icon: Shield, highlight: true },
          { href: "/portal", labelEn: "Portal View", labelAr: "معاينة البوابة للمستخدمين", icon: LayoutDashboard },
          { href: "/portal/submissions", labelEn: "Research Submissions", labelAr: "أوراق العمل والبحوث", icon: FileText },
          { href: "/portal/badge", labelEn: "Executive Pass", labelAr: "بطاقة الإدارة", icon: Award },
          { href: "/portal/profile", labelEn: "Admin Profile", labelAr: "الملف الإداري", icon: User },
        ],
      };

    case "author":
    default:
      return {
        portalTitleEn: "AUTHOR PORTAL",
        portalTitleAr: "بوابة المؤلفين",
        roleBadgeEn: "Author",
        roleBadgeAr: "مؤلف",
        links: [
          { href: "/portal", labelEn: "Overview & Status", labelAr: "نظرة عامة والتحقق", icon: LayoutDashboard },
          { href: "/portal/submissions", labelEn: "My Papers", labelAr: "أوراقي المقدمة", icon: FileText },
          { href: "/portal/submissions/new", labelEn: "New Submission", labelAr: "تقديم ورقة جديدة", icon: PlusCircle, requiresApproved: true },
          { href: "/schedule", labelEn: "Conference Program", labelAr: "برنامج وجلسات المؤتمر", icon: Calendar },
          { href: "/portal/badge", labelEn: "Pass & Certificate", labelAr: "البطاقة والشهادة", icon: Award },
          { href: "/portal/profile", labelEn: "Profile & Identity", labelAr: "الملف والوثائق", icon: User },
        ],
      };
  }
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const { locale, setLocale, isRtl, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { user, role, roles, isVerified, isLoading, switchRole, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);

  // If user is not logged in, seamlessly redirect them directly to the login page
  useEffect(() => {
    if (!isLoading && !user) {
      const target = pathname || "/portal";
      router.replace(`/login?redirect=${encodeURIComponent(target)}`);
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-full border-2 border-brand-lime border-t-transparent animate-spin" />
      </div>
    );
  }

  const activeRole = (role || user.role || "author") as string;
  const navConfig = getRoleNavConfig(activeRole);
  const links = navConfig.links;

  // Multi-role candidates (deduplicated by role label to avoid admin vs administrator duplicates)
  const rawRoles = Array.from(
    new Set([
      activeRole,
      ...(roles || []),
      ...(user.roles || []),
      ...(user.role ? [user.role] : []),
    ])
  )
    .filter(Boolean)
    .map((r) => (r === "admin" ? "administrator" : r));

  const uniqueRolesMap = new Map<string, string>();
  rawRoles.forEach((r) => {
    const cfg = getRoleNavConfig(r);
    const label = isRtl ? cfg.roleBadgeAr : cfg.roleBadgeEn;
    if (!uniqueRolesMap.has(label)) {
      uniqueRolesMap.set(label, r);
    }
  });
  const availableRoles = Array.from(uniqueRolesMap.values());

  const formatRoleLabel = (r: string) => {
    const cfg = getRoleNavConfig(r);
    return isRtl ? cfg.roleBadgeAr : cfg.roleBadgeEn;
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <ForcePasswordChangeModal />
      {/* Dedicated Portal Top Bar — Clean, focused, zero clutter */}
      <header className="h-16 border-b border-border bg-card/85 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          <Link
            href={
              activeRole === "sponsor"
                ? "/portal/sponsor"
                : activeRole === "exhibitor"
                ? "/portal/exhibitor"
                : "/portal"
            }
            className="flex items-center gap-2.5"
          >
            <XmergMark className="w-8 h-8 shrink-0" />
            <div>
              <span className="font-display font-black text-foreground tracking-tight text-lg leading-none">
                E4S 2027
              </span>
              <span className="block text-[9px] font-bold text-brand-lime uppercase tracking-widest mt-0.5">
                {navConfig.portalTitleEn}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Multi-Role Switcher (surfaces only if user holds > 1 role) */}
            {availableRoles.length > 1 && (
              <div className="relative">
                <button
                  onClick={() => setRoleSwitcherOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-lime/30 bg-brand-lime/10 text-brand-lime hover:bg-brand-lime/20 text-xs font-bold transition-all shadow-sm"
                  title={isRtl ? "تبديل الصلاحية / الدور النشط" : "Switch Active Portal Role"}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{formatRoleLabel(activeRole)}</span>
                  <ChevronDown className="w-3 h-3 opacity-80" />
                </button>

                {roleSwitcherOpen && (
                  <div
                    className="absolute end-0 mt-2 w-56 rounded-xl border border-border bg-card p-1.5 shadow-2xl z-50 text-xs space-y-1"
                    onClick={() => setRoleSwitcherOpen(false)}
                  >
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase text-muted-foreground tracking-wider border-b border-border mb-1">
                      {isRtl ? "الأدوار والصلاحيات المتاحة:" : "Available Roles & Views:"}
                    </div>
                    {availableRoles.map((r) => {
                      const isActive = r === activeRole;
                      return (
                        <button
                          key={r}
                          onClick={() => switchRole(r as UserRole)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg font-medium transition-colors text-start ${
                            isActive
                              ? "bg-brand-lime text-ink-void font-bold shadow-sm"
                              : "hover:bg-muted text-foreground"
                          }`}
                        >
                          <span>{formatRoleLabel(r)}</span>
                          {isActive && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Direct Admin Shortcut for Admins */}
            {(activeRole === "admin" || activeRole === "administrator" || roles.includes("administrator")) && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border border-brand-emerald/40 bg-brand-emerald/15 hover:bg-brand-emerald/25 text-brand-emerald transition-colors shadow-sm"
                title={isRtl ? "الانتقال إلى لوحة الإدارة العامة" : "Open Admin Console"}
              >
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isRtl ? "لوحة الإدارة" : "Admin Desk"}</span>
              </Link>
            )}

            {/* Notifications */}
            <NotificationBell />

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="w-8 h-8 rounded-lg border border-border bg-card hover:bg-muted flex items-center justify-center text-foreground transition-all shadow-sm shrink-0"
              title="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-500" />
              )}
            </button>

            {/* Public site link */}
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-border bg-muted/40 hover:bg-muted text-foreground transition-colors"
            >
              <span>{isRtl ? "الموقع العام" : "Public Site"}</span>
            </Link>

            {/* Sign Out */}
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
              title={isRtl ? "تسجيل الخروج" : "Sign Out"}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isRtl ? "خروج" : "Logout"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top User Status Header */}
          <div className="rounded-2xl border border-border bg-card p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-brand-lime/10 border border-brand-lime/30 flex items-center justify-center font-display font-black text-xl text-brand-lime">
                  {user ? user.fullName[0] : "U"}
                </div>
                <span
                  className={`absolute -bottom-1 -end-1 w-4 h-4 rounded-full border-2 border-card ${
                    user?.verificationStatus === "approved"
                      ? "bg-emerald-500"
                      : user?.verificationStatus === "needs_correction"
                      ? "bg-blue-500"
                      : user?.verificationStatus === "rejected"
                      ? "bg-rose-500"
                      : "bg-amber-500"
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-foreground">
                    {user ? user.fullName : "Member"}
                  </h1>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/20">
                    {formatRoleLabel(activeRole)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {user?.institution || "E4S Conference"} {user?.department ? `• ${user.department}` : ""}
                </p>
              </div>
            </div>

            {/* Verification Badge */}
            <div className="flex items-center gap-3">
              <div
                className={`px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                  user?.verificationStatus === "approved"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : user?.verificationStatus === "needs_correction"
                    ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                    : user?.verificationStatus === "rejected"
                    ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-400"
                }`}
              >
                {user?.verificationStatus === "approved" ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                <div className="text-start">
                  <span className="block text-[9px] uppercase tracking-wider opacity-80">
                    {isRtl ? "حالة تدقيق الهوية:" : "Account Verification:"}
                  </span>
                  <span className="font-bold">
                    {user ? t(`status.${user.verificationStatus}`) : "Pending"}
                  </span>
                </div>
              </div>

              {user?.verificationStatus !== "approved" &&
                activeRole !== "sponsor" &&
                activeRole !== "exhibitor" &&
                activeRole !== "student_competitor" &&
                activeRole !== "startup_participant" && (
                <Link
                  href="/portal/profile"
                  className="text-xs text-brand-lime hover:underline font-semibold"
                >
                  Update ID Scan →
                </Link>
              )}
            </div>
          </div>

          {/* Portal Grid: Navigation Sidebar + Main Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Mobile Navigation Bar (lg:hidden) — Horizontal Scrollable Snap Tabs */}
            <div className="lg:hidden col-span-1 -mx-4 px-4 overflow-x-auto pb-2 scrollbar-none flex gap-2 snap-x snap-mandatory">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                const isLocked = link.requiresApproved && user?.verificationStatus !== "approved";

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 snap-start transition-all min-h-[44px] ${
                      link.highlight
                        ? "bg-brand-emerald/15 text-brand-emerald border border-brand-emerald/30 font-bold"
                        : isActive
                        ? "bg-brand-lime text-ink-void font-bold shadow-sm"
                        : isLocked
                        ? "bg-card border border-border text-muted-foreground/70"
                        : "bg-card border border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{isRtl ? link.labelAr : link.labelEn}</span>
                    {isLocked && <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                  </Link>
                );
              })}
            </div>

            {/* Desktop Sidebar Nav (hidden lg:block) */}
            <aside className="hidden lg:block lg:col-span-3">
              <div className="rounded-2xl border border-border bg-card p-3 space-y-1 sticky top-24 shadow-sm">
                <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
                  <span>{isRtl ? "القائمة المخصصة لدورك" : "Role Navigation"}</span>
                  <span className="text-brand-lime font-mono text-[9px]">{formatRoleLabel(activeRole)}</span>
                </div>

                {links.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  const isLocked = link.requiresApproved && user?.verificationStatus !== "approved";

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      prefetch={false}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        link.highlight
                          ? "bg-brand-emerald/15 text-brand-emerald border border-brand-emerald/30 hover:bg-brand-emerald/25 font-bold"
                          : isActive
                          ? "bg-brand-lime text-ink-void font-bold shadow-sm"
                          : isLocked
                          ? "text-muted-foreground/70 hover:bg-muted/40 hover:text-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-3 truncate">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{isRtl ? link.labelAr : link.labelEn}</span>
                      </div>
                      {isLocked && (
                        <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      )}
                    </Link>
                  );
                })}

                <div className="pt-4 mt-4 border-t border-border px-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                    Conference Support
                  </span>
                  <a
                    href="mailto:admin@e4s-usa.com"
                    className="text-[11px] text-muted-foreground hover:text-brand-lime transition-colors leading-relaxed block"
                  >
                    admin@e4s-usa.com
                  </a>
                  <div className="mt-2 text-[10px] text-brand-emerald font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald animate-pulse" />
                    <span>Greensboro, NC (EST) • Desk Active</span>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Content Area */}
            <main className="lg:col-span-9 min-w-0">{children}</main>
          </div>
        </div>
      </div>
    </div>
  );
}
