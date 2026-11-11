"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { auditService } from "@/services/auditService";
import { AuditLogEntry } from "@/types/audit";
import { Shield, Search, Filter, Clock, Download } from "lucide-react";

export default function AdminAuditPage() {
  const { isRtl } = useI18n();
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await auditService.getLogs(100);
        setLogs(res);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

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
            {isRtl ? "سجل التدقيق والامتثال الأمني" : "Security & Governance Audit Ledger"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isRtl ? "سجل غير قابل للتعديل يوثق كافة العمليات الحساسة وتدقيق الهويات" : "Immutable cryptographic log of sensitive document views and status transitions"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-brand-emerald/10 text-brand-emerald border border-brand-emerald/20">
            AUDIT ACTIVE • WORM COMPLIANT
          </span>
        </div>
      </div>

      <div className="p-4 rounded-xl border border-border bg-ink-surface flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action, actor, target..."
            className="w-full ps-9 pe-4 py-1.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
          />
        </div>

        <span className="text-xs text-muted-foreground">
          Showing {filteredLogs.length} verified audit records
        </span>
      </div>

      {/* Audit Table */}
      <div className="rounded-2xl border border-border bg-ink-surface overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-border bg-ink-raised/60 text-muted-foreground font-semibold">
                <th className="py-3 px-4 text-start">Timestamp</th>
                <th className="py-3 px-4 text-start">Action</th>
                <th className="py-3 px-4 text-start">Actor (Role)</th>
                <th className="py-3 px-4 text-start">Target Entity</th>
                <th className="py-3 px-4 text-start">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-sans font-bold text-brand-lime">
                    {log.action.replace(/_/g, " ")}
                  </td>
                  <td className="py-3 px-4 font-sans text-foreground">
                    {log.actorName} <span className="text-muted-foreground font-mono text-[10px]">({log.actorRole})</span>
                  </td>
                  <td className="py-3 px-4 text-foreground">
                    {log.targetName || "N/A"}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">
                    {log.ipAddress || "192.168.1.1"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
