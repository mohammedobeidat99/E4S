"use client";

import React, { useState } from "react";
import * as XLSX from "xlsx";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebaseFirestore } from "@/services/firebase/app";
import { auditService } from "@/services/auditService";
import { notificationService } from "@/services/notificationService";
import {
  Upload,
  FileSpreadsheet,
  X,
  CheckCircle2,
  AlertCircle,
  Download,
  Mail,
  ShieldAlert,
  Loader2,
  Users,
} from "lucide-react";

interface ParsedRow {
  email: string;
  name: string;
  university: string;
  country: string;
  track: string;
  role: string;
}

interface ImportResultRow {
  uid?: string;
  email: string;
  name: string;
  university: string;
  country: string;
  track: string;
  role: string;
  temporaryPassword?: string;
  status: "created" | "skipped" | "error";
  reason?: string;
  emailSent?: boolean;
}

interface BulkUserImportModalProps {
  open: boolean;
  onClose: () => void;
  onImported: () => Promise<void> | void;
  adminId?: string;
  adminName?: string;
}

function cleanText(val: unknown): string {
  if (val === null || val === undefined) return "";
  return String(val).replace(/\u00A0/g, " ").trim();
}

function pickColumn(row: Record<string, unknown>, candidates: string[]): string {
  const keys = Object.keys(row);
  for (const candidate of candidates) {
    const match = keys.find(
      (k) => k.replace(/\u00A0/g, " ").trim().toLowerCase() === candidate
    );
    if (match !== undefined) {
      return cleanText(row[match]);
    }
  }
  return "";
}

