"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { XmergMark } from "@/components/brand/XmergLogo";
import {
  LayoutDashboard,
  Users,
  FileText,
  UserCheck,
  Calendar,
  Mail,
  Shield,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  ExternalLink,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isRtl, t } = useI18n();
  const { user, role, switchRole, isLoading } = useAuth();
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Dedicated navigation for the Primary Admin who oversees the entire conference
  const navItems = [
    { href: "/admin", labelEn: "Overview & Analytics", labelAr: "المؤشرات والتحليلات المركزية", icon: LayoutDashboard },
    { href: "/admin/users", labelEn: "Users & ID Verification", labelAr: "المستخدمون وتدقيق الهويات", icon: UserCheck, count: "4" },
    { href: "/admin/papers", labelEn: "Papers & Review Hub", labelAr: "إدارة الأوراق والتحكيم", icon: FileText, count: "12" },
    { href: "/admin/reviewers", labelEn: "Reviewers Pool", labelAr: "هيئة المحكمين والتعيينات", icon: Users },
    { href: "/admin/program", labelEn: "Program & Sessions", labelAr: "البرنامج والجدول الزمني", icon: Calendar },
    { href: "/admin/communications", labelEn: "Communication & Emails", labelAr: "المراسلات والتعميمات", icon: Mail },
    { href: "/admin/audit", labelEn: "Security Audit Log", labelAr: "سجل التدقيق الأمني", icon: Shield },
    { href: "/admin/settings", labelEn: "Conference Settings", labelAr: "إعدادات المؤتمر والسياسات", icon: Settings },
  ];

  // Access Guard & Login Gate: The dashboard is strictly separated for the Primary Admin
  if (!isLoading && (!user || role !== "admin")) {
    const BackArrow = isRtl ? ArrowRight : ArrowLeft;
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-card border border-border p-8 rounded-2xl text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center mx-auto shadow-sm">
            <Shield className="w-8 h-8" />
          </div>

          <div>
            <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20 mb-2">
              {isRtl ? "بوابة الإدارة المركزية المستقلة" : "Executive Administration Desk"}
            </span>
            <h2 className="text-2xl font-bold font-display text-foreground">
              {isRtl ? "دخول المدير الرئيسي للمؤتمر" : "Primary Admin Sign-In"}
            </h2>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              {isRtl
                ? "لوحة التحكم المركزية المفصولة لإدارة وتدقيق كافة عمليات مؤتمر إكسميرج 2026 (الهويات، الأبحاث، المحكمين، البرامج، والإعدادات)."
                : "Centralized mission control isolated for the Primary Administrator to supervise all conference operations."}
            </p>
          </div>

          {/* Credentials Form Box */}
          <div className="p-4 rounded-xl border border-border bg-muted/40 text-start text-xs space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                {isRtl ? "البريد الإلكتروني للإدارة" : "Administrator Email"}
              </label>
              <input
                type="email"
                readOnly
                value="admin@demo.com"
                className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground font-mono text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                {isRtl ? "كلمة المرور" : "Password"}
              </label>
              <input
                type="password"
                readOnly
                value="••••••••"
                className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground font-mono text-xs focus:outline-none"
              />
            </div>
            <div className="text-[10px] text-amber-500 font-medium">
              {isRtl ? "حساب المدير المعين: د. زيد القاضي (صلاحيات كاملة)" : "Designated Admin: Dr. Zaid Al-Qadi (Full Authority)"}
            </div>
          </div>

          <div className="pt-1 flex flex-col gap-2.5">
            <button
              onClick={() => switchRole("admin")}
              className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-ink-void font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Shield className="w-4 h-4" />
              <span>{isRtl ? "تسجيل الدخول إلى لوحة القيادة المركزية" : "Sign in to Executive Dashboard"}</span>
            </button>

            <Link
              href="/"
              className="w-full py-2 px-4 rounded-xl text-xs text-muted-foreground hover:text-foreground transition-all flex items-center justify-center gap-1.5"
            >
              <BackArrow className="w-3.5 h-3.5" />
              <span>{isRtl ? "العودة للموقع العام للمؤتمر" : "Back to Public Conference Site"}</span>
            </Link>
          </div>
        </div>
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
        className={`fixed lg:sticky top-0 z-50 h-screen bg-card border-e border-border flex flex-col justify-between transition-all duration-300 ${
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
              <XmergMark className="w-8 h-8 shrink-0" />
              {!sidebarCollapsed && (
                <div>
                  <span className="font-display font-black tracking-tight text-foreground text-lg leading-none">
                    XMERG
                  </span>
                  <span className="block text-[9px] font-bold text-amber-500 uppercase tracking-widest mt-0.5">
                    {isRtl ? "الداشبورد الرئيسية" : "PRIMARY ADMIN"}
                  </span>
                </div>
              )}
            </Link>

            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-170px)]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                    isActive
                      ? "bg-amber-500 text-ink-void font-bold shadow-sm"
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
                          ? "bg-ink-void/20 text-ink-void"
                          : "bg-muted text-amber-500 border border-amber-500/20"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </Link>
              );
            })}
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
        <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Admin Search Bar */}
            <div className="relative w-64 sm:w-80 hidden sm:block">
              <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
              <input
                type="text"
                placeholder={isRtl ? "بحث في المستخدمين، الأوراق، الأرقام الوطنية..." : "Search users, papers, ID numbers..."}
                className="w-full ps-9 pe-4 py-1.5 rounded-lg border border-border bg-muted/50 text-foreground text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Primary Admin Badge */}
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-500">
              <Shield className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">
                {isRtl ? "لوحة الإدارة الرئيسية — تحكم شامل" : "Primary Admin Desk — Full Control"}
              </span>
            </div>

            {/* Notifications */}
            <button
              className="p-2 rounded-lg border border-border hover:border-amber-500 text-muted-foreground hover:text-foreground relative"
              title={isRtl ? "التنبيهات" : "Notifications"}
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-amber-500" />
            </button>

            {/* Public Site Quick Link */}
            <Link
              href="/"
              className="px-3 py-1.5 rounded-lg border border-border text-xs font-semibold text-foreground hover:text-amber-500 transition-colors hidden sm:inline-block"
            >
              {isRtl ? "الموقع العام" : "Public Site"}
            </Link>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="p-4 sm:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}
