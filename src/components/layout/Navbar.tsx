"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { E4SLogo, E4SMark } from "@/components/brand/E4SLogo";
import {
  Globe,
  Moon,
  Sun,
  Menu,
  X,
  User,
  Shield,
  FileText,
  LogOut,
  ChevronDown,
  UserCheck,
  BookOpen,
} from "lucide-react";

export function Navbar() {
  const { locale, setLocale, t, isRtl } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const isAdmin =
    user?.role === "admin" ||
    (user as any)?.roles?.includes("admin") ||
    (user as any)?.roles?.includes("administrator") ||
    user?.email?.toLowerCase() === "e4s.xmergllc@gmail.com";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [pathname]);

  // Dedicated Dashboards & Portals have their own specialized, uncluttered headers
  // (Strictly placed AFTER all React hooks to adhere to React Rules of Hooks)
  if (pathname.startsWith("/portal") || pathname.startsWith("/admin")) {
    return null;
  }

  const navLinks = [
    { href: "/call-for-papers", label: t("nav.cfp") },
    { href: "/schedule", label: t("nav.schedule") },
    { href: "/speakers", label: t("nav.speakers") },
    { href: "/venue", label: t("nav.venue") },
    { href: "/sponsors", label: t("nav.sponsors") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
  ];

  const toggleLanguage = () => {
    setLocale(locale === "en" ? "ar" : "en");
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 border-b ${
        scrolled
          ? "bg-card/95 backdrop-blur-md border-border shadow-sm"
          : "bg-background/90 backdrop-blur-sm border-border/70"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-2 sm:gap-4">
          {/* Brand Logo - Responsive sizing to prevent mobile header overflow */}
          <div className="shrink-0 flex items-center" dir="ltr">
            <div className="sm:hidden">
              <Link href="/" dir="ltr" className="inline-flex items-center gap-1.5 p-1 -m-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md">
                <E4SMark className="h-8 w-auto" />
                <span className="text-xs font-extrabold tracking-wider text-foreground">2027</span>
              </Link>
            </div>
            <div className="hidden sm:block" dir="ltr">
              <E4SLogo size="md" showTagline={true} />
            </div>
          </div>

          {/* Desktop Navigation Links — Pristine single-line layout */}
          <nav className="hidden xl:flex items-center gap-6 2xl:gap-7" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs 2xl:text-sm font-semibold tracking-wide whitespace-nowrap transition-colors py-2 relative hover:text-brand-lime ${
                    isActive ? "text-brand-lime font-bold" : "text-foreground/80"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-0.5 bg-brand-lime rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language, Theme, and Account Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Language Toggle Pill */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-border bg-card hover:bg-muted text-foreground transition-all shadow-sm whitespace-nowrap min-h-[36px]"
              title={locale === "en" ? "التبديل إلى العربية" : "Switch to English"}
            >
              <Globe className="w-3.5 h-3.5 text-brand-lime shrink-0" />
              <span>{locale === "en" ? "عربي" : "EN"}</span>
            </button>

            {/* Dark / Light Toggle */}
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-lg border border-border bg-card hover:bg-muted flex items-center justify-center text-foreground transition-all shadow-sm shrink-0"
              aria-label="Toggle theme"
              title={theme === "dark" ? (isRtl ? "تفعيل الوضع النهاري" : "Switch to Light Mode") : (isRtl ? "تفعيل الوضع الليلي" : "Switch to Dark Mode")}
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-500" />
              )}
            </button>

            {/* Logged-in State: Desktop & Tablet Capsule (On mobile < 640px, full details live in the drawer) */}
            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:ps-3 sm:pe-2 py-1.5 rounded-xl border transition-all text-xs font-semibold shadow-sm whitespace-nowrap min-h-[38px] ${
                      isAdmin
                        ? "border-amber-500/40 bg-amber-500/5 hover:border-amber-500"
                        : "border-border bg-card hover:border-brand-lime"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full shrink-0 bg-brand-lime" />
                    <span className="max-w-[120px] truncate text-foreground">
                      {isRtl && user.fullNameArabic ? user.fullNameArabic : user.fullName}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold border ${
                        isAdmin
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30"
                          : user.role === "author"
                          ? "bg-brand-lime/15 text-brand-lime border-brand-lime/30"
                          : "bg-muted text-foreground/80 border-border"
                      }`}
                    >
                      {isAdmin
                        ? isRtl
                          ? "إدارة"
                          : "ADMIN"
                        : user.role === "author"
                        ? isRtl
                          ? "باحث"
                          : "AUTHOR"
                        : user.role === "reviewer"
                        ? isRtl
                          ? "محكّم"
                          : "REVIEWER"
                        : isRtl
                        ? "مشارك"
                        : "USER"}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <div
                      className="absolute end-0 mt-2 w-64 rounded-xl border border-border bg-card shadow-2xl py-2 z-50 text-xs"
                      onMouseLeave={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-4 py-2.5 border-b border-border">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-foreground truncate text-sm">
                            {user.fullName}
                          </p>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              user.verificationStatus === "approved"
                                ? "bg-emerald-500"
                                : user.verificationStatus === "rejected"
                                ? "bg-rose-500"
                                : user.verificationStatus === "needs_correction"
                                ? "bg-blue-400"
                                : "bg-amber-500"
                            }`}
                          />
                          <span
                            className={`text-[11px] font-semibold ${
                              user.verificationStatus === "approved"
                                ? "text-emerald-500"
                                : user.verificationStatus === "rejected"
                                ? "text-rose-500"
                                : user.verificationStatus === "needs_correction"
                                ? "text-blue-400"
                                : "text-amber-500"
                            }`}
                          >
                            {t(`status.${user.verificationStatus}`)}
                          </span>
                        </div>
                      </div>

                      <div className="p-1 space-y-0.5">
                        {/* Administrator Dashboard Quick Link */}
                        {isAdmin && (
                          <Link
                            href="/admin"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold hover:bg-amber-500 hover:text-ink-void transition-colors shadow-sm mb-1"
                          >
                            <Shield className="w-4 h-4 shrink-0" />
                            <span>{isRtl ? "لوحة تحكم الإدارة المركزية" : "Administrator Dashboard"}</span>
                          </Link>
                        )}

                        {/* Author / Participant Portal Section */}
                        <Link
                          href="/portal"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-brand-lime/10 text-brand-lime font-bold hover:bg-brand-lime hover:text-ink-void transition-colors shadow-sm"
                        >
                          <FileText className="w-4 h-4 shrink-0" />
                          <span>{isRtl ? "بوابة المشارك والباحث" : "Participant & Author Portal"}</span>
                        </Link>

                        <Link
                          href="/portal/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <User className="w-3.5 h-3.5 shrink-0" />
                          <span>{isRtl ? "الملف الشخصي والتحقق" : "Profile & Verification"}</span>
                        </Link>
                      </div>

                      <div className="border-t border-border pt-1 px-1">
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors text-start font-semibold"
                        >
                          <LogOut className="w-3.5 h-3.5 shrink-0" />
                          <span>{t("nav.logout")}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Guest State: Simple, pristine Sign In & Register */
              <div className="hidden sm:flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                <Link
                  href="/login"
                  className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-foreground hover:text-brand-lime transition-colors whitespace-nowrap"
                >
                  {t("nav.login")}
                </Link>

                <Link
                  href="/register"
                  className="px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 shadow-sm transition-opacity whitespace-nowrap min-h-[38px] flex items-center"
                >
                  {t("nav.register")}
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 text-foreground/80 hover:text-brand-lime rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden py-4 border-t border-border bg-card/95 backdrop-blur-xl max-h-[calc(100dvh-5rem)] overflow-y-auto">
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 rounded-xl text-sm font-semibold min-h-[44px] flex items-center transition-colors ${
                    pathname === link.href ? "bg-muted text-brand-lime font-bold" : "text-foreground/80 hover:bg-muted/50"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <div className="pt-3 border-t border-border flex flex-col gap-2 mt-2">
                {user ? (
                  <>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="px-4 py-3 rounded-xl text-xs font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center gap-2 mb-1 min-h-[44px]"
                      >
                        <Shield className="w-4 h-4" />
                        <span>{isRtl ? "لوحة تحكم الإدارة العامة" : "Administrator Dashboard"}</span>
                      </Link>
                    )}

                    <Link
                      href="/portal"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-4 py-3 rounded-xl text-xs font-bold bg-brand-lime/10 text-brand-lime flex items-center gap-2 min-h-[44px]"
                    >
                      <FileText className="w-4 h-4" />
                      <span>{isRtl ? "الدخول لبوابة الباحث" : "Go to Author Portal"}</span>
                    </Link>

                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logout();
                      }}
                      className="px-4 py-3 rounded-xl text-xs text-start text-rose-500 hover:bg-rose-500/10 font-semibold min-h-[44px] flex items-center"
                    >
                      {t("nav.logout")}
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 py-3 text-center rounded-xl border border-border text-xs font-semibold min-h-[44px] flex items-center justify-center"
                    >
                      {t("nav.login")}
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 py-3 text-center rounded-xl bg-brand-gradient text-ink-void font-bold text-xs min-h-[44px] flex items-center justify-center"
                    >
                      {t("nav.register")}
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
