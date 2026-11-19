"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { challengesService } from "@/services/challengesService";
import { 
  StartupChallengeSubmission, 
  StudentChallengeSubmission, 
  calculateStartupScore, 
  calculateStudentScore 
} from "@/contracts/program";
import {
  Award,
  Sparkles,
  Rocket,
  GraduationCap,
  Download,
  CheckCircle2,
  Clock,
  Star,
  FileText,
  User,
  X,
  ExternalLink,
  Save,
  Check
} from "lucide-react";

export default function AdminChallengesPage() {
  const { isRtl, t } = useI18n();
  const [activeTab, setActiveTab] = useState<"startup" | "student">("startup");
  const [startups, setStartups] = useState<StartupChallengeSubmission[]>([]);
  const [students, setStudents] = useState<StudentChallengeSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Scoring Modal State
  const [selectedStartup, setSelectedStartup] = useState<StartupChallengeSubmission | null>(null);
  const [startupScores, setStartupScores] = useState({ marketFit: 4, technologyInnovation: 4, sustainabilityImpact: 4, executionTeam: 4 });
  const [startupNotes, setStartupNotes] = useState("");
  const [startupStatus, setStartupStatus] = useState<any>("shortlisted_finalist");
  const [isSavingStartupScore, setIsSavingStartupScore] = useState(false);

  const [selectedStudent, setSelectedStudent] = useState<StudentChallengeSubmission | null>(null);
  const [studentScores, setStudentScores] = useState({ academicRigor: 4, creativity: 4, sustainabilitySolution: 4, presentationQuality: 4 });
  const [studentNotes, setStudentNotes] = useState("");
  const [studentStatus, setStudentStatus] = useState<any>("shortlisted_finalist");
  const [isSavingStudentScore, setIsSavingStudentScore] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [startupsList, studentsList] = await Promise.all([
        challengesService.listStartupEntries(),
        challengesService.listStudentEntries(),
      ]);
      setStartups(startupsList);
      setStudents(studentsList);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Open Startup Modal
  const handleOpenStartupScoring = (s: StartupChallengeSubmission) => {
    setSelectedStartup(s);
    setStartupScores(s.scores);
    setStartupNotes(s.evaluatorNotes || "");
    setStartupStatus(s.status);
  };

  const handleSaveStartupScoring = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStartup) return;
    setIsSavingStartupScore(true);
    try {
      await challengesService.scoreStartupEntry(selectedStartup.id, startupScores, startupNotes, startupStatus);
      await loadData();
      setSelectedStartup(null);
    } finally {
      setIsSavingStartupScore(false);
    }
  };

  // Open Student Modal
  const handleOpenStudentScoring = (st: StudentChallengeSubmission) => {
    setSelectedStudent(st);
    setStudentScores(st.scores);
    setStudentNotes(st.evaluatorNotes || "");
    setStudentStatus(st.status);
  };

  const handleSaveStudentScoring = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    setIsSavingStudentScore(true);
    try {
      await challengesService.scoreStudentEntry(selectedStudent.id, studentScores, studentNotes, studentStatus);
      await loadData();
      setSelectedStudent(null);
    } finally {
      setIsSavingStudentScore(false);
    }
  };

  const liveStartupWeighted = calculateStartupScore(startupScores);
  const liveStudentWeighted = calculateStudentScore(studentScores);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
              Special Programs & Competitions
            </span>
            <span className="text-xs text-muted-foreground">
              E4S 2027 Innovation Challenges
            </span>
          </div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            {isRtl ? "إدارة مسابقات الابتكار (الشركات الناشئة والطلاب)" : "Innovation Challenges & Competitions"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isRtl
              ? "تحكيم عروض الشركات الناشئة، وتقييم ملصقات ومشاريع الطلاب، وتحديد المتأهلين للنهائيات"
              : "Score venture pitch decks, evaluate student posters, and shortlist finalists"}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-card p-1 rounded-xl border border-border shadow-sm">
          <button
            onClick={() => setActiveTab("startup")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "startup"
                ? "bg-amber-500 text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>Startup Challenge ({startups.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("student")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "student"
                ? "bg-amber-500 text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Student Challenge ({students.length})</span>
          </button>
        </div>
      </div>

      {/* STARTUP CHALLENGE TAB */}
      {activeTab === "startup" && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-card border border-border text-xs flex items-center justify-between shadow-sm">
            <span className="text-muted-foreground">
              Evaluation Rubric: Market Fit (25%), Tech Innovation (25%), Sustainability Impact (30%), Execution Capability (20%).
            </span>
            <span className="text-amber-500 font-mono font-bold">
              {startups.filter((s) => s.status === "shortlisted_finalist" || s.status === "winner").length} Finalists Selected
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {startups.map((venture) => (
              <div
                key={venture.id}
                className="bg-card border border-border rounded-2xl p-6 flex flex-col justify-between hover:border-amber-500/50 transition-all shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase font-bold font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      Track: {venture.track.toUpperCase()}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      venture.status === "winner"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                        : venture.status === "shortlisted_finalist"
                        ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      {venture.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-foreground mb-1">
                    {venture.ventureName}
                  </h3>
                  <div className="text-xs text-muted-foreground mb-3">
                    Founder: <span className="text-foreground font-medium">{venture.leadFounderName}</span> ({venture.country}) • Stage: <span className="uppercase font-semibold text-amber-500">{venture.stage}</span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed mb-4 line-clamp-3">
                    {venture.executiveSummary}
                  </p>
                </div>

                <div className="pt-3 border-t border-border">
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="text-muted-foreground">Score:</span>
                    <span className="font-mono font-bold text-amber-500 text-sm">
                      {venture.weightedScore || 0}%
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {venture.pitchDeckUrl && (
                      <a
                        href={venture.pitchDeckUrl}
                        download
                        className="px-3 py-1.5 rounded-lg bg-card border border-border hover:bg-muted text-foreground text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                      >
                        <Download className="w-3.5 h-3.5 text-amber-500" />
                        <span>Deck</span>
                      </a>
                    )}
                    <button
                      onClick={() => handleOpenStartupScoring(venture)}
                      className="flex-1 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-all text-center shadow-sm"
                    >
                      Evaluate & Score
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDENT CHALLENGE TAB */}
      {activeTab === "student" && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-card border border-border text-xs flex items-center justify-between shadow-sm">
            <span className="text-muted-foreground">
              Evaluation Rubric: Academic Rigor (25%), Creativity (25%), Sustainability Solution (30%), Presentation (20%).
            </span>
            <span className="text-amber-500 font-mono font-bold">
              {students.filter((s) => s.status === "shortlisted_finalist" || s.status === "winner").length} Finalists Selected
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((student) => (
              <div
                key={student.id}
                className="bg-card border border-border rounded-2xl p-6 flex flex-col justify-between hover:border-amber-500/50 transition-all shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase font-bold font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      Track: {student.track.toUpperCase()}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      student.status === "winner"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                        : student.status === "shortlisted_finalist"
                        ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      {student.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-foreground mb-1 line-clamp-2">
                    {student.projectTitle}
                  </h3>
                  <div className="text-xs text-muted-foreground mb-3">
                    Student: <span className="text-foreground font-medium">{student.studentName}</span> ({student.degreeLevel.toUpperCase()})
                    <span className="block text-muted-foreground truncate mt-0.5">{student.university}</span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed mb-4 line-clamp-3">
                    {student.abstract}
                  </p>
                </div>

                <div className="pt-3 border-t border-border">
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="text-muted-foreground">Score:</span>
                    <span className="font-mono font-bold text-amber-500 text-sm">
                      {student.weightedScore || 0}%
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {student.posterFileUrl && (
                      <a
                        href={student.posterFileUrl}
                        download
                        className="px-3 py-1.5 rounded-lg bg-card border border-border hover:bg-muted text-foreground text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                      >
                        <Download className="w-3.5 h-3.5 text-amber-500" />
                        <span>Poster</span>
                      </a>
                    )}
                    <button
                      onClick={() => handleOpenStudentScoring(student)}
                      className="flex-1 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-all text-center shadow-sm"
                    >
                      Evaluate & Score
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STARTUP SCORING MODAL */}
      {selectedStartup && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
                  Startup Pitch Rubric
                </span>
                <h3 className="text-xl font-bold font-display text-foreground mt-1">
                  Evaluate: {selectedStartup.ventureName}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Lead Founder: {selectedStartup.leadFounderName} • Stage: {selectedStartup.stage.toUpperCase()}
                </p>
              </div>
              <button onClick={() => setSelectedStartup(null)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-muted border border-border flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Total Weighted Score:</span>
              <span className="text-2xl font-mono font-bold text-amber-500">{liveStartupWeighted}%</span>
            </div>

            <form onSubmit={handleSaveStartupScoring} className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-foreground">1. Product-Market Fit & Demand (25%)</span>
                  <span className="font-bold text-amber-500">{startupScores.marketFit} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={startupScores.marketFit}
                  onChange={(e) => setStartupScores({ ...startupScores, marketFit: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-foreground">2. Technology Novelty & Innovation (25%)</span>
                  <span className="font-bold text-amber-500">{startupScores.technologyInnovation} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={startupScores.technologyInnovation}
                  onChange={(e) => setStartupScores({ ...startupScores, technologyInnovation: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-foreground">3. Environmental & Sustainability Impact (30%)</span>
                  <span className="font-bold text-amber-500">{startupScores.sustainabilityImpact} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={startupScores.sustainabilityImpact}
                  onChange={(e) => setStartupScores({ ...startupScores, sustainabilityImpact: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-foreground">4. Execution Capability & Team (20%)</span>
                  <span className="font-bold text-amber-500">{startupScores.executionTeam} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={startupScores.executionTeam}
                  onChange={(e) => setStartupScores({ ...startupScores, executionTeam: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Competition Status</label>
                <select
                  value={startupStatus}
                  onChange={(e) => setStartupStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                >
                  <option value="under_review">Under Review</option>
                  <option value="shortlisted_finalist">Shortlisted Finalist (Oral Pitch)</option>
                  <option value="winner">Official Challenge Winner (Top Prize)</option>
                  <option value="not_selected">Not Selected</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Jury & Evaluator Feedback</label>
                <textarea
                  rows={3}
                  value={startupNotes}
                  onChange={(e) => setStartupNotes(e.target.value)}
                  placeholder="Notes on pitch strengths, market scalability, and prototype readiness..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedStartup(null)}
                  className="px-4 py-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingStartupScore}
                  className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  {isSavingStartupScore ? "Saving..." : "Save Evaluation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STUDENT SCORING MODAL */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase">
                  Student Innovation Rubric
                </span>
                <h3 className="text-xl font-bold font-display text-foreground mt-1">
                  Evaluate: {selectedStudent.studentName}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  University: {selectedStudent.university} • {selectedStudent.degreeLevel.toUpperCase()}
                </p>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-muted border border-border flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Total Weighted Score:</span>
              <span className="text-2xl font-mono font-bold text-amber-500">{liveStudentWeighted}%</span>
            </div>

            <form onSubmit={handleSaveStudentScoring} className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-foreground">1. Academic & Scientific Rigor (25%)</span>
                  <span className="font-bold text-amber-500">{studentScores.academicRigor} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={studentScores.academicRigor}
                  onChange={(e) => setStudentScores({ ...studentScores, academicRigor: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-foreground">2. Creativity & Innovation (25%)</span>
                  <span className="font-bold text-amber-500">{studentScores.creativity} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={studentScores.creativity}
                  onChange={(e) => setStudentScores({ ...studentScores, creativity: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-foreground">3. Practical Sustainability Impact (30%)</span>
                  <span className="font-bold text-amber-500">{studentScores.sustainabilitySolution} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={studentScores.sustainabilitySolution}
                  onChange={(e) => setStudentScores({ ...studentScores, sustainabilitySolution: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-foreground">4. Poster & Presentation Quality (20%)</span>
                  <span className="font-bold text-amber-500">{studentScores.presentationQuality} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={studentScores.presentationQuality}
                  onChange={(e) => setStudentScores({ ...studentScores, presentationQuality: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Competition Status</label>
                <select
                  value={studentStatus}
                  onChange={(e) => setStudentStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:border-amber-500"
                >
                  <option value="under_review">Under Review</option>
                  <option value="shortlisted_finalist">Shortlisted Finalist (Poster Pavilion)</option>
                  <option value="winner">Official Student Winner (Top Distinction)</option>
                  <option value="not_selected">Not Selected</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Mentor / Evaluator Feedback</label>
                <textarea
                  rows={3}
                  value={studentNotes}
                  onChange={(e) => setStudentNotes(e.target.value)}
                  placeholder="Notes on methodology depth, presentation clarity, and prototype execution..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="px-4 py-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingStudentScore}
                  className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  {isSavingStudentScore ? "Saving..." : "Save Evaluation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
