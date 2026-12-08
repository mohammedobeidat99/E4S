"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { programService } from "@/services/programService";
import {
  ProgramSessionContract,
  ProgramPageConfig,
  DEFAULT_PROGRAM_CONFIG,
} from "@/contracts/program";
import {
  Calendar,
  Clock,
  MapPin,
  Mic,
  Download,
  Check,
  Search,
  FileText,
  User,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export default function SchedulePage() {
  const [config, setConfig] = useState<ProgramPageConfig>(DEFAULT_PROGRAM_CONFIG);
  const [sessions, setSessions] = useState<ProgramSessionContract[]>([]);
  const [activeDay, setActiveDay] = useState<number>(1);
  const [selectedTrack, setSelectedTrack] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [downloadedSessionId, setDownloadedSessionId] = useState<string | null>(null);

  useEffect(() => {
    const unsubConfig = programService.subscribeConfig((cfg) => {
      setConfig(cfg);
      setIsLoadingConfig(false);
      if (cfg.days && cfg.days.length > 0) {
        setActiveDay((prev) =>
          cfg.days.some((d) => d.day === prev) ? prev : cfg.days[0].day
        );
      }
    });

    const unsubSessions = programService.subscribeSessions((list) => {
      setSessions(list);
      setIsLoadingSessions(false);
    });

    return () => {
      unsubConfig();
      unsubSessions();
    };
  }, []);

  const isLoading = isLoadingConfig || isLoadingSessions;
  const days = config.days && config.days.length > 0 ? config.days : DEFAULT_PROGRAM_CONFIG.days;

  // Coming Soon Mode — executive editorial announcement screen
  if (!isLoadingConfig && config.comingSoonMode) {
    return (
      <div className="relative py-16 sm:py-24 bg-background min-h-[78vh] flex items-center text-foreground transition-colors duration-200 overflow-hidden">
        {/* Subtle ambient accent backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-24 start-1/2 -translate-x-1/2 w-[42rem] h-[22rem] rounded-full bg-brand-lime/10 blur-3xl opacity-60" />
          <div className="absolute -bottom-32 end-1/4 w-[32rem] h-[18rem] rounded-full bg-brand-emerald/10 blur-3xl opacity-50" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="rounded-3xl border border-border bg-card/90 backdrop-blur-md shadow-2xl overflow-hidden">
            {/* Top accent bar */}
            <div className="h-1.5 w-full bg-brand-gradient" />

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Column: Main Announcement & CTAs */}
              <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/10 border border-brand-emerald/25 text-brand-emerald text-[11px] font-bold uppercase tracking-widest mb-6">
                    <span className="w-2 h-2 rounded-full bg-brand-emerald animate-pulse" />
                    <span>Coming Soon • E4S 2027</span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight leading-[1.08] text-balance">
                    {config.comingSoonTitle || "Conference Program Coming Soon"}
                  </h1>

                  <p className="mt-5 text-sm sm:text-base text-muted-foreground leading-relaxed text-pretty">
                    {config.comingSoonSubtitle ||
                      "The official E4S International Conference 2027 technical program, keynote schedule, and session timetable are currently being finalized by our Scientific Committee. Please check back soon for the complete schedule."}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-border/80 space-y-5">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-muted/60 border border-border font-semibold text-foreground">
                      <Calendar className="w-4 h-4 text-brand-lime shrink-0" />
                      <span>June 15 – 16, 2027</span>
                    </span>
                    <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-muted/60 border border-border font-semibold text-foreground">
                      <MapPin className="w-4 h-4 text-brand-emerald shrink-0" />
                      <span>North Carolina A&amp;T State University, USA</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/register"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-gradient hover:bg-brand-gradient-hover text-ink-void font-bold text-xs shadow-glow-sm transition-all"
                    >
                      <span>Register for E4S 2027</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/call-for-papers"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-border bg-background hover:border-brand-lime text-foreground font-semibold text-xs transition-all"
                    >
                      <span>Call for Papers</span>
                    </Link>
                    <Link
                      href="/speakers"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-border bg-background hover:border-brand-lime text-foreground font-semibold text-xs transition-all"
                    >
                      <span>Keynote Speakers</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right Column: Program Structure Preview */}
              <div className="lg:col-span-5 bg-muted/35 border-t lg:border-t-0 lg:border-s border-border p-8 sm:p-10 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                      Program Overview
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-brand-emerald">
                      <Clock className="w-3.5 h-3.5" />
                      <span>2 Full Days</span>
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    {days.map((d) => (
                      <div
                        key={d.day}
                        className="rounded-2xl border border-border bg-card p-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] font-mono font-bold uppercase text-brand-lime">
                            Day {d.day} • {d.displayDate || d.date}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-muted text-[10px] font-semibold text-muted-foreground">
                            In Preparation
                          </span>
                        </div>
                        <p className="text-xs font-bold text-foreground">
                          {d.label}
                        </p>
                        {d.subtitle && (
                          <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                            {d.subtitle}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-border/80 bg-card/70 p-4 text-xs">
                  <div className="flex items-center gap-2 font-bold text-foreground mb-1">
                    <Mic className="w-4 h-4 text-brand-lime shrink-0" />
                    <span>What to Expect</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Plenary keynotes, 4 peer-reviewed technical tracks, Startup &amp; Student Innovation Challenges, and industry exhibition showcases.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filteredSessions = sessions.filter((session) => {
    if (session.day !== activeDay) return false;
    if (
      selectedTrack !== "all" &&
      session.trackId !== selectedTrack &&
      session.trackId !== "multidisciplinary"
    ) {
      return false;
    }
    if (selectedType !== "all" && session.type !== selectedType) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (session.titleEn || "").toLowerCase().includes(q);
      const matchDesc = (session.descriptionEn || "").toLowerCase().includes(q);
      const matchChair = (session.chairName || "").toLowerCase().includes(q);
      const matchHall = (session.hallNameEn || "").toLowerCase().includes(q);
      const matchSpeaker = (session.speakers || []).some((s) =>
        s.name.toLowerCase().includes(q)
      );
      if (!matchTitle && !matchDesc && !matchChair && !matchHall && !matchSpeaker) {
        return false;
      }
    }
    return true;
  });

  const handleDownloadIcs = async (session: ProgramSessionContract) => {
    const icsContent = await programService.generateIcsForSession(session.id);
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `E4S_2027_${session.id}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadedSessionId(session.id);
    setTimeout(() => setDownloadedSessionId(null), 2500);
  };

  const handleDownloadFullCalendar = () => {
    if (sessions.length === 0) return;
    const allIcsEvents = sessions.map((s) => {
      const formatDateToIcs = (dateStr: string, timeStr: string) => {
        const cleanDate = (dateStr || "2027-06-15").replace(/-/g, "");
        const cleanTime = (timeStr || "09:00").replace(/:/g, "") + "00";
        return `${cleanDate}T${cleanTime}Z`;
      };
      const now = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      return [
        "BEGIN:VEVENT",
        `UID:e4s-2027-${s.id}@e4s-conference.org`,
        `DTSTAMP:${now}`,
        `DTSTART:${formatDateToIcs(s.date, s.startTime)}`,
        `DTEND:${formatDateToIcs(s.date, s.endTime)}`,
        `SUMMARY:${s.titleEn}`,
        `DESCRIPTION:${(s.descriptionEn || "").replace(/\n/g, "\\n")}`,
        `LOCATION:${s.hallNameEn || s.hallId}, North Carolina A&T State University, Greensboro, NC`,
        "STATUS:CONFIRMED",
        "END:VEVENT",
      ].join("\r\n");
    });

    const fullCalendar = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//E4S Conference 2027 Full Program//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      ...allIcsEvents,
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([fullCalendar], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `E4S_2027_Full_Program.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="py-12 sm:py-16 bg-background min-h-screen text-foreground transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-8 border-b border-border gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
              <Calendar className="w-3.5 h-3.5" />
              <span>{config.pageBadge || "OFFICIAL CONFERENCE SCHEDULE"}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-foreground tracking-tight font-display">
              {config.pageTitle || "Conference Program & Sessions"}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground max-w-2xl leading-relaxed">
              {config.pageSubtitle ||
                "Two full days of visionary keynotes, peer-reviewed technical tracks, and innovation challenges at North Carolina A&T State University, Greensboro, NC, USA."}
            </p>
          </div>

          {sessions.length > 0 && (
            <button
              onClick={handleDownloadFullCalendar}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-border bg-card hover:border-brand-lime text-xs font-bold text-foreground transition-all shadow-sm hover:shadow shrink-0"
            >
              <Download className="w-4 h-4 text-brand-lime" />
              <span>Add Full Schedule to Calendar (.ics)</span>
            </button>
          )}
        </div>

        {/* Dynamic Day Navigation Tabs */}
        <div
          className={`flex md:grid gap-3 sm:gap-4 mb-8 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory scrollbar-none ${
            days.length === 1
              ? "md:grid-cols-1"
              : days.length === 3
              ? "md:grid-cols-3"
              : "md:grid-cols-2"
          }`}
        >
          {days.map((d) => {
            const isActive = activeDay === d.day;
            const dayCount = sessions.filter((s) => s.day === d.day).length;
            return (
              <button
                key={d.day}
                onClick={() => setActiveDay(d.day)}
                className={`text-start p-4 sm:p-5 rounded-2xl border transition-all min-w-[270px] sm:min-w-[320px] md:min-w-0 flex-1 snap-start ${
                  isActive
                    ? "bg-card border-brand-lime shadow-lg ring-1 ring-brand-lime/40"
                    : "bg-card/60 border-border hover:border-border/80 opacity-80 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`text-xs font-mono font-bold uppercase tracking-wider ${
                      isActive ? "text-brand-lime" : "text-muted-foreground"
                    }`}
                  >
                    {d.displayDate || d.date}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground font-mono">
                      {dayCount} session{dayCount === 1 ? "" : "s"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        isActive
                          ? "bg-brand-lime/15 text-brand-lime border border-brand-lime/30"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      Day {d.day}
                    </span>
                  </div>
                </div>
                <h3 className="text-base font-bold text-foreground">{d.label}</h3>
                {d.subtitle && (
                  <p className="text-xs text-muted-foreground mt-1">{d.subtitle}</p>
                )}
              </button>
            );
          })}
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 rounded-2xl border border-border bg-card mb-8 flex flex-col lg:flex-row gap-4 items-center justify-between shadow-sm">
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search session, speaker, hall, or title..."
              className="w-full ps-9 pe-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs focus:border-brand-lime focus:outline-none placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Track Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-muted-foreground">Track:</span>
              <select
                value={selectedTrack}
                onChange={(e) => setSelectedTrack(e.target.value)}
                className="px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:border-brand-lime focus:outline-none"
              >
                <option value="all">All Tracks</option>
                <option value="energy">Energy Track</option>
                <option value="engineering">Engineering Track</option>
                <option value="environment">Environment Track</option>
                <option value="sustainability">Sustainability Track</option>
                <option value="multidisciplinary">Multidisciplinary &amp; Plenary</option>
              </select>
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-muted-foreground">Type:</span>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:border-brand-lime focus:outline-none"
              >
                <option value="all">All Session Types</option>
                <option value="ceremony">Ceremony</option>
                <option value="keynote">Keynote Address</option>
                <option value="plenary">Plenary Session</option>
                <option value="technical_session">Technical Oral Sessions</option>
                <option value="panel">Panel Discussion</option>
                <option value="poster_session">Poster Session</option>
                <option value="startup_pitch">Startup Innovation Challenge</option>
                <option value="student_competition">Student Innovation Challenge</option>
                <option value="networking">Networking &amp; Breaks</option>
              </select>
            </div>
          </div>
        </div>

        {/* Sessions List */}
        {isLoading ? (
          <div className="text-center py-16 text-muted-foreground text-sm">
            Loading conference schedule...
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl border border-dashed border-border p-8">
            <Calendar className="w-8 h-8 text-brand-lime/70 mx-auto mb-3" />
            <h3 className="text-base font-bold text-foreground mb-1">
              {sessions.length === 0
                ? "Conference sessions will be published soon"
                : "No sessions match your filter"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {sessions.length === 0
                ? "The E4S 2027 Secretariat is preparing the session timetable for this day."
                : "Try adjusting your track filter, session type, or clearing your search term."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSessions.map((session) => {
              const isDownloaded = downloadedSessionId === session.id;

              return (
                <div
                  key={session.id}
                  className="bg-card border border-border hover:border-brand-lime/40 rounded-2xl p-6 sm:p-7 transition-all shadow-sm group"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border/80">
                    {/* Time & Location */}
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted border border-border text-brand-lime font-mono text-xs font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          {session.startTime} – {session.endTime}
                        </span>
                      </div>

                      {(session.hallNameEn || session.hallId) && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted border border-border text-foreground text-xs font-medium">
                          <MapPin className="w-3.5 h-3.5 text-brand-lime" />
                          <span>{session.hallNameEn || session.hallId}</span>
                        </div>
                      )}

                      <span
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${
                          session.type === "ceremony" ||
                          session.type === "keynote" ||
                          session.type === "plenary"
                            ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20"
                            : session.type === "startup_pitch" ||
                              session.type === "student_competition"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                            : session.type === "networking"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                            : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20"
                        }`}
                      >
                        {session.type.replace(/_/g, " ")}
                      </span>

                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                        Track: {session.trackId.toUpperCase()}
                      </span>
                    </div>

                    {/* Add to Calendar Button */}
                    <button
                      onClick={() => handleDownloadIcs(session)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-border hover:border-brand-lime bg-background text-xs font-semibold text-muted-foreground hover:text-brand-lime transition-all self-start lg:self-center"
                    >
                      {isDownloaded ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-emerald-500">Added to .ics</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5 text-brand-lime" />
                          <span>Add to Calendar</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Title & Description */}
                  <div className="pt-4">
                    <h2 className="text-lg sm:text-xl font-bold text-foreground group-hover:text-brand-lime transition-colors">
                      {session.titleEn}
                    </h2>
                    {session.descriptionEn && (
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed max-w-4xl whitespace-pre-line">
                        {session.descriptionEn}
                      </p>
                    )}
                  </div>

                  {/* Session Chair & Speakers */}
                  {(session.chairName ||
                    (session.speakers && session.speakers.length > 0)) && (
                    <div className="mt-4 pt-4 border-t border-border/60 flex flex-wrap items-center gap-4 text-xs">
                      {session.chairName && (
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <User className="w-3.5 h-3.5 text-muted-foreground" />
                          <span>Session Chair:</span>
                          <span className="font-semibold text-foreground">
                            {session.chairName}
                          </span>
                          {session.chairAffiliation && (
                            <span className="text-muted-foreground">
                              ({session.chairAffiliation})
                            </span>
                          )}
                        </div>
                      )}

                      {session.speakers?.map((spk) => (
                        <div
                          key={spk.id}
                          className="flex items-center gap-1.5 text-muted-foreground"
                        >
                          <Mic className="w-3.5 h-3.5 text-brand-lime" />
                          <span className="font-semibold text-foreground">
                            {spk.name}
                          </span>
                          {spk.affiliation && (
                            <span className="text-muted-foreground">
                              ({spk.affiliation})
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Assigned Research Papers (if any) */}
                  {session.assignedPaperIds &&
                    session.assignedPaperIds.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-border/40">
                        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                          Scheduled Research Presentations (
                          {session.assignedPaperIds.length} Papers)
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {session.assignedPaperIds.map((pid) => (
                            <span
                              key={pid}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-muted border border-border text-brand-lime"
                            >
                              <FileText className="w-3 h-3 text-muted-foreground" />
                              {pid.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
