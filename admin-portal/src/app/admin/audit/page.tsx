"use client";

import React, { useState, useEffect, useCallback } from "react";
import { auditService } from "@/services/auditService";
import { AuditLogEntry } from "@/types/audit";
import {
  Search,
  Pause,
  Play,
  Trash2,
  RefreshCw,
  CheckCircle2,
  Clock,
} from "lucide-react";

const RETENTION_STORAGE_KEY = "e4s_audit_retention_days";
const LAST_PURGE_STORAGE_KEY = "e4s_audit_last_purge_at";
const AUTO_PURGE_INTERVAL_MS = 6 * 60 * 60 * 1000; // Run auto-cleanup at most once every 6 hours

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLive, setIsLive] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [pageSize, setPageSize] = useState<number>(50);
  const [retentionDays, setRetentionDays] = useState<number>(3);
  const [isPurging, setIsPurging] = useState(false);
  const [purgeNotice, setPurgeNotice] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  // Restore preferred retention period (2 or 3 days)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = Number(localStorage.getItem(RETENTION_STORAGE_KEY));
    if (saved === 2 || saved === 3) {
      setRetentionDays(saved);
    }
  }, []);

  // Pause live Firestore listener when tab is hidden to conserve read quota under high traffic
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Real-time bounded listener (throttled in auditService to handle high request bursts safely)
  useEffect(() => {
    if (!isLive || !isTabVisible) return;

    const unsubscribe = auditService.subscribeToLogs(pageSize, (incoming) => {
      setLogs(incoming);
      setIsLoading(false);
      setLastUpdated(new Date().toLocaleTimeString());
    });

    return () => unsubscribe();
  }, [isLive, isTabVisible, pageSize]);

  // Automatic background retention purge (runs at most once every 6 hours)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const lastPurge = Number(localStorage.getItem(LAST_PURGE_STORAGE_KEY) || "0");
    if (Date.now() - lastPurge < AUTO_PURGE_INTERVAL_MS) return;

    localStorage.setItem(LAST_PURGE_STORAGE_KEY, String(Date.now()));
    auditService
      .purgeExpiredLogs(retentionDays)
      .then(({ deletedCount }) => {
        if (deletedCount > 0) {
          setPurgeNotice(
            `Auto-retention cleaned ${deletedCount} audit record(s) older than ${retentionDays} days.`
          );
        }
      })
      .catch(() => {});
  }, [retentionDays]);

  const handleRetentionChange = (days: number) => {
    setRetentionDays(days);
    if (typeof window !== "undefined") {
      localStorage.setItem(RETENTION_STORAGE_KEY, String(days));
    }
  };

  const handleManualPurge = useCallback(async () => {
    setIsPurging(true);
    setPurgeNotice(null);
    try {
      const { deletedCount } = await auditService.purgeExpiredLogs(retentionDays);
      if (typeof window !== "undefined") {
        localStorage.setItem(LAST_PURGE_STORAGE_KEY, String(Date.now()));
      }
      setPurgeNotice(
        deletedCount > 0
          ? `Purged ${deletedCount} audit record(s) older than ${retentionDays} days.`
          : `All audit records are within the last ${retentionDays} days — nothing to purge.`
      );
      if (!isLive) {
        const fresh = await auditService.getLogs(pageSize);
        setLogs(fresh);
        setLastUpdated(new Date().toLocaleTimeString());
      }
    } finally {
      setIsPurging(false);
    }
  }, [retentionDays, isLive, pageSize]);

  const handleManualRefresh = async () => {
    setIsLoading(true);
    try {
      const fresh = await auditService.getLogs(pageSize);
      setLogs(fresh);
      setLastUpdated(new Date().toLocaleTimeString());
    } finally {
      setIsLoading(false);
    }
  };

  const filteredLogs = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.actorName.toLowerCase().includes(search.toLowerCase()) ||
      (l.targetName && l.targetName.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            Security &amp; Governance Audit Ledger
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real-time throttled audit stream with automatic {retentionDays}-day data retention
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsLive((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border flex items-center gap-1.5 transition-colors ${
              isLive
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/20"
                : "bg-muted text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            {isLive ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>LIVE STREAM</span>
                <Pause className="w-3 h-3 ms-1" />
              </>
            ) : (
              <>
                <Play className="w-3 h-3" />
                <span>PAUSED</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleManualRefresh}
            className="px-2.5 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground flex items-center gap-1.5 transition-colors"
            title="Refresh logs now"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {purgeNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{purgeNotice}</span>
        </div>
      )}

      {/* Search + Window Size + Auto-Retention Controls */}
      <div className="p-4 rounded-xl border border-border bg-card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action, actor, target..."
            className="w-full ps-9 pe-4 py-1.5 rounded-lg border border-border bg-muted text-foreground text-xs focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Window:</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border border-border bg-muted text-foreground text-xs font-semibold focus:outline-none focus:border-amber-500"
            >
              <option value={50}>Latest 50</option>
              <option value={100}>Latest 100</option>
              <option value={200}>Latest 200</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">Auto-Delete:</span>
            <select
              value={retentionDays}
              onChange={(e) => handleRetentionChange(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border border-border bg-muted text-foreground text-xs font-semibold focus:outline-none focus:border-amber-500"
            >
              <option value={2}>Every 2 Days</option>
              <option value={3}>Every 3 Days</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleManualPurge}
            disabled={isPurging}
            className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isPurging ? "Purging..." : `Purge > ${retentionDays}d`}</span>
          </button>

          <span className="text-muted-foreground">
            Showing <strong className="text-foreground">{filteredLogs.length}</strong> records
            {lastUpdated ? ` • ${lastUpdated}` : ""}
          </span>
        </div>
      </div>

      {/* Audit Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-muted-foreground font-semibold">
                <th className="py-3 px-4 text-start">Timestamp</th>
                <th className="py-3 px-4 text-start">Action</th>
                <th className="py-3 px-4 text-start">Actor (Role)</th>
                <th className="py-3 px-4 text-start">Target Entity</th>
                <th className="py-3 px-4 text-start">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 font-mono">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-muted-foreground font-sans">
                    Connecting to live audit stream...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-muted-foreground font-sans">
                    No matching audit records found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/40 transition-colors">
                    <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-sans font-bold text-amber-600 dark:text-amber-400">
                      {log.action.replace(/_/g, " ")}
                    </td>
                    <td className="py-3 px-4 font-sans text-foreground">
                      {log.actorName}{" "}
                      <span className="text-muted-foreground font-mono text-[10px]">
                        ({log.actorRole})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-foreground">
                      {log.targetName || "N/A"}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {log.ipAddress || "client-session"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
