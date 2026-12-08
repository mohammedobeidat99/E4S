"use client";

import React, { useState, useEffect } from "react";
import { programService } from "@/services/programService";
import { paperService } from "@/services/paperService";
import {
  ProgramSessionContract,
  ProgramPageConfig,
  ProgramDayConfig,
  DEFAULT_PROGRAM_CONFIG,
  ConferenceHall,
  SessionType,
} from "@/contracts/program";
import { Paper } from "@/types/paper";
import {
  Calendar,
  Plus,
  Edit2,
  Trash2,
  FileText,
  X,
  Check,
  Building,
  Eye,
  EyeOff,
  Settings,
  Mic,
  Sparkles,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";

type SpeakerEntry = {
  id: string;
  name: string;
  affiliation: string;
  role: "keynote" | "speaker" | "panelist";
};

export default function AdminProgramPage() {
  const [config, setConfig] = useState<ProgramPageConfig>(DEFAULT_PROGRAM_CONFIG);
  const [activeDay, setActiveDay] = useState<number>(1);
  const [sessions, setSessions] = useState<ProgramSessionContract[]>([]);
  const [halls, setHalls] = useState<ConferenceHall[]>([]);
  const [acceptedPapers, setAcceptedPapers] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isTogglingComingSoon, setIsTogglingComingSoon] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Page Config & Coming Soon Settings Modal State
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [cfgComingSoonTitle, setCfgComingSoonTitle] = useState("");
  const [cfgComingSoonSubtitle, setCfgComingSoonSubtitle] = useState("");
  const [cfgPageBadge, setCfgPageBadge] = useState("");
  const [cfgPageTitle, setCfgPageTitle] = useState("");
  const [cfgPageSubtitle, setCfgPageSubtitle] = useState("");
  const [cfgDays, setCfgDays] = useState<ProgramDayConfig[]>([]);
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  // Session Editor Modal State
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [formDay, setFormDay] = useState<number>(1);
  const [formStartTime, setFormStartTime] = useState("09:00");
  const [formEndTime, setFormEndTime] = useState("10:30");
  const [formTitleEn, setFormTitleEn] = useState("");
  const [formDescEn, setFormDescEn] = useState("");
  const [formType, setFormType] = useState<SessionType>("technical_session");
  const [formTrackId, setFormTrackId] = useState<any>("energy");
  const [formHallId, setFormHallId] = useState("hall-a");
  const [formCustomHall, setFormCustomHall] = useState("");
  const [formChairName, setFormChairName] = useState("");
  const [formChairAffiliation, setFormChairAffiliation] = useState("");
  const [formSpeakers, setFormSpeakers] = useState<SpeakerEntry[]>([]);
  const [newSpkName, setNewSpkName] = useState("");
  const [newSpkAff, setNewSpkAff] = useState("");
  const [newSpkRole, setNewSpkRole] = useState<"keynote" | "speaker" | "panelist">("keynote");
  const [isSavingSession, setIsSavingSession] = useState(false);

  // Paper Slotting Drawer State
  const [slottingSession, setSlottingSession] = useState<ProgramSessionContract | null>(null);

  const flashNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 4000);
  };

  useEffect(() => {
    const unsubConfig = programService.subscribeConfig((cfg) => {
      setConfig(cfg);
    });
    const unsubSessions = programService.subscribeSessions((list) => {
      setSessions(list);
      setIsLoading(false);
    });
    programService.getHalls().then(setHalls).catch(() => {});
    paperService
      .listPapers({ limit: 100 })
      .then((res) => setAcceptedPapers(res.papers))
      .catch(() => {});

    return () => {
      unsubConfig();
      unsubSessions();
    };
  }, []);

  const days = config.days && config.days.length > 0 ? config.days : DEFAULT_PROGRAM_CONFIG.days;
  const visibleSessions =
    activeDay === 0 ? sessions : sessions.filter((s) => s.day === activeDay);

  // One-Click Coming Soon Toggle
  const handleToggleComingSoon = async () => {
    setIsTogglingComingSoon(true);
    try {
      const nextValue = !config.comingSoonMode;
      await programService.saveConfig({ comingSoonMode: nextValue });
      flashNotice(
        nextValue
          ? 'Coming Soon mode ACTIVATED — Public /schedule page now hides all sessions and shows "Coming Soon".'
          : "Program is now LIVE — Public /schedule page now displays the full schedule."
      );
    } catch (err: any) {
      alert(err?.message || "Failed to update Coming Soon mode");
    } finally {
      setIsTogglingComingSoon(false);
    }
  };

  // Open Page & Coming Soon Settings Modal
  const handleOpenSettingsModal = () => {
    setCfgComingSoonTitle(config.comingSoonTitle);
    setCfgComingSoonSubtitle(config.comingSoonSubtitle);
    setCfgPageBadge(config.pageBadge);
    setCfgPageTitle(config.pageTitle);
    setCfgPageSubtitle(config.pageSubtitle);
    setCfgDays(days.map((d) => ({ ...d })));
    setSettingsModalOpen(true);
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    try {
      const normalizedDays = cfgDays.map((d, idx) => ({
        ...d,
        day: idx + 1,
      }));
      await programService.saveConfig({
        comingSoonTitle: cfgComingSoonTitle.trim() || DEFAULT_PROGRAM_CONFIG.comingSoonTitle,
        comingSoonSubtitle: cfgComingSoonSubtitle.trim() || DEFAULT_PROGRAM_CONFIG.comingSoonSubtitle,
        pageBadge: cfgPageBadge.trim() || DEFAULT_PROGRAM_CONFIG.pageBadge,
        pageTitle: cfgPageTitle.trim() || DEFAULT_PROGRAM_CONFIG.pageTitle,
        pageSubtitle: cfgPageSubtitle.trim() || DEFAULT_PROGRAM_CONFIG.pageSubtitle,
        days: normalizedDays.length > 0 ? normalizedDays : DEFAULT_PROGRAM_CONFIG.days,
      });
      setSettingsModalOpen(false);
      flashNotice("Program page settings & days updated live.");
    } catch (err: any) {
      alert(err?.message || "Failed to save settings");
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleAddDayRow = () => {
    const nextNum = cfgDays.length + 1;
    setCfgDays([
      ...cfgDays,
      {
        day: nextNum,
        date: `2027-06-${14 + nextNum}`,
        displayDate: `June ${14 + nextNum}, 2027`,
        label: `Day ${nextNum}: Conference Sessions`,
        subtitle: "Technical Tracks & Panels",
      },
    ]);
  };

  const handleRemoveDayRow = (idx: number) => {
    if (cfgDays.length <= 1) return;
    setCfgDays(cfgDays.filter((_, i) => i !== idx));
  };

  const handleOpenCreateModal = () => {
    setEditingSessionId(null);
    setFormDay(activeDay === 0 ? days[0]?.day || 1 : activeDay);
    setFormStartTime("09:00");
    setFormEndTime("10:30");
    setFormTitleEn("");
    setFormDescEn("");
    setFormType("technical_session");
    setFormTrackId("energy");
    setFormHallId(halls[0]?.id || "hall-auditorium");
    setFormCustomHall("");
    setFormChairName("");
    setFormChairAffiliation("");
    setFormSpeakers([]);
    setNewSpkName("");
    setNewSpkAff("");
    setEditorOpen(true);
  };

  const handleOpenEditModal = (session: ProgramSessionContract) => {
    setEditingSessionId(session.id);
    setFormDay(session.day);
    setFormStartTime(session.startTime);
    setFormEndTime(session.endTime);
    setFormTitleEn(session.titleEn);
    setFormDescEn(session.descriptionEn || "");
    setFormType(session.type);
    setFormTrackId(session.trackId);

    const matchingHall = halls.find((h) => h.id === session.hallId);
    if (matchingHall) {
      setFormHallId(matchingHall.id);
      setFormCustomHall("");
    } else {
      setFormHallId("custom");
      setFormCustomHall(session.hallNameEn || session.hallId || "");
    }

    setFormChairName(session.chairName || "");
    setFormChairAffiliation(session.chairAffiliation || "");
    setFormSpeakers(session.speakers ? [...session.speakers] : []);
    setNewSpkName("");
    setNewSpkAff("");
    setEditorOpen(true);
  };

  const handleAddSpeakerToForm = () => {
    if (!newSpkName.trim()) return;
    setFormSpeakers([
      ...formSpeakers,
      {
        id: `spk-${Date.now().toString(36)}`,
        name: newSpkName.trim(),
        affiliation: newSpkAff.trim(),
        role: newSpkRole,
      },
    ]);
    setNewSpkName("");
    setNewSpkAff("");
  };

  const handleSaveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSession(true);

    const hall = halls.find((h) => h.id === formHallId);
    const resolvedHallId = formHallId === "custom" ? "custom-hall" : formHallId;
    const resolvedHallName =
      formHallId === "custom"
        ? formCustomHall.trim() || "Main Conference Hall"
        : hall?.nameEn || formHallId;

    const selectedDayCfg = days.find((d) => d.day === formDay);
    const resolvedDate = selectedDayCfg?.date || (formDay === 2 ? "2027-06-16" : "2027-06-15");

    try {
      const payload = {
        day: formDay,
        date: resolvedDate,
        startTime: formStartTime,
        endTime: formEndTime,
        titleEn: formTitleEn.trim(),
        titleAr: formTitleEn.trim(),
        descriptionEn: formDescEn.trim(),
        descriptionAr: formDescEn.trim(),
        type: formType,
        trackId: formTrackId,
        hallId: resolvedHallId,
        hallNameEn: resolvedHallName,
        hallNameAr: resolvedHallName,
        chairName: formChairName.trim(),
        chairAffiliation: formChairAffiliation.trim(),
        speakers: formSpeakers,
      };

      if (editingSessionId) {
        await programService.updateSession(editingSessionId, payload);
        flashNotice("Session updated successfully.");
      } else {
        await programService.createSession({
          ...payload,
          assignedPaperIds: [],
        });
        flashNotice("New session created and published.");
      }
      setEditorOpen(false);
    } catch (err: any) {
      alert(err?.message || "Failed to save session");
    } finally {
      setIsSavingSession(false);
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this session?")) return;
    await programService.deleteSession(id);
    flashNotice("Session deleted.");
  };

  const handleDeleteAllSessions = async () => {
    if (sessions.length === 0) return;
    if (
      !confirm(
        `Delete ALL ${sessions.length} sessions from the conference program? This cannot be undone.`
      )
    ) {
      return;
    }
    await programService.deleteAllSessions();
    flashNotice("All sessions have been cleared.");
  };

  const handleTogglePaperInSession = async (sessionId: string, paperId: string) => {
    if (!slottingSession) return;
    const isAssigned = (slottingSession.assignedPaperIds || []).includes(paperId);

    const updated = isAssigned
      ? await programService.removePaperFromSession(sessionId, paperId)
      : await programService.assignPaperToSession(sessionId, paperId);

    setSlottingSession(updated);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
              E4S 2027 Program CMS
            </span>
            <a
              href="https://e4s-2027-conference.netlify.app/schedule"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-amber-500 transition-colors"
            >
              <span>View Public /schedule</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            Program Schedule &amp; Session Builder
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Full live control over the public /schedule page — edit sessions, days, headers, or switch to &ldquo;Coming Soon&rdquo; mode in one click.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleOpenSettingsModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card hover:border-amber-500 text-xs font-semibold text-foreground transition-all shadow-sm"
          >
            <Settings className="w-3.5 h-3.5 text-amber-500" />
            <span>Page Header, Days &amp; Coming Soon Text</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ink-void font-bold text-xs shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Session Slot</span>
          </button>
        </div>
      </div>

      {/* ONE-CLICK COMING SOON MODE CONTROL BANNER */}
      <div
        className={`rounded-2xl border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm transition-all ${
          config.comingSoonMode
            ? "border-amber-500/50 bg-amber-500/10"
            : "border-emerald-500/35 bg-emerald-500/5"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              config.comingSoonMode
                ? "bg-amber-500/15 border-amber-500/40 text-amber-500"
                : "bg-emerald-500/15 border-emerald-500/40 text-emerald-500"
            }`}
          >
            {config.comingSoonMode ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-bold text-foreground">
                Public Schedule Page Visibility
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  config.comingSoonMode
                    ? "bg-amber-500 text-ink-void"
                    : "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
                }`}
              >
                {config.comingSoonMode ? "COMING SOON MODE ACTIVE" : "LIVE — SCHEDULE VISIBLE"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              {config.comingSoonMode
                ? 'All days, filters, and sessions are currently HIDDEN on the public /schedule page. Visitors only see the "Coming Soon" screen.'
                : 'Visitors on /schedule currently see all published days and sessions. Click the button to instantly hide everything and display "Coming Soon".'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isTogglingComingSoon}
          onClick={handleToggleComingSoon}
          className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm shrink-0 disabled:opacity-50 ${
            config.comingSoonMode
              ? "bg-emerald-500 hover:bg-emerald-400 text-ink-void"
              : "bg-amber-500 hover:bg-amber-400 text-ink-void"
          }`}
        >
          {config.comingSoonMode ? (
            <>
              <Eye className="w-4 h-4" />
              <span>{isTogglingComingSoon ? "Updating..." : "Publish Full Schedule Live"}</span>
            </>
          ) : (
            <>
              <EyeOff className="w-4 h-4" />
              <span>{isTogglingComingSoon ? "Updating..." : 'Hide Schedule & Show "Coming Soon"'}</span>
            </>
          )}
        </button>
      </div>

      {statusNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {/* Day Filter Tabs + Clear All */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center bg-card p-1 rounded-xl border border-border shadow-sm gap-1">
          <button
            type="button"
            onClick={() => setActiveDay(0)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeDay === 0
                ? "bg-amber-500 text-ink-void shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All Days ({sessions.length})
          </button>
          {days.map((d) => {
            const count = sessions.filter((s) => s.day === d.day).length;
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => setActiveDay(d.day)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeDay === d.day
                    ? "bg-amber-500 text-ink-void shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Day {d.day} ({d.displayDate || d.date}) • {count}
              </button>
            );
          })}
        </div>

        {sessions.length > 0 && (
          <button
            type="button"
            onClick={handleDeleteAllSessions}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/15 text-rose-500 text-xs font-semibold transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All Sessions</span>
          </button>
        )}
      </div>

      {/* Sessions Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                <th className="py-3.5 px-4 text-start">Day &amp; Time</th>
                <th className="py-3.5 px-4 text-start">Hall / Location</th>
                <th className="py-3.5 px-4 text-start">Session Title &amp; Track</th>
                <th className="py-3.5 px-4 text-start">Type, Chair &amp; Speakers</th>
                <th className="py-3.5 px-4 text-start">Papers</th>
                <th className="py-3.5 px-4 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading program sessions...
                  </td>
                </tr>
              ) : visibleSessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    No sessions scheduled yet. Click &ldquo;Add Session Slot&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                visibleSessions.map((session) => (
                  <tr key={session.id} className="hover:bg-muted/40 transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-block px-1.5 py-0.5 rounded bg-muted text-muted-foreground text-[10px] font-bold uppercase mb-1">
                        Day {session.day}
                      </span>
                      <div className="font-mono font-bold text-amber-500">
                        {session.startTime} – {session.endTime}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-foreground font-medium whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{session.hallNameEn || session.hallId}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 max-w-sm">
                      <span className="font-bold text-foreground block truncate">
                        {session.titleEn}
                      </span>
                      {session.descriptionEn && (
                        <span className="text-[11px] text-muted-foreground block truncate mt-0.5">
                          {session.descriptionEn}
                        </span>
                      )}
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block mt-0.5">
                        Track: {session.trackId.toUpperCase()}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1 ${
                          session.type === "ceremony" ||
                          session.type === "keynote" ||
                          session.type === "plenary"
                            ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                            : session.type === "startup_pitch" ||
                              session.type === "student_competition"
                            ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                            : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                        }`}
                      >
                        {session.type.replace(/_/g, " ")}
                      </span>
                      {session.chairName && (
                        <span className="text-muted-foreground text-[11px] block truncate">
                          Chair: {session.chairName}
                        </span>
                      )}
                      {session.speakers && session.speakers.length > 0 && (
                        <span className="text-emerald-500 text-[11px] block">
                          {session.speakers.length} Speaker
                          {session.speakers.length > 1 ? "s" : ""}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => setSlottingSession(session)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border hover:border-amber-500 text-foreground font-mono text-xs transition-colors shadow-sm"
                      >
                        <FileText className="w-3 h-3 text-amber-500" />
                        <span>{session.assignedPaperIds?.length || 0} Papers</span>
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-end">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(session)}
                          className="p-1.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shadow-sm"
                          title="Edit Session"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(session.id)}
                          className="p-1.5 rounded-lg border border-border bg-card hover:border-red-500/40 text-muted-foreground hover:text-red-400 transition-colors shadow-sm"
                          title="Delete Session"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Page Header, Days & Coming Soon Settings Modal */}
      {settingsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
                  Schedule Page Settings
                </span>
                <h3 className="text-xl font-bold font-display text-foreground mt-1">
                  Customize Page Header, Days &amp; Coming Soon Screen
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="space-y-5 text-xs">
              {/* Coming Soon Text */}
              <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-3">
                <h4 className="font-bold text-foreground flex items-center gap-1.5">
                  <EyeOff className="w-4 h-4 text-amber-500" />
                  <span>&ldquo;Coming Soon&rdquo; Screen Content</span>
                </h4>
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Coming Soon Heading
                  </label>
                  <input
                    type="text"
                    value={cfgComingSoonTitle}
                    onChange={(e) => setCfgComingSoonTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Coming Soon Message
                  </label>
                  <textarea
                    rows={3}
                    value={cfgComingSoonSubtitle}
                    onChange={(e) => setCfgComingSoonSubtitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              {/* Public Page Header */}
              <div className="space-y-3">
                <h4 className="font-bold text-foreground">Public Schedule Page Header</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-foreground block mb-1">Badge Label</label>
                    <input
                      type="text"
                      value={cfgPageBadge}
                      onChange={(e) => setCfgPageBadge(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-foreground block mb-1">Main Page Title</label>
                    <input
                      type="text"
                      value={cfgPageTitle}
                      onChange={(e) => setCfgPageTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">Page Subtitle</label>
                  <textarea
                    rows={2}
                    value={cfgPageSubtitle}
                    onChange={(e) => setCfgPageSubtitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Conference Days Configuration */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-foreground">Conference Days</h4>
                  <button
                    type="button"
                    onClick={handleAddDayRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-500 font-bold hover:bg-amber-500/20"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Day</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {cfgDays.map((d, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-500 uppercase text-[11px]">
                          Day {idx + 1}
                        </span>
                        {cfgDays.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDayRow(idx)}
                            className="text-rose-500 hover:underline text-[11px] font-semibold"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="date"
                          value={d.date}
                          onChange={(e) => {
                            const next = [...cfgDays];
                            next[idx] = { ...next[idx], date: e.target.value };
                            setCfgDays(next);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-background border border-border text-foreground"
                        />
                        <input
                          type="text"
                          value={d.displayDate}
                          onChange={(e) => {
                            const next = [...cfgDays];
                            next[idx] = { ...next[idx], displayDate: e.target.value };
                            setCfgDays(next);
                          }}
                          placeholder="Display Date (e.g. June 15, 2027)"
                          className="px-3 py-1.5 rounded-lg bg-background border border-border text-foreground"
                        />
                      </div>
                      <input
                        type="text"
                        value={d.label}
                        onChange={(e) => {
                          const next = [...cfgDays];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setCfgDays(next);
                        }}
                        placeholder="Day Title (e.g. Day 1: Tuesday, June 15, 2027)"
                        className="w-full px-3 py-1.5 rounded-lg bg-background border border-border text-foreground"
                      />
                      <input
                        type="text"
                        value={d.subtitle}
                        onChange={(e) => {
                          const next = [...cfgDays];
                          next[idx] = { ...next[idx], subtitle: e.target.value };
                          setCfgDays(next);
                        }}
                        placeholder="Day Subtitle / Highlights"
                        className="w-full px-3 py-1.5 rounded-lg bg-background border border-border text-foreground"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setSettingsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingConfig}
                  className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ink-void font-bold shadow-sm disabled:opacity-50"
                >
                  {isSavingConfig ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Session Editor Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
                  Session Slot Configuration
                </span>
                <h3 className="text-xl font-bold font-display text-foreground mt-1">
                  {editingSessionId ? "Edit Conference Session" : "Create New Session Slot"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSession} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Conference Day</label>
                  <select
                    value={formDay}
                    onChange={(e) => setFormDay(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  >
                    {days.map((d) => (
                      <option key={d.day} value={d.day}>
                        Day {d.day} ({d.displayDate || d.date})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">Start Time</label>
                  <input
                    type="time"
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground font-mono focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">End Time</label>
                  <input
                    type="time"
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground font-mono focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Hall / Location</label>
                  <select
                    value={formHallId}
                    onChange={(e) => setFormHallId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  >
                    {halls.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.nameEn} ({h.code})
                      </option>
                    ))}
                    <option value="custom">Custom Hall / Room Name...</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-foreground block mb-1">Session Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as SessionType)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  >
                    <option value="ceremony">Ceremony</option>
                    <option value="keynote">Keynote Address</option>
                    <option value="plenary">Plenary Session</option>
                    <option value="technical_session">Technical Oral Session</option>
                    <option value="panel">Panel Discussion</option>
                    <option value="poster_session">Poster Pavilion</option>
                    <option value="startup_pitch">Startup Innovation Challenge</option>
                    <option value="student_competition">Student Innovation Challenge</option>
                    <option value="networking">Networking / Coffee Break / Lunch</option>
                  </select>
                </div>
              </div>

              {formHallId === "custom" && (
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Custom Hall / Room Name
                  </label>
                  <input
                    type="text"
                    value={formCustomHall}
                    onChange={(e) => setFormCustomHall(e.target.value)}
                    placeholder="e.g., McNair Auditorium Room 210"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              )}

              <div>
                <label className="font-semibold text-foreground block mb-1">Track Association</label>
                <select
                  value={formTrackId}
                  onChange={(e) => setFormTrackId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                >
                  <option value="energy">Energy Track</option>
                  <option value="engineering">Engineering Track</option>
                  <option value="environment">Environment Track</option>
                  <option value="sustainability">Sustainability Track</option>
                  <option value="multidisciplinary">Multidisciplinary &amp; Plenary</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Session Title *</label>
                <input
                  type="text"
                  value={formTitleEn}
                  onChange={(e) => setFormTitleEn(e.target.value)}
                  placeholder="e.g., Opening Ceremony & Global Sustainability Plenary"
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">
                  Session Description
                </label>
                <textarea
                  rows={3}
                  value={formDescEn}
                  onChange={(e) => setFormDescEn(e.target.value)}
                  placeholder="Describe the session topics, highlights, or agenda..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Session Chair Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={formChairName}
                    onChange={(e) => setFormChairName(e.target.value)}
                    placeholder="e.g., Prof. Dr. Jane Smith"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">
                    Chair Affiliation (Optional)
                  </label>
                  <input
                    type="text"
                    value={formChairAffiliation}
                    onChange={(e) => setFormChairAffiliation(e.target.value)}
                    placeholder="e.g., North Carolina A&T State University"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Speakers Sub-Editor */}
              <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-3">
                <label className="font-bold text-foreground flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 text-amber-500" />
                  <span>Session Speakers (Optional)</span>
                </label>

                {formSpeakers.length > 0 && (
                  <div className="space-y-1.5">
                    {formSpeakers.map((spk, idx) => (
                      <div
                        key={spk.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-card border border-border"
                      >
                        <div className="truncate">
                          <span className="font-bold text-foreground">{spk.name}</span>
                          {spk.affiliation && (
                            <span className="text-muted-foreground"> — {spk.affiliation}</span>
                          )}
                          <span className="ms-2 px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[10px] uppercase font-bold">
                            {spk.role}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setFormSpeakers(formSpeakers.filter((_, i) => i !== idx))
                          }
                          className="text-rose-500 hover:text-rose-400"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newSpkName}
                    onChange={(e) => setNewSpkName(e.target.value)}
                    placeholder="Speaker name"
                    className="px-2.5 py-1.5 rounded-lg bg-background border border-border text-foreground"
                  />
                  <input
                    type="text"
                    value={newSpkAff}
                    onChange={(e) => setNewSpkAff(e.target.value)}
                    placeholder="Affiliation"
                    className="px-2.5 py-1.5 rounded-lg bg-background border border-border text-foreground"
                  />
                  <div className="flex gap-1.5">
                    <select
                      value={newSpkRole}
                      onChange={(e) => setNewSpkRole(e.target.value as any)}
                      className="flex-1 px-2 py-1.5 rounded-lg bg-background border border-border text-foreground"
                    >
                      <option value="keynote">Keynote</option>
                      <option value="speaker">Speaker</option>
                      <option value="panelist">Panelist</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleAddSpeakerToForm}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-ink-void font-bold"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingSession}
                  className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ink-void text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  {isSavingSession ? "Saving..." : "Save Session"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Paper Slotting Drawer / Modal */}
      {slottingSession && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
                  Paper Slotting Allocation
                </span>
                <h3 className="text-xl font-bold font-display text-foreground mt-1">
                  Assign Papers to: {slottingSession.titleEn}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Track: {slottingSession.trackId.toUpperCase()} • {slottingSession.startTime} –{" "}
                  {slottingSession.endTime}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSlottingSession(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {acceptedPapers.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground text-xs">
                  No accepted papers available for scheduling.
                </div>
              ) : (
                acceptedPapers.map((paper) => {
                  const isAssigned = (slottingSession.assignedPaperIds || []).includes(
                    paper.id
                  );

                  return (
                    <div
                      key={paper.id}
                      onClick={() =>
                        handleTogglePaperInSession(slottingSession.id, paper.id)
                      }
                      className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        isAssigned
                          ? "bg-amber-500/10 border-amber-500 text-foreground ring-1 ring-amber-500/30"
                          : "bg-card border-border hover:bg-muted/40 text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center text-xs ${
                            isAssigned
                              ? "bg-amber-500 border-amber-500 text-ink-void"
                              : "border-border"
                          }`}
                        >
                          {isAssigned && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-amber-500 text-xs">
                              {paper.paperCode}
                            </span>
                            <span className="text-xs font-bold text-foreground max-w-sm truncate">
                              {paper.title}
                            </span>
                          </div>
                          <span className="text-[11px] text-muted-foreground block mt-0.5">
                            Author: {paper.primaryAuthorName} (
                            {paper.primaryAuthorAffiliation})
                          </span>
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          isAssigned
                            ? "bg-amber-500/20 text-amber-500"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {isAssigned ? "Slotted" : "Available"}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground font-semibold">
                {(slottingSession.assignedPaperIds || []).length} Papers Scheduled
              </span>
              <button
                type="button"
                onClick={() => setSlottingSession(null)}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ink-void text-xs font-bold shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