export function BulkUserImportModal({
  open,
  onClose,
  onImported,
  adminId,
  adminName,
}: BulkUserImportModalProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [results, setResults] = useState<ImportResultRow[] | null>(null);
  const [summary, setSummary] = useState<{
    total: number;
    created: number;
    skipped: number;
    errors: number;
  } | null>(null);

  if (!open) return null;

  const handleReset = () => {
    setFileName(null);
    setParsedRows([]);
    setParseError(null);
    setResults(null);
    setSummary(null);
  };

  const processFile = async (file: File) => {
    setParseError(null);
    setResults(null);
    setSummary(null);
    setFileName(file.name);

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".xlsx") && !lowerName.endsWith(".xls") && !lowerName.endsWith(".csv")) {
      setParseError("Unsupported file format. Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.");
      setParsedRows([]);
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        throw new Error("The uploaded file contains no worksheets.");
      }
      const worksheet = workbook.Sheets[firstSheetName];
      const rawJson = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
        defval: "",
      });

      const mapped: ParsedRow[] = rawJson
        .map((row) => ({
          email: pickColumn(row, ["email", "e-mail", "email address"]).toLowerCase(),
          name: pickColumn(row, ["name", "full name", "fullname"]),
          university: pickColumn(row, ["university", "institution", "affiliation", "organization"]),
          country: pickColumn(row, ["country", "country of residence", "location"]),
          track: pickColumn(row, ["track", "conference track", "topic"]),
          role: pickColumn(row, ["role", "user role", "type"]) || "Reviewer",
        }))
        .filter((r) => r.email.length > 0 || r.name.length > 0);

      if (mapped.length === 0) {
        throw new Error(
          "No valid rows found. Ensure your sheet has columns: Email, Name, University, Country, Track, Role."
        );
      }

      setParsedRows(mapped);
    } catch (err: any) {
      setParseError(err?.message || "Failed to parse Excel/CSV file.");
      setParsedRows([]);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const handleDownloadSample = () => {
    const sampleCsv = [
      "Email,Name,University,Country,Track,Role",
      "Reviewer1@xmergllc.com,Reviewer1,Kasdy Merbah Univ.,USA,Engineering,Reviewer",
      "Reviewer2@xmergllc.com,Reviewer2,Universite of Constantine 3,Jordan,Energy,Admin",
    ].join("\n");
    const blob = new Blob([sampleCsv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "E4S_2027_Bulk_Users_Template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadCredentialsCsv = () => {
    if (!results) return;
    const headers = [
      "Email",
      "Name",
      "University",
      "Country",
      "Track",
      "Role",
      "Temporary Password",
      "Status",
      "Email Sent",
      "Notes",
    ];
    const csvRows = results.map((r) => [
      `"${r.email}"`,
      `"${r.name.replace(/"/g, '""')}"`,
      `"${r.university.replace(/"/g, '""')}"`,
      `"${r.country.replace(/"/g, '""')}"`,
      `"${r.track}"`,
      `"${r.role}"`,
      `"${r.temporaryPassword || ""}"`,
      `"${r.status}"`,
      `"${r.emailSent ? "Yes" : "No"}"`,
      `"${(r.reason || "").replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(","), ...csvRows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `E4S_2027_Created_Accounts_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCreateAccounts = async () => {
    if (parsedRows.length === 0) return;
    setIsImporting(true);
    setParseError(null);

    try {
      const response = await fetch("/api/bulk-create-users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          users: parsedRows,
          sendWelcomeEmail,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.error || "Failed to provision user accounts.");
      }

      const db = getFirebaseFirestore();
      const apiResults: ImportResultRow[] = data.results || [];

      // Persist each created user's Firestore profile with mustChangePassword: true
      if (db) {
        await Promise.all(
          apiResults
            .filter((r) => r.status === "created" && r.uid)
            .map(async (r) => {
              const isAdminRole = r.role === "admin";
              const rolesList = isAdminRole ? ["admin", "administrator"] : [r.role];
              const userDoc = {
                id: r.uid!,
                email: r.email,
                fullName: r.name,
                fullNameArabic: r.name,
                gender: "Prefer not to say",
                dateOfBirth: "",
                nationality: r.country,
                countryOfResidence: r.country,
                city: r.country,
                phoneNumber: "",
                title: isAdminRole ? "Dr." : "Prof./Dr.",
                institution: r.university,
                department: r.track.toUpperCase(),
                position: isAdminRole ? "Conference Administrator" : "Peer Reviewer",
                academicDegree: "PhD",
                participationType: isAdminRole ? "Speaker" : "Presenter",
                role: r.role,
                roles: rolesList,
                primaryRole: isAdminRole ? "administrator" : r.role,
                assignedTracks: [r.track],
                track: r.track,
                verificationStatus: "approved",
                statusNotes: "Pre-approved via Directorate Bulk Account Provisioning.",
                mustChangePassword: true,
                isEmailVerified: true,
                termsAccepted: true,
                dataProcessingConsent: true,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                provisionedBy: adminId || "admin",
              };

              await setDoc(doc(db, "users", r.uid!), userDoc, { merge: true });

              await notificationService
                .createNotification({
                  userId: r.uid!,
                  titleEn: "Welcome to E4S Conference 2027",
                  titleAr: "أهلاً بك في مؤتمر E4S الدولي 2027",
                  messageEn: `Your ${r.role.toUpperCase()} account for the ${r.track.toUpperCase()} track is active. Please update your temporary password on first login.`,
                  messageAr: `تم تفعيل حسابك بنجاح. يرجى تغيير كلمة المرور المؤقتة فور تسجيل الدخول الأول.`,
                  type: "info",
                  actionLink: isAdminRole ? "/admin" : "/portal",
                })
                .catch(() => {});
            })
        );
      }

      await auditService
        .logAction({
          action: "bulk_users_imported",
          actorId: adminId || "admin",
          actorName: adminName || "E4S Conference Directorate",
          actorRole: "admin",
          targetId: "users_batch",
          targetName: fileName || "Excel/CSV Import",
          targetType: "user",
          details: data.summary,
        })
        .catch(() => {});

      setResults(apiResults);
      setSummary(data.summary);
      await onImported();
    } catch (err: any) {
      setParseError(err?.message || "Bulk import failed.");
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                Bulk Import Accounts (Excel / CSV)
              </h2>
              <p className="text-xs text-muted-foreground">
                Upload an Excel (.xlsx / .xls) or CSV sheet to auto-create accounts with forced first-login password reset
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {parseError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {/* Upload Zone (hidden once results are shown) */}
          {!results && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-dashed border-amber-500/40 bg-amber-500/5">
                <div className="space-y-1">
                  <p className="font-bold text-foreground">
                    Expected Columns: <span className="font-mono text-amber-500">Email, Name, University, Country, Track, Role</span>
                  </p>
                  <p className="text-muted-foreground">
                    Every created account gets an auto-generated secure temporary password and is forced to change it on first sign-in.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadSample}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border bg-card hover:bg-muted text-foreground font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-amber-500" />
                  <span>Sample CSV</span>
                </button>
              </div>

              <label
                onDragEnter={handleDragOver}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`block cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-all ${
                  isDragging
                    ? "border-amber-500 bg-amber-500/10 scale-[1.01]"
                    : "border-border hover:border-amber-500/60 bg-muted/30"
                }`}
              >
                <Upload className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                <span className="block font-bold text-foreground text-sm">
                  {isDragging
                    ? "Drop your Excel / CSV file here"
                    : fileName
                    ? `Selected: ${fileName}`
                    : "Drag & drop or click to upload Excel (.xlsx, .xls) or CSV file"}
                </span>
                <span className="block text-[11px] text-muted-foreground mt-1">
                  Up to 200 accounts per batch
                </span>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </>
          )}

          {/* Preview Table */}
          {parsedRows.length > 0 && !results && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-amber-500" />
                  Previewing {parsedRows.length} account(s) ready to create
                </span>

                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={sendWelcomeEmail}
                    onChange={(e) => setSendWelcomeEmail(e.target.checked)}
                    className="rounded border-border accent-amber-500 w-4 h-4"
                  />
                  <Mail className="w-3.5 h-3.5 text-amber-500" />
                  <span className="font-semibold text-foreground">
                    Email temporary credentials via admin@e4s-usa.com
                  </span>
                </label>
              </div>

              <div className="rounded-xl border border-border overflow-hidden max-h-64 overflow-y-auto">
                <table className="w-full text-start text-[11px]">
                  <thead className="bg-muted/70 text-muted-foreground sticky top-0">
                    <tr>
                      <th className="py-2.5 px-3 text-start">Email</th>
                      <th className="py-2.5 px-3 text-start">Name</th>
                      <th className="py-2.5 px-3 text-start">University</th>
                      <th className="py-2.5 px-3 text-start">Country</th>
                      <th className="py-2.5 px-3 text-start">Track</th>
                      <th className="py-2.5 px-3 text-start">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {parsedRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-muted/30">
                        <td className="py-2 px-3 font-mono text-foreground">{row.email}</td>
                        <td className="py-2 px-3 font-semibold text-foreground">{row.name}</td>
                        <td className="py-2 px-3 text-muted-foreground">{row.university}</td>
                        <td className="py-2 px-3 text-muted-foreground">{row.country}</td>
                        <td className="py-2 px-3 text-foreground">{row.track}</td>
                        <td className="py-2 px-3">
                          <span className="px-2 py-0.5 rounded font-bold uppercase text-[10px] bg-amber-500/15 text-amber-500 border border-amber-500/30">
                            {row.role}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Results Table */}
          {results && summary && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center">
                  <span className="text-xl font-black font-mono text-emerald-500 block">
                    {summary.created}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Accounts Created
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-center">
                  <span className="text-xl font-black font-mono text-amber-500 block">
                    {summary.skipped}
                  </span>
                  <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    Skipped (Exists)
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-center">
                  <span className="text-xl font-black font-mono text-rose-500 block">
                    {summary.errors}
                  </span>
                  <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    Errors
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>
                    Download the credentials CSV now — temporary passwords will not be shown again once closed.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadCredentialsCsv}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Credentials CSV</span>
                </button>
              </div>

              <div className="rounded-xl border border-border overflow-hidden max-h-72 overflow-y-auto">
                <table className="w-full text-start text-[11px]">
                  <thead className="bg-muted/70 text-muted-foreground sticky top-0">
                    <tr>
                      <th className="py-2.5 px-3 text-start">Email</th>
                      <th className="py-2.5 px-3 text-start">Role / Track</th>
                      <th className="py-2.5 px-3 text-start">Temporary Password</th>
                      <th className="py-2.5 px-3 text-start">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {results.map((r, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3 font-mono text-foreground">{r.email}</td>
                        <td className="py-2 px-3 text-muted-foreground uppercase">
                          {r.role} • {r.track}
                        </td>
                        <td className="py-2 px-3 font-mono font-bold text-emerald-500">
                          {r.temporaryPassword || "—"}
                        </td>
                        <td className="py-2 px-3">
                          {r.status === "created" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              Created {r.emailSent ? "• Emailed" : ""}
                            </span>
                          ) : r.status === "skipped" ? (
                            <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 font-bold">
                              Skipped ({r.reason})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-500 font-bold">
                              Error ({r.reason})
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-muted/30 flex items-center justify-between gap-3">
          {results ? (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground"
              >
                Import Another Sheet
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
              >
                Done
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                disabled={isImporting}
                className="px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateAccounts}
                disabled={parsedRows.length === 0 || isImporting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm disabled:opacity-50 transition-all"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating {parsedRows.length} Accounts...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Create {parsedRows.length || ""} Accounts</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
