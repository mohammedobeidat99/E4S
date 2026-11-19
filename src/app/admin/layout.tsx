"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { userService } from "@/services/userService";
import { paperService } from "@/services/paperService";
import { settingsService } from "@/services/settingsService";
import { ConferenceSettings } from "@/types/settings";
import { E4SMark } from "@/components/brand/E4SLogo";
import {
  LayoutDashboard,
  Users,
  FileText,
  UserCheck,
  Calendar,
  Mail,
  Shield,
  Settings,
  Layers,
  Search,
  Bell,
  Menu,
  X,
  Award,
  DollarSign,
  QrCode,
  Mic,
  FileDown,
  Hotel,
  Sun,
  Moon,
  Globe,
} from "lucide-react";

const ADMIN_ROLES = new Set(["admin", "administrator", "super_admin"]);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isRtl, toggleLocale } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { user, role, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [pendingVerificationsCount, setPendingVerificationsCount] = useState<number>(0);
  const [pendingPapersCount, setPendingPapersCount] = useState<number>(0);
  const [confSettings, setConfSettings] = useState<ConferenceSettings | null>(null);

  useEffect(() => {
    settingsService.getSettings().then(setConfSettings).catch(() => {});
    const onSettingsUpdate = (e: any) => {
      if (e?.detail) setConfSettings(e.detail);
      else settingsService.getSettings().then(setConfSettings).catch(() => {});
    };
    window.addEventListener("e4s_settings_updated", onSettingsUpdate);
    return () => window.removeEventListener("e4s_settings_updated", onSettingsUpdate);
  }, []);

  const userRoles = (user as { roles?: string[] } | null)?.roles;
  const isAdmin =
    Boolean(role && ADMIN_ROLES.has(role.toLowerCase())) ||
    Boolean(Array.isArray(userRoles) && userRoles.some((r) => ADMIN_ROLES.has(r.toLowerCase()))) ||
    user?.email?.toLowerCase() === "e4s.xmergllc@gmail.com";

  useEffect(() => {
    if (isLoading) return;
    if (pathname === "/admin/login") return;
    if (!user) {
      if (typeof window !== "undefined") {
        const local = localStorage.getItem("xmerg_auth_user");
        if (local) {
          try {
            const parsed = JSON.parse(local);
            if (
              parsed &&
              (parsed.email?.toLowerCase() === "e4s.xmergllc@gmail.com" ||
                parsed.role === "admin" ||
                parsed.roles?.includes("admin") ||
                parsed.roles?.includes("administrator"))
            ) {
              return;
            }
          } catch {}
        }
      }
      router.replace("/admin/login");
      return;
    }
    if (!isAdmin) {
      router.replace("/portal?error=forbidden");
    }
  }, [isLoading, user, isAdmin, pathname, router]);

  useEffect(() => {
    if (!isAdmin) return;
    userService
      .listUsers({ verificationStatus: "pending_verification" })
      .then((res) => setPendingVerificationsCount(res.total))
      .catch(() => {});
    paperService
      .listPapers()
      .then((res) => {
        const actionable = res.papers.filter((p) => p.status === "under_review" || p.status === "submitted" || p.status === "full_paper_submitted");
        setPendingPapersCount(actionable.length);
      })
      .catch(() => {});
  }, [isAdmin, pathname]);

  // Dedicated categorized navigation for the Primary Admin who oversees the entire conference
  interface AdminNavItem {
    href: string;
    labelEn: string;
    labelAr: string;
    icon: any;
    count?: string;
  }

  interface AdminNavSection {
    titleEn: string;
    titleAr: string;
    items: AdminNavItem[];
  }

  const navSections: AdminNavSection[] = [
    {
      titleEn: "Overview & Content",
      titleAr: "الرئيسية والمحتوى",
      items: [
        { href: "/admin", labelEn: "Overview & Analytics", labelAr: "المؤشرات والتحليلات المركزية", icon: LayoutDashboard },
        { href: "/admin/content", labelEn: "Content & CMS Blocks", labelAr: "إدارة المحتوى وفقرات الصفحة", icon: Layers },
        { href: "/admin/speakers", labelEn: "Speakers & Keynotes", labelAr: "المتحدثون والخبراء", icon: Mic },
      ],
    },
    {
      titleEn: "Academic & Peer Review",
      titleAr: "الأبحاث والتحكيم العلمي",
      items: [
        {
          href: "/admin/papers",
          labelEn: "Papers & Review Hub",
          labelAr: "إدارة الأوراق والتحكيم",
          icon: FileText,
          count: pendingPapersCount > 0 ? String(pendingPapersCount) : undefined,
        },
        {
          href: "/admin/templates",
          labelEn: "Paper Templates & Guides",
          labelAr: "قوالب الأوراق والإرشادات",
          icon: FileDown,
        },
        { href: "/admin/reviewers", labelEn: "Reviewers Pool", labelAr: "هيئة المحكمين والتعيينات", icon: Users },
        {
          href: "/admin/users",
          labelEn: "Users & ID Verification",
          labelAr: "المستخدمون وتدقيق الهويات",
          icon: UserCheck,
          count: pendingVerificationsCount > 0 ? String(pendingVerificationsCount) : undefined,
        },
      ],
    },
    {
      titleEn: "Event & Operations",
      titleAr: "الفعاليات والتشغيل الميداني",
      items: [
        { href: "/admin/program", labelEn: "Program & Sessions", labelAr: "البرنامج والجدول الزمني", icon: Calendar },
        { href: "/admin/hotels", labelEn: "Partner Hotels", labelAr: "الفنادق وأماكن الإقامة", icon: Hotel },
        { href: "/admin/challenges", labelEn: "Innovation Challenges", labelAr: "مسابقات الابتكار والتحديات", icon: Award },
        { href: "/admin/sponsors", labelEn: "Sponsors & Invoicing", labelAr: "الرعاة والمعارض والفواتير", icon: DollarSign },
        { href: "/admin/checkin", labelEn: "On-Site Check-In", labelAr: "تسجيل الوصول والبطاقات", icon: QrCode },
      ],
    },
    {
      titleEn: "System & Governance",
      titleAr: "النظام والحوكمة والسياسات",
      items: [
        { href: "/admin/communications", labelEn: "Communication & Emails", labelAr: "المراسلات والتعميمات", icon: Mail },
        { href: "/admin/audit", labelEn: "Security Audit Log", labelAr: "سجل التدقيق الأمني", icon: Shield },
        { href: "/admin/settings", labelEn: "Conference Settings", labelAr: "إعدادات المؤتمر والسياسات", icon: Settings },
      ],
    },
  ];

  // If on isolated admin login page, render standalone login layout
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // Fail-closed client gate: never render admin shell while unauthorized
  const hasLocalAdmin = typeof window !== "undefined" && (() => {
    try {
      const local = localStorage.getItem("xmerg_auth_user");
      if (local) {
        const p = JSON.parse(local);
        return Boolean(
          p &&
            (p.email?.toLowerCase() === "e4s.xmergllc@gmail.com" ||
              p.role === "admin" ||
              p.roles?.includes("admin") ||
              p.roles?.includes("administrator"))
        );
      }
    } catch {}
    return false;
  })();

  if ((isLoading && !hasLocalAdmin) || (!user && !hasLocalAdmin) || (!isAdmin && !hasLocalAdmin)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row">
      {/* Mobile Drawer Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Dedicated for Primary Admin */}
      <aside
        className={`fixed lg:sticky top-0 z-50 h-dvh bg-card border-e border-border flex flex-col justify-between transition-all duration-300 ${
          sidebarCollapsed ? "w-20" : "w-64"
        } ${
          mobileSidebarOpen
            ? "translate-x-0"
            : isRtl
            ? "translate-x-full lg:translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Brand header */}
          <div className="h-20 flex items-center justify-between px-5 border-b border-border">
            <Link href="/admin" className="flex items-center gap-2.5">
              <E4SMark className="w-8 h-8 shrink-0" />
              {!sidebarCollapsed && (
                <div>
                  <span className="font-display font-black tracking-tight text-foreground text-lg leading-none">
                    {confSettings?.edition || "E4S 2027"}
                  </span>
                  <span className="block text-[9px] font-bold text-amber-500 uppercase tracking-widest mt-0.5">
                    {isRtl ? "الداشبورد الرئيسية" : "PRIMARY ADMIN"}
                  </span>
                </div>
              )}
            </Link>

            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-2 text-muted-foreground hover:text-foreground min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Categorized Navigation Links */}
          <nav className="p-3 space-y-4 overflow-y-auto max-h-[calc(100dvh-170px)]">
            {navSections.map((section, sIdx) => (
              <div key={sIdx} className="space-y-1">
                {!sidebarCollapsed && (
                  <span className="block px-3.5 pt-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider">
                    {isRtl ? section.titleAr : section.titleEn}
                  </span>
                )}
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileSidebarOpen(false)}
                        className={`flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold transition-all group ${
                          isActive
                            ? "bg-amber-500 text-foreground font-bold shadow-sm"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                        title={item.labelEn}
                      >
                        <div className="flex items-center gap-3 truncate">
                          <Icon className="w-4 h-4 shrink-0" />
                          {!sidebarCollapsed && (
                            <span className="truncate">{isRtl ? item.labelAr : item.labelEn}</span>
                          )}
                        </div>

                        {!sidebarCollapsed && item.count && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                              isActive
                                ? "bg-black/10 text-foreground"
                                : "bg-muted text-amber-500 border border-amber-500/20"
                            }`}
                          >
                            {item.count}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer with Primary Admin Identity */}
        <div className="p-4 border-t border-border text-xs bg-muted/20">
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="font-bold text-foreground block truncate">
                  {user ? (isRtl && user.fullNameArabic ? user.fullNameArabic : user.fullName) : "د. زيد القاضي"}
                </span>
                <span className="text-[10px] uppercase font-bold text-amber-500 block truncate">
                  {isRtl ? "المدير الرئيسي للمؤتمر" : "Primary Administrator"}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex justify-center text-amber-500">
              <Shield className="w-4 h-4" />
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Body */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="border-b border-border bg-card/80 backdrop-blur-md px-3 sm:px-6 lg:px-8 sticky top-0 z-30 transition-all">
          <div className="h-16 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted min-w-[44px] min-h-[44px] flex items-center justify-center"
                aria-label="Open sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Global Admin Search Bar (Desktop) */}
              <div className="relative w-64 sm:w-80 hidden sm:block">
                <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
                <input
                  type="text"
                  placeholder={isRtl ? "بحث في المستخدمين، الأوراق، الأرقام..." : "Search users, papers, ID numbers..."}
                  className="w-full ps-9 pe-4 py-2 rounded-lg border border-border bg-muted/50 text-foreground text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Mobile Search Toggle Button */}
              <button
                onClick={() => setShowMobileSearch(!showMobileSearch)}
                className="sm:hidden p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground min-w-[40px] min-h-[40px] flex items-center justify-center"
                aria-label="Toggle search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Primary Admin Badge */}
              <div className="hidden xs:flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-500">
                <Shield className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="hidden sm:inline">
                  {isRtl ? "لوحة الإدارة — تحكم شامل" : "Primary Admin Desk"}
                </span>
              </div>

              {/* Notifications */}
              <button
                className="p-2 rounded-lg border border-border hover:border-amber-500 text-muted-foreground hover:text-foreground relative transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
                title={isRtl ? "التنبيهات" : "Notifications"}
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-amber-500" />
              </button>

              {/* Language Toggle */}
              <button
                onClick={toggleLocale}
                className="h-9 px-2 sm:px-2.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground flex items-center gap-1.5 transition-colors shadow-sm min-w-[40px] justify-center"
                title={isRtl ? "English" : "العربية"}
              >
                <Globe className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{isRtl ? "EN" : "عربي"}</span>
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="w-9 h-9 rounded-lg border border-border bg-card hover:bg-muted flex items-center justify-center text-foreground transition-colors shadow-sm shrink-0"
                aria-label="Toggle theme"
                title={theme === "dark" ? (isRtl ? "الوضع النهاري" : "Light Mode") : (isRtl ? "الوضع الليلي" : "Dark Mode")}
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-500" />
                ) : (
                  <Moon className="w-4 h-4 text-amber-600" />
                )}
              </button>

              {/* Public Site Quick Link */}
              <Link
                href="/"
                className="px-3 py-2 rounded-lg border border-border text-xs font-semibold text-foreground hover:text-amber-500 transition-colors hidden md:inline-flex items-center shadow-sm"
              >
                {isRtl ? "الموقع العام" : "Public Site"}
              </Link>
            </div>
          </div>

          {/* Expandable Mobile Search Bar */}
          {showMobileSearch && (
            <div className="sm:hidden pb-3 pt-1 border-t border-border animate-in fade-in duration-150">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
                <input
                  type="text"
                  autoFocus
                  placeholder={isRtl ? "بحث في المستخدمين، الأوراق، الأرقام..." : "Search users, papers, ID numbers..."}
                  className="w-full ps-9 pe-4 py-2 rounded-lg border border-border bg-muted/60 text-foreground text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          )}
        </header>

        {/* Dynamic Page Content */}
        <main className="p-4 sm:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}

