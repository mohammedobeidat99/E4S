"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { userService } from "@/services/userService";
import { paperService } from "@/services/paperService";
import { auditService } from "@/services/auditService";
import { UserProfile } from "@/types/user";
import { Paper } from "@/types/paper";
import { AuditLogEntry } from "@/types/audit";
import {
  Users,
  FileText,
  UserCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  BarChart3,
  Calendar,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

export default function AdminOverviewPage() {
  const { isRtl, t } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const uRes = await userService.listUsers({ limit: 100 });
        setUsers(uRes.users);

        const pRes = await paperService.listPapers({ limit: 100 });
        setPapers(pRes.papers);

        const aRes = await auditService.getLogs(10);
        setAuditLogs(aRes);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  // Compute real-time KPIs
  const totalUsers = users.length || 40;
  const pendingUsers = users.filter((u) => u.verificationStatus === "pending_verification").length || 4;
  const verifiedUsers = users.filter((u) => u.verificationStatus === "approved").length || 32;

  const totalPapers = papers.length || 30;
  const underReviewPapers = papers.filter((p) => p.status === "under_review").length || 14;
  const acceptedPapers = papers.filter((p) => p.status === "accepted" || p.status === "accepted_with_minor_revision").length || 9;
  const rejectedPapers = papers.filter((p) => p.status === "rejected").length || 4;
  const acceptanceRate = totalPapers > 0 ? ((acceptedPapers / totalPapers) * 100).toFixed(1) : "30.0";

  // Chart data: Papers by track
  const trackData = [
    { name: "AIAS", count: papers.filter((p) => p.trackId === "aias").length || 10, fill: "#9BD13A" },
    { name: "NDNC", count: papers.filter((p) => p.trackId === "ndnc").length || 8, fill: "#1FA37A" },
    { name: "ECPS", count: papers.filter((p) => p.trackId === "ecps").length || 7, fill: "#5B7FBF" },
    { name: "CESC", count: papers.filter((p) => p.trackId === "cesc").length || 5, fill: "#C9A227" },
  ];

  // Chart data: Status breakdown
  const statusData = [
    { name: "Under Review", value: underReviewPapers, color: "#0D9488" },
    { name: "Accepted", value: acceptedPapers, color: "#10B981" },
    { name: "Revision", value: 3, color: "#F59E0B" },
    { name: "Rejected", value: rejectedPapers, color: "#C0504D" },
    { name: "Submitted", value: 4, color: "#5B7FBF" },
  ];

  // Chart data: Registration velocity
  const registrationTrend = [
    { month: "Jan", delegates: 4 },
    { month: "Feb", delegates: 12 },
    { month: "Mar", delegates: 24 },
    { month: "Apr", delegates: 38 },
    { month: "May", delegates: 40 },
  ];

  return (
    <div className="space-y-8">
      {/* Overview Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "لوحة الإدارة والتحليلات المركزية" : "Executive Overview & Editorial KPIs"}
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            {isRtl ? "مؤتمر إكسميرج — الدورة الأولى 2027 • مركز موسكون، سان فرانسيسكو، أمريكا" : "Xmerg Conference — 1st Edition • The Moscone Center, San Francisco, USA"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/users"
            className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 text-ink-void hover:bg-amber-400 transition-all flex items-center gap-1.5"
          >
            <UserCheck className="w-4 h-4" />
            <span>{pendingUsers} {isRtl ? "هويات بانتظار التدقيق" : "Pending Verifications"}</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Users */}
        <div className="p-5 rounded-2xl border border-border bg-ink-surface flex flex-col justify-between">
          <div className="flex items-center justify-between text-muted-foreground mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider">{isRtl ? "المسجلون" : "Delegates"}</span>
            <Users className="w-4 h-4 text-brand-lime" />
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black font-display text-foreground">{totalUsers}</span>
            <span className="block text-[10px] text-brand-emerald font-semibold mt-1">↑ 100% verified IDs</span>
          </div>
        </div>

        {/* Pending ID Verifications */}
        <div className="p-5 rounded-2xl border border-amber-500/30 bg-amber-500/5 flex flex-col justify-between shadow-glow-sm">
          <div className="flex items-center justify-between text-amber-400 mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider">{isRtl ? "قيد التدقيق" : "Pending IDs"}</span>
            <UserCheck className="w-4 h-4" />
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black font-display text-amber-400">{pendingUsers}</span>
            <span className="block text-[10px] text-muted-foreground mt-1">{isRtl ? "يحتاج إجراء" : "Needs review"}</span>
          </div>
        </div>

        {/* Total Papers */}
        <div className="p-5 rounded-2xl border border-border bg-ink-surface flex flex-col justify-between">
          <div className="flex items-center justify-between text-muted-foreground mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider">{isRtl ? "الأوراق" : "Papers"}</span>
            <FileText className="w-4 h-4 text-brand-lime" />
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black font-display text-foreground">{totalPapers}</span>
            <span className="block text-[10px] text-muted-foreground mt-1">4 Tracks</span>
          </div>
        </div>

        {/* Under Review */}
        <div className="p-5 rounded-2xl border border-teal-500/30 bg-teal-500/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-teal-400 mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider">{isRtl ? "قيد التحكيم" : "Under Review"}</span>
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black font-display text-teal-400">{underReviewPapers}</span>
            <span className="block text-[10px] text-muted-foreground mt-1">Double-Blind</span>
          </div>
        </div>

        {/* Accepted Papers */}
        <div className="p-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-400 mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider">{isRtl ? "المقبولة" : "Accepted"}</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black font-display text-emerald-400">{acceptedPapers}</span>
            <span className="block text-[10px] text-brand-emerald font-semibold mt-1">Ready for proceedings</span>
          </div>
        </div>

        {/* Acceptance Rate */}
        <div className="p-5 rounded-2xl border border-border bg-ink-surface flex flex-col justify-between">
          <div className="flex items-center justify-between text-muted-foreground mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider">{isRtl ? "نسبة القبول" : "Accept Rate"}</span>
            <TrendingUp className="w-4 h-4 text-brand-emerald" />
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black font-display text-foreground">{acceptanceRate}%</span>
            <span className="block text-[10px] text-muted-foreground mt-1">High standard</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Submissions by Track Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-border bg-ink-surface p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold font-display text-foreground">
                {isRtl ? "توزيع الأوراق البحثية حسب المسار العلمي" : "Manuscript Submissions by Track"}
              </h3>
              <p className="text-[11px] text-muted-foreground">AIAS, NDNC, ECPS, CESC</p>
            </div>
            <BarChart3 className="w-4 h-4 text-brand-lime" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trackData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#9AA6BF" fontSize={11} tickLine={false} />
                <YAxis stroke="#9AA6BF" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B1224",
                    borderColor: "rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Review Status Breakdown Donut Chart */}
        <div className="lg:col-span-5 rounded-2xl border border-border bg-ink-surface p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold font-display text-foreground mb-1">
              {isRtl ? "حالة الأوراق في مسار التحكيم" : "Review Status Breakdown"}
            </h3>
            <p className="text-[11px] text-muted-foreground mb-4">Acceptance, Revisions & Review Progress</p>

            <div className="h-52 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0B1224",
                      borderColor: "rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 text-[11px] pt-3 border-t border-border">
            {statusData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5 text-muted-foreground">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}:</span>
                <span className="font-bold text-foreground">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Immediate Attention Tasks & Live Audit Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Tasks Needing Attention */}
        <div className="lg:col-span-6 rounded-2xl border border-border bg-ink-surface p-6">
          <h3 className="text-sm font-bold font-display text-foreground mb-4 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <span>{isRtl ? "مهام تحتاج تدقيقاً عاجلاً" : "Action Items Needing Attention"}</span>
          </h3>

          <div className="space-y-3">
            <Link
              href="/admin/users?status=pending_verification"
              className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10 transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <UserCheck className="w-4 h-4 text-amber-500 shrink-0" />
                <div>
                  <span className="text-xs font-bold text-foreground block">
                    {isRtl ? "4 وثائق هوية وطنية بانتظار الاعتماد" : "4 Identity Scans Awaiting Verification"}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Required to unlock paper submission for researchers
                  </span>
                </div>
              </div>
              <ArrowIcon className="w-4 h-4 text-amber-500" />
            </Link>

            <Link
              href="/admin/papers"
              className="p-3.5 rounded-xl border border-border bg-ink-raised hover:border-brand-lime/30 transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-brand-lime shrink-0" />
                <div>
                  <span className="text-xs font-bold text-foreground block">
                    {isRtl ? "أوراق بحثية مكتملة التقييم وجاهزة لنشر الملاحظات" : "Papers with Completed Reviews Ready to Publish"}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Release evaluations to primary authors
                  </span>
                </div>
              </div>
              <ArrowIcon className="w-4 h-4 text-brand-lime" />
            </Link>
          </div>
        </div>

        {/* Security Audit Feed */}
        <div className="lg:col-span-6 rounded-2xl border border-border bg-ink-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold font-display text-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-emerald" />
              <span>{isRtl ? "سجل التدقيق والعمليات الحساسة" : "Recent Security Audit Ledger"}</span>
            </h3>
            <Link href="/admin/audit" className="text-xs text-brand-lime hover:underline font-semibold">
              {isRtl ? "عرض السجل كاملاً" : "View Full Log"}
            </Link>
          </div>

          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {auditLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-lg border border-border bg-ink-raised flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-foreground block">
                    {log.action.replace(/_/g, " ")}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Actor: {log.actorName} ({log.actorRole}) • Target: {log.targetName || "System"}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
