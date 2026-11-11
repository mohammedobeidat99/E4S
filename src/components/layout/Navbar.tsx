"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { XmergLogo } from "@/components/brand/XmergLogo";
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
} from "lucide-react";

export function Navbar() {
  const { locale, setLocale, t, isRtl } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Dedicated Dashboards & Portals have their own specialized, uncluttered headers
  // (Must be placed AFTER all hooks to strictly adhere to React Rules of Hooks)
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Brand Logo */}
          <div className="shrink-0">
            <XmergLogo size="md" showTagline={true} />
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
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Language Toggle Pill */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-border bg-card hover:bg-muted text-foreground transition-all shadow-sm whitespace-nowrap"
              title={locale === "en" ? "التبديل إلى العربية" : "Switch to English"}
            >
              <Globe className="w-3.5 h-3.5 text-brand-lime shrink-0" />
              <span>{locale === "en" ? "عربي" : "EN"}</span>
            </button>

            {/* Dark / Light Toggle (Compact Icon Only to Prevent Clutter) */}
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

            {/* Logged-in State: Clean, Uncluttered User Capsule */}
            {user ? (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 ps-3 pe-2 py-1.5 rounded-xl border border-border bg-card hover:border-brand-lime transition-all text-xs font-semibold shadow-sm whitespace-nowrap"
                  >
                    <span className="w-2 h-2 rounded-full bg-brand-lime shrink-0" />
                    <span className="max-w-[120px] truncate text-foreground">
                      {isRtl && user.fullNameArabic ? user.fullNameArabic : user.fullName}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-muted text-foreground/80 border border-border">
                      {isRtl ? "باحث" : "Author"}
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
                        <p className="font-bold text-foreground truncate text-sm">{user.fullName}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              user.verificationStatus === "approved"
                                ? "bg-emerald-500"
                                : user.verificationStatus === "pending_verification"
                                ? "bg-amber-500"
                                : "bg-blue-400"
                            }`}
                          />
                          <span className="text-[11px] font-semibold text-muted-foreground">
                            {t(`status.${user.verificationStatus}`)}
                          </span>
                        </div>
                      </div>

                      <div className="p-1 space-y-0.5">
                        <Link
                          href="/portal"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-brand-lime/10 text-brand-lime font-bold hover:bg-brand-lime hover:text-ink-void transition-colors"
                        >
                          <FileText className="w-4 h-4 shrink-0" />
                          <span>{isRtl ? "الدخول لبوابة الباحث" : "Go to Author Portal"}</span>
                        </Link>

                        <Link
                          href="/portal/submissions"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <span>{isRtl ? "أوراقي البحثية المقدمة" : "My Submitted Papers"}</span>
                        </Link>

                        <Link
                          href="/portal/submissions/new"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <span>{isRtl ? "تقديم ورقة جديدة" : "Submit New Paper"}</span>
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
              <div className="flex items-center gap-2 whitespace-nowrap">
                <Link
                  href="/login"
                  className="px-3 py-1.5 text-xs font-semibold text-foreground hover:text-brand-lime transition-colors whitespace-nowrap"
                >
                  {t("nav.login")}
                </Link>

                <Link
                  href="/register"
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 shadow-sm transition-opacity whitespace-nowrap"
                >
                  {t("nav.register")}
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 text-foreground/80 hover:text-brand-lime rounded-md"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden py-4 border-t border-border bg-card/95 backdrop-blur-xl">
            <nav className="flex flex-col gap-1.5">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold ${
                    pathname === link.href ? "bg-muted text-brand-lime font-bold" : "text-foreground/80"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <div className="pt-3 border-t border-border flex flex-col gap-2 mt-2">
                {user ? (
                  <>
                    <Link
                      href="/portal"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-2.5 rounded-lg text-xs font-bold bg-brand-lime/10 text-brand-lime flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      <span>{isRtl ? "الدخول لبوابة الباحث" : "Go to Author Portal"}</span>
                    </Link>

                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="px-3 py-2.5 rounded-lg text-xs font-bold bg-amber-500/10 text-amber-500 flex items-center gap-2"
                      >
                        <Shield className="w-4 h-4 text-amber-500" />
                        <span>{isRtl ? "لوحة الإدارة الرئيسية" : "Main Admin Dashboard"}</span>
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logout();
                      }}
                      className="px-3 py-2 rounded-lg text-xs text-start text-rose-500 hover:bg-rose-500/10 font-semibold"
                    >
                      {t("nav.logout")}
                    </button>
                  </>
                ) : (
                  <div className="flex gap-2 pt-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 py-2 text-center rounded-lg border border-border text-xs font-semibold"
                    >
                      {t("nav.login")}
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 py-2 text-center rounded-lg bg-brand-gradient text-ink-void font-bold text-xs"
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
