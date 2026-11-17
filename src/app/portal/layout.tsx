"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { XmergMark } from "@/components/brand/XmergLogo";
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
} from "lucide-react";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const { locale, setLocale, isRtl, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { user, isVerified, isLoading, switchRole, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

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

  const links = [
    { href: "/portal", labelEn: "Overview & Status", labelAr: "نظرة عامة والتحقق", icon: LayoutDashboard },
    { href: "/portal/submissions", labelEn: "My Research Papers", labelAr: "أوراقي البحثية", icon: FileText },
    { href: "/portal/submissions/new", labelEn: "New Submission", labelAr: "تقديم ورقة جديدة", icon: PlusCircle },
    { href: "/portal/badge", labelEn: "Pass & Certificate", labelAr: "البطاقة والشهادة", icon: Award },
    { href: "/portal/sponsor", labelEn: "Sponsor & Booth", labelAr: "بوابة الرعاة والعارضين", icon: Building2 },
    { href: "/portal/profile", labelEn: "Profile & Identity", labelAr: "الملف والوثائق", icon: User },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Dedicated Portal Top Bar — Clean, focused, zero clutter */}
      <header className="h-16 border-b border-border bg-card/85 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          <Link href="/portal" className="flex items-center gap-2.5">
            <XmergMark className="w-8 h-8 shrink-0" />
            <div>
              <span className="font-display font-black text-foreground tracking-tight text-lg leading-none">
                XMERG
              </span>
              <span className="block text-[9px] font-bold text-brand-lime uppercase tracking-widest mt-0.5">
                {isRtl ? "بوابة الباحثين" : "RESEARCHER PORTAL"}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Language toggle */}
            <button
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border border-border bg-card hover:bg-muted text-foreground transition-all shadow-sm"
              title={locale === "en" ? "التبديل إلى العربية" : "Switch to English"}
            >
              <Globe className="w-3.5 h-3.5 text-brand-lime shrink-0" />
              <span>{locale === "en" ? "عربي" : "EN"}</span>
            </button>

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
                  {user ? user.fullName[0] : "A"}
                </div>
                <span
                  className={`absolute -bottom-1 -end-1 w-4 h-4 rounded-full border-2 border-card ${
                    user?.verificationStatus === "approved"
                      ? "bg-emerald-500"
                      : user?.verificationStatus === "needs_correction"
                      ? "bg-blue-500"
                      : "bg-amber-500"
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-foreground">
                    {user ? (isRtl && user.fullNameArabic ? user.fullNameArabic : user.fullName) : "Researcher"}
                  </h1>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/20">
                    {user?.participationType || "Presenter"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {user?.institution} • {user?.department}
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

              {user?.verificationStatus !== "approved" && (
                <Link
                  href="/portal/profile"
                  className="text-xs text-brand-lime hover:underline font-semibold"
                >
                  {isRtl ? "تعديل الوثيقة ←" : "Update ID Scan →"}
                </Link>
              )}
            </div>
          </div>

          {/* Portal Grid: Navigation Sidebar + Main Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Sidebar Nav */}
            <aside className="lg:col-span-3">
              <div className="rounded-2xl border border-border bg-card p-3 space-y-1 sticky top-24 shadow-sm">
                {links.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? "bg-brand-lime text-ink-void font-bold shadow-sm"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{isRtl ? link.labelAr : link.labelEn}</span>
                    </Link>
                  );
                })}

                <div className="pt-4 mt-4 border-t border-border px-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                    {isRtl ? "أمانة المؤتمر" : "Conference Support"}
                  </span>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    secretariat@xmerg.org
                  </p>
                  <div className="mt-2 text-[10px] text-brand-emerald font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald animate-pulse" />
                    <span>Amman GMT+3 Desk Active</span>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Content Area */}
            <main className="lg:col-span-9">{children}</main>
          </div>
        </div>
      </div>
    </div>
  );
}
