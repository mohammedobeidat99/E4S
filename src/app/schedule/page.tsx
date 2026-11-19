"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { programService } from "@/services/programService";
import { ProgramSessionContract, ConferenceHall } from "@/contracts/program";
import { CONFERENCE_TRACKS } from "@/config/site";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Filter, 
  Mic, 
  Award, 
  Download, 
  Check, 
  Search, 
  FileText,
  User,
  Sparkles,
  Layers
} from "lucide-react";

export default function SchedulePage() {
  const { isRtl, t } = useI18n();
  const [activeDay, setActiveDay] = useState<1 | 2>(1);
  const [selectedTrack, setSelectedTrack] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sessions, setSessions] = useState<ProgramSessionContract[]>([]);
  const [halls, setHalls] = useState<ConferenceHall[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadedSessionId, setDownloadedSessionId] = useState<string | null>(null);

  useEffect(() => {
    async function loadSchedule() {
      try {
        const [sessList, hallList] = await Promise.all([
          programService.listSessions(),
          programService.getHalls(),
        ]);
        setSessions(sessList);
        setHalls(hallList);
      } finally {
        setIsLoading(false);
      }
    }
    loadSchedule();
  }, []);

  const days = [
    { 
      day: 1 as const, 
      date: "June 15, 2027", 
      labelEn: "Day 1: Tuesday, June 15, 2027", 
      labelAr: "اليوم الأول: الثلاثاء، 15 يونيو 2027",
      subEn: "Opening Plenary, Energy & Engineering Tracks, Startup Pitches",
      subAr: "حفل الافتتاح، مسارات الطاقة والهندسة، عروض الشركات الناشئة"
    },
    { 
      day: 2 as const, 
      date: "June 16, 2027", 
      labelEn: "Day 2: Wednesday, June 16, 2027", 
      labelAr: "اليوم الثاني: الأربعاء، 16 يونيو 2027",
      subEn: "Environment & Sustainability Tracks, Student Posters, Awards",
      subAr: "مسارات البيئة والاستدامة، ملصقات الطلاب، حفل التكريم"
    },
  ];

  const filteredSessions = sessions.filter((session) => {
    if (session.day !== activeDay) return false;
    if (selectedTrack !== "all" && session.trackId !== selectedTrack && session.trackId !== "multidisciplinary") {
      return false;
    }
    if (selectedType !== "all" && session.type !== selectedType) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (session.titleEn + " " + session.titleAr).toLowerCase().includes(q);
      const matchDesc = (session.descriptionEn || "").toLowerCase().includes(q);
      const matchChair = (session.chairName || "").toLowerCase().includes(q);
      const matchSpeaker = (session.speakers || []).some((s) => s.name.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchChair && !matchSpeaker) return false;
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
    const allIcsEvents = sessions.map((s) => {
      const formatDateToIcs = (dateStr: string, timeStr: string) => {
        const cleanDate = dateStr.replace(/-/g, "");
        const cleanTime = timeStr.replace(/:/g, "") + "00";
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
              <span>{isRtl ? "البرنامج العلمي الرسمي" : "OFFICIAL CONFERENCE SCHEDULE"}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-foreground tracking-tight font-display">
              {isRtl ? "جدول أعمال وجلسات مؤتمر E4S 2027" : "Conference Program & Sessions"}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground max-w-2xl leading-relaxed">
              {isRtl
                ? "يومان من الكلمات الرئيسية، والجلسات العلمية المحكّمة، ومسابقات الابتكار للشركات الناشئة والطلاب في جامعة ولاية كارولاينا الشمالية الزراعية والتقنية (North Carolina A&T State University)."
                : "Two full days of visionary keynotes, peer-reviewed technical tracks, and innovation challenges at North Carolina A&T State University, Greensboro, NC, USA."}
            </p>
          </div>

          <button
            onClick={handleDownloadFullCalendar}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-border bg-card hover:border-brand-lime text-xs font-bold text-foreground transition-all shadow-sm hover:shadow shrink-0"
          >
            <Download className="w-4 h-4 text-brand-lime" />
            <span>{isRtl ? "تحميل التقويم الكامل (.ics)" : "Add Full Schedule to Calendar (.ics)"}</span>
          </button>
        </div>

        {/* Day Navigation Tabs */}
        <div className="flex md:grid md:grid-cols-2 gap-3 sm:gap-4 mb-8 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory scrollbar-none">
          {days.map((d) => {
            const isActive = activeDay === d.day;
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
                  <span className={`text-xs font-mono font-bold uppercase tracking-wider ${isActive ? "text-brand-lime" : "text-muted-foreground"}`}>
                    {d.date}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    isActive ? "bg-brand-lime/15 text-brand-lime border border-brand-lime/30" : "bg-muted text-muted-foreground"
                  }`}>
                    Day {d.day}
                  </span>
                </div>
                <h3 className="text-base font-bold text-foreground">
                  {isRtl ? d.labelAr : d.labelEn}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {isRtl ? d.subAr : d.subEn}
                </p>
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
              placeholder={isRtl ? "بحث بالجلسة، المتحدث، أو العنوان..." : "Search session, speaker, or title..."}
              className="w-full ps-9 pe-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs focus:border-brand-lime focus:outline-none placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Track Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-muted-foreground">{isRtl ? "المسار:" : "Track:"}</span>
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
                <option value="multidisciplinary">Multidisciplinary & Plenary</option>
              </select>
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-muted-foreground">{isRtl ? "النوع:" : "Type:"}</span>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:border-brand-lime focus:outline-none"
              >
                <option value="all">All Session Types</option>
                <option value="ceremony">Ceremony & Keynotes</option>
                <option value="technical_session">Technical Oral Sessions</option>
                <option value="startup_pitch">Startup Innovation Challenge</option>
                <option value="student_competition">Student Innovation Challenge</option>
              </select>
            </div>
          </div>
        </div>

        {/* Sessions List */}
        {isLoading ? (
          <div className="text-center py-16 text-muted-foreground text-sm">
            {t("ui.loading")}
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl border border-border p-8">
            <Calendar className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-base font-bold text-foreground mb-1">
              {isRtl ? "لا توجد جلسات مطابقة لمعايير البحث" : "No sessions match your filter"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {isRtl ? "جرّب تغيير فلتر المسار أو مسح نص البحث." : "Try adjusting your track filter or clearing your search term."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSessions.map((session) => {
              const isDownloaded = downloadedSessionId === session.id;

              return (
                <div
                  key={session.id}
                  className="bg-card border border-border hover:border-border/80 rounded-2xl p-6 sm:p-7 transition-all shadow-sm group"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border/80">
                    {/* Time & Location */}
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted border border-border text-brand-lime font-mono text-xs font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{session.startTime} – {session.endTime}</span>
                      </div>

                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted border border-border text-foreground text-xs font-medium">
                        <MapPin className="w-3.5 h-3.5 text-brand-lime" />
                        <span>{isRtl ? session.hallNameAr : session.hallNameEn}</span>
                      </div>

                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${
                        session.type === "ceremony"
                          ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20"
                          : session.type === "startup_pitch" || session.type === "student_competition"
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                          : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20"
                      }`}>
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
                          <span className="text-emerald-500">{isRtl ? "تمت الإضافة" : "Added to .ics"}</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5 text-brand-lime" />
                          <span>{isRtl ? "إضافة للتقويم (.ics)" : "Add to Calendar"}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Title & Description */}
                  <div className="pt-4">
                    <h2 className="text-lg sm:text-xl font-bold text-foreground group-hover:text-brand-lime transition-colors">
                      {isRtl ? session.titleAr : session.titleEn}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed max-w-4xl">
                      {isRtl ? session.descriptionAr : session.descriptionEn}
                    </p>
                  </div>

                  {/* Session Chair & Keynote Speakers */}
                  {(session.chairName || (session.speakers && session.speakers.length > 0)) && (
                    <div className="mt-4 pt-4 border-t border-border/60 flex flex-wrap items-center gap-4 text-xs">
                      {session.chairName && (
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <User className="w-3.5 h-3.5 text-muted-foreground" />
                          <span>Session Chair:</span>
                          <span className="font-semibold text-foreground">{session.chairName}</span>
                          {session.chairAffiliation && (
                            <span className="text-muted-foreground">({session.chairAffiliation})</span>
                          )}
                        </div>
                      )}

                      {session.speakers?.map((spk) => (
                        <div key={spk.id} className="flex items-center gap-1.5 text-muted-foreground">
                          <Mic className="w-3.5 h-3.5 text-brand-lime" />
                          <span className="font-semibold text-foreground">{spk.name}</span>
                          <span className="text-muted-foreground">({spk.affiliation})</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Assigned Research Papers (if any) */}
                  {session.assignedPaperIds && session.assignedPaperIds.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border/40">
                      <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                        Scheduled Research Presentations ({session.assignedPaperIds.length} Papers)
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
