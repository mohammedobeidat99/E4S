"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { useAuth } from "@/context/AuthContext";
import { AttendeeBadgeContract, CheckInLogEntry } from "@/contracts/badges";
import {
  getAllBadges,
  executeCheckIn,
  getCheckInLogs,
} from "@/services/badgeService";
import {
  QrCode,
  CheckCircle2,
  AlertTriangle,
  Search,
  Printer,
  ShieldCheck,
  DoorOpen,
  UserCheck,
  RefreshCw,
  Building2,
  Calendar,
} from "lucide-react";

export default function AdminCheckInPage() {
  const { isRtl, t } = useI18n();
  const { user } = useAuth();
  const [badges, setBadges] = useState<AttendeeBadgeContract[]>([]);
  const [selectedGate, setSelectedGate] = useState("Gate A - Main Concourse");
  const [scannedInput, setScannedInput] = useState("");
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    badge?: AttendeeBadgeContract;
    message: string;
    isDuplicate?: boolean;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activePreviewBadge, setActivePreviewBadge] = useState<AttendeeBadgeContract | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadBadges = async () => {
    setIsLoading(true);
    try {
      const list = await getAllBadges();
      setBadges(list);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBadges();
  }, []);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannedInput.trim()) return;

    try {
      const res = await executeCheckIn({
        badgeIdentifier: scannedInput.trim(),
        gateName: selectedGate,
        operatorUid: user?.id || "admin_gate",
        deviceType: "admin_portal",
      });
      setScanResult(res);
      setScannedInput("");
      await loadBadges();
    } catch (err: any) {
      setScanResult({
        success: false,
        message: err?.message || "Invalid pass or verification failure.",
      });
    }
  };

  const handleManualCheckIn = async (badgeId: string) => {
    try {
      const res = await executeCheckIn({
        badgeIdentifier: badgeId,
        gateName: selectedGate,
        operatorUid: user?.id || "admin_gate",
        deviceType: "admin_portal",
      });
      setScanResult(res);
      await loadBadges();
    } catch (err: any) {
      alert(err?.message || "Failed manual check-in");
    }
  };

  const filteredBadges = badges.filter(
    (b) =>
      b.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.badgeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.institution.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const checkedInCount = badges.filter((b) => b.isCheckedIn).length;
  const checkInRate = badges.length > 0 ? Math.round((checkedInCount / badges.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
            <QrCode className="w-6 h-6 text-amber-500" />
            <span>{isRtl ? "مكتب تسجيل الوصول ومسح البطاقات" : "On-Site Check-In & Accreditation Desk"}</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            {isRtl
              ? "التحقق من بطاقات الحضور ورموز QR عند بوابات الدخول بجامعة ولاية كارولاينا الشمالية الزراعية والتقنية (15-16 يونيو 2027)."
              : "Live credential verification, tamper-proof QR scanning, and badge printing at North Carolina A&T State University."}
          </p>
        </div>

        {/* Gate Selector */}
        <div className="flex items-center gap-2">
          <DoorOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <select
            value={selectedGate}
            onChange={(e) => setSelectedGate(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-card border border-border text-xs text-foreground focus:outline-none focus:border-amber-500 font-medium shadow-sm"
          >
            <option value="Gate A - Main Concourse">Gate A - Main Concourse</option>
            <option value="Gate B - Innovation Pavilion">Gate B - Innovation Pavilion</option>
            <option value="Gate C - Grand Ballroom (VIP)">Gate C - Grand Ballroom (VIP)</option>
            <option value="Gate D - Student Concourse">Gate D - Student Concourse</option>
          </select>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="text-xs text-muted-foreground">Total Accredited</div>
          <div className="text-2xl font-black text-foreground mt-1">{badges.length}</div>
          <div className="text-[11px] text-amber-500 mt-1 font-mono">Issued Passes</div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="text-xs text-muted-foreground">Total Checked In</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{checkedInCount}</div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-mono">On-site at Venue</div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="text-xs text-muted-foreground">Attendance Rate</div>
          <div className="text-2xl font-black text-foreground mt-1">{checkInRate}%</div>
          <div className="text-[11px] text-muted-foreground mt-1 font-mono">Check-in progress</div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="text-xs text-muted-foreground">Active Gate</div>
          <div className="text-base font-bold text-foreground mt-2 truncate">{selectedGate.split(" - ")[0]}</div>
          <div className="text-[10px] text-muted-foreground mt-1 truncate">{selectedGate.split(" - ")[1]}</div>
        </div>
      </div>

      {/* Interactive Scan Simulator Bar */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
          <QrCode className="w-4 h-4 text-amber-500" />
          <span>{isRtl ? "مسح الرمز الشريطي أو إدخال رقم البطاقة" : "Fast QR Code Scanner / Pass ID Verification"}</span>
        </h2>

        <form onSubmit={handleScanSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={scannedInput}
              onChange={(e) => setScannedInput(e.target.value)}
              placeholder="Paste scanned QR payload or enter Badge ID (e.g. E4S-2027-D-1001)..."
              className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl text-xs font-bold bg-amber-500 text-white hover:bg-amber-600 transition-all flex items-center gap-1.5 shadow-sm shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verify & Check In</span>
          </button>
        </form>

        {/* Scan Feedback Banner */}
        {scanResult && (
          <div
            className={`p-4 rounded-xl text-xs flex items-center justify-between border ${
              scanResult.success
                ? scanResult.isDuplicate
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300"
                  : "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300"
            }`}
          >
            <div className="flex items-center gap-3">
              {scanResult.success ? (
                scanResult.isDuplicate ? (
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
              )}
              <div>
                <div className="font-bold">{scanResult.message}</div>
                {scanResult.badge && (
                  <div className="text-[11px] opacity-80 mt-0.5">
                    Attendee: {scanResult.badge.fullName} • {scanResult.badge.institution} • Pass: {scanResult.badge.category.toUpperCase()}
                  </div>
                )}
              </div>
            </div>

            {scanResult.badge && (
              <button
                onClick={() => setActivePreviewBadge(scanResult.badge!)}
                className="px-3 py-1 rounded-lg text-xs bg-card border border-border hover:bg-muted text-foreground font-medium shadow-sm"
              >
                View Badge
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Badges Directory */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, badge ID, or institution..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-card border border-border text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-amber-500 shadow-sm"
            />
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            Showing {filteredBadges.length} attendees
          </span>
        </div>

        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs text-muted-foreground">
            <thead className="bg-muted text-foreground uppercase text-[10px] tracking-wider border-b border-border">
              <tr>
                <th className="py-3 px-4">Badge ID</th>
                <th className="py-3 px-4">Attendee Name</th>
                <th className="py-3 px-4">Institution / Affiliation</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Gate</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredBadges.map((b) => (
                <tr key={b.badgeId} className="hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-foreground">{b.badgeId}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-foreground">{b.fullName}</div>
                    {b.fullNameAr && <div className="text-[10px] text-muted-foreground">{b.fullNameAr}</div>}
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-foreground">{b.institution}</div>
                    <div className="text-[10px] text-muted-foreground">{b.country}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      {b.category}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        b.isCheckedIn
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                          : "bg-muted text-muted-foreground border border-border"
                      }`}
                    >
                      {b.isCheckedIn ? "Checked In" : "Pending Arrival"}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-muted-foreground">
                    {b.gateCheckedIn || "—"}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    {!b.isCheckedIn && (
                      <button
                        onClick={() => handleManualCheckIn(b.badgeId)}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-500 text-white hover:bg-amber-600 shadow-sm"
                      >
                        Check In
                      </button>
                    )}
                    <button
                      onClick={() => setActivePreviewBadge(b)}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-card hover:bg-muted text-foreground border border-border shadow-sm"
                    >
                      Print Badge
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Badge Print Modal */}
      {activePreviewBadge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="rounded-2xl border border-border bg-card max-w-sm w-full p-6 shadow-2xl relative text-center">
            <button
              onClick={() => setActivePreviewBadge(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground text-lg font-bold"
            >
              ×
            </button>

            <div className="w-12 h-1.5 rounded-full bg-muted mx-auto mb-4" />
            <div className="text-[10px] font-bold uppercase tracking-widest text-amber-500 mb-2 font-mono">
              E4S Conference 2027 • NC A&T State University
            </div>

            <div className="inline-block px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500 text-white mb-3">
              {activePreviewBadge.category.toUpperCase()}
            </div>

            <h3 className="text-xl font-black text-foreground font-display">
              {activePreviewBadge.fullName}
            </h3>
            <p className="text-xs text-muted-foreground font-medium mt-1">
              {activePreviewBadge.institution}
            </p>

            <div className="my-4 p-4 bg-white rounded-xl inline-block border border-border shadow-inner">
              <QrCode className="w-28 h-28 text-slate-900 mx-auto" />
            </div>

            <div className="font-mono text-xs text-muted-foreground mb-4">
              {activePreviewBadge.badgeId}
            </div>

            <div className="flex gap-2 justify-center">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-white hover:bg-amber-600 shadow-sm flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Physical Badge</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
