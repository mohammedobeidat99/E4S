import { 
  ProgramSessionContract, 
  ProgramPageConfig,
  DEFAULT_PROGRAM_CONFIG,
  ConferenceHall, 
  E4S_CONFERENCE_HALLS, 
  generateIcsCalendar 
} from "@/contracts/program";
import { auditService } from "./auditService";
import { firebaseProgramService } from "./firebase/programService";
import { isFirebaseConfigured } from "./firebase/app";

const STORAGE_KEY_SESSIONS = "e4s_conference_sessions";
const STORAGE_KEY_CONFIG = "e4s_conference_program_config";

export const INITIAL_E4S_SESSIONS: ProgramSessionContract[] = [
  {
    id: "sess-01",
    day: 1,
    date: "2027-06-15",
    startTime: "09:00",
    endTime: "10:30",
    titleEn: "Opening Ceremony & Global Sustainability Plenary",
    titleAr: "حفل الافتتاح والجلسة العامة للاستدامة العالمية",
    descriptionEn: "Welcome addresses by North Carolina A&T leadership, keynote on Clean Energy Transition and Decarbonization.",
    descriptionAr: "كلمات ترحيبية من قيادة جامعة ولاية كارولاينا الشمالية الزراعية والتقنية والكلمة الرئيسية حول تحول الطاقة النظيفة.",
    type: "ceremony",
    trackId: "multidisciplinary",
    hallId: "hall-auditorium",
    hallNameEn: "Grand Academic Auditorium",
    hallNameAr: "المدرج الأكاديمي الرئيسي",
    chairName: "Prof. Dr. Harold Martin",
    chairAffiliation: "North Carolina A&T State University",
    speakers: [
      { id: "spk-01", name: "Prof. Dr. Harold Martin", affiliation: "Chancellor Emeritus, North Carolina A&T", role: "keynote" },
      { id: "spk-02", name: "Dr. Elena Vance", affiliation: "Global Energy Research Initiative", role: "keynote" },
    ],
    assignedPaperIds: [],
  },
  {
    id: "sess-02",
    day: 1,
    date: "2027-06-15",
    startTime: "11:00",
    endTime: "12:30",
    titleEn: "Technical Track 1: Renewable Generation & Storage Systems",
    titleAr: "المسار التقني الأول: أنظمة التوليد المتجدد وتخزين الطاقة",
    descriptionEn: "Peer-reviewed research presentations on advanced perovskite solar cells, battery chemistry, and green hydrogen storage.",
    descriptionAr: "عروض بحثية محكّمة حول خلايا البيروفسكايت الشمسية المتقدمة وكيمياء البطاريات وتخزين الهيدروجين الأخضر.",
    type: "technical_session",
    trackId: "energy",
    hallId: "hall-a",
    hallNameEn: "Hall A (Energy & CleanTech)",
    hallNameAr: "قاعة أ (الطاقة والتقنيات النظيفة)",
    chairName: "Prof. Dr. Sami Al-Hasan",
    chairAffiliation: "North Carolina A&T State University",
    speakers: [],
    assignedPaperIds: ["pap-001", "pap-002"],
  },
  {
    id: "sess-03",
    day: 1,
    date: "2027-06-15",
    startTime: "11:00",
    endTime: "12:30",
    titleEn: "Technical Track 2: Advanced Manufacturing & Industry 4.0",
    titleAr: "المسار التقني الثاني: التصنيع المتقدم والثورة الصناعية الرابعة",
    descriptionEn: "Smart infrastructure, digital twins, additive manufacturing, and resilient cyber-physical industrial systems.",
    descriptionAr: "البنية التحتية الذكية، التوائم الرقمية، التصنيع الإضافي، والأنظمة السيبرانية الفيزيائية المرنة.",
    type: "technical_session",
    trackId: "engineering",
    hallId: "hall-b",
    hallNameEn: "Hall B (Engineering & Sustainability)",
    hallNameAr: "قاعة ب (الهندسة والتنمية المستدامة)",
    chairName: "Dr. Marcus Vance",
    chairAffiliation: "Center for Advanced Manufacturing",
    speakers: [],
    assignedPaperIds: ["pap-003", "pap-004"],
  },
  {
    id: "sess-04",
    day: 1,
    date: "2027-06-15",
    startTime: "14:00",
    endTime: "16:00",
    titleEn: "Startup Innovation Challenge: Semi-Finalist Pitches",
    titleAr: "تحدي الابتكار للشركات الناشئة: عروض نصف النهائي",
    descriptionEn: "High-impact climate tech and clean energy startups pitch live before investors, industry executives, and judges.",
    descriptionAr: "عروض تنافسية للشركات الناشئة في مجالات تكنولوجيا المناخ والطاقة النظيفة أمام المستثمرين ولجنة التحكيم.",
    type: "startup_pitch",
    trackId: "multidisciplinary",
    hallId: "hall-atrium",
    hallNameEn: "Innovation Showcase Atrium",
    hallNameAr: "بهو عرض الابتكارات والمشاريع",
    chairName: "Ms. Jessica Chen",
    chairAffiliation: "CleanTech Venture Fund",
    speakers: [],
    assignedPaperIds: [],
  },
  {
    id: "sess-05",
    day: 2,
    date: "2027-06-16",
    startTime: "09:30",
    endTime: "11:00",
    titleEn: "Technical Track 3: Environmental Stewardship & Climate Resilience",
    titleAr: "المسار التقني الثالث: الإشراف البيئي والصمود المناخي",
    descriptionEn: "Biodiversity preservation, AI-driven carbon tracking, and wastewater purification technologies.",
    descriptionAr: "الحفاظ على التنوع الحيوي، وتتبع الكربون بالذكاء الاصطناعي، وتقنيات تنقية المياه العادمة.",
    type: "technical_session",
    trackId: "environment",
    hallId: "hall-a",
    hallNameEn: "Hall A (Energy & CleanTech)",
    hallNameAr: "قاعة أ (الطاقة والتقنيات النظيفة)",
    chairName: "Prof. Dr. Emily Thorne",
    chairAffiliation: "Environmental Research Institute",
    speakers: [],
    assignedPaperIds: ["pap-005"],
  },
  {
    id: "sess-06",
    day: 2,
    date: "2027-06-16",
    startTime: "09:30",
    endTime: "11:00",
    titleEn: "Technical Track 4: Circular Economy & Sustainability Frameworks",
    titleAr: "المسار التقني الرابع: الاقتصاد الدائري وأطر الاستدامة",
    descriptionEn: "Life-cycle assessments, industrial symbiosis, sustainable supply chains, and green construction materials.",
    descriptionAr: "تقييم دورة الحياة، التكافل الصناعي، سلاسل التوريد المستدامة، ومواد البناء الخضراء.",
    type: "technical_session",
    trackId: "sustainability",
    hallId: "hall-b",
    hallNameEn: "Hall B (Engineering & Sustainability)",
    hallNameAr: "قاعة ب (الهندسة والتنمية المستدامة)",
    chairName: "Dr. Tariq Mansour",
    chairAffiliation: "Sustainability Solutions Hub",
    speakers: [],
    assignedPaperIds: ["pap-006"],
  },
  {
    id: "sess-07",
    day: 2,
    date: "2027-06-16",
    startTime: "11:30",
    endTime: "13:30",
    titleEn: "Student Innovation Challenge & Scientific Poster Pavilion",
    titleAr: "مسابقة الابتكار الطلابي وجناح الملصقات العلمية",
    descriptionEn: "Undergraduate and graduate student finalists present interactive posters and demonstration prototypes.",
    descriptionAr: "الطلاب المتأهلون لنهائيات مسابقة الابتكار يعرضون أبحاثهم ونماذجهم الأولية أمام الزوار والمحكمين.",
    type: "student_competition",
    trackId: "multidisciplinary",
    hallId: "hall-atrium",
    hallNameEn: "Innovation Showcase Atrium",
    hallNameAr: "بهو عرض الابتكارات والمشاريع",
    chairName: "Prof. David Vance",
    chairAffiliation: "North Carolina A&T University",
    speakers: [],
    assignedPaperIds: [],
  },
  {
    id: "sess-08",
    day: 2,
    date: "2027-06-16",
    startTime: "15:30",
    endTime: "17:00",
    titleEn: "Awards Ceremony, Challenge Winners & Conference Adjournment",
    titleAr: "حفل توزيع الجوائز وإعلان الفائزين والختام الرسمي",
    descriptionEn: "Presentation of Best Research Paper Awards, Startup & Student Innovation Challenge Winners, and final declaration.",
    descriptionAr: "تسليم جوائز أفضل ورقة بحثية وفائزي مسابقات الشركات الناشئة والطلاب، وإعلان التوصيات الختامية.",
    type: "ceremony",
    trackId: "multidisciplinary",
    hallId: "hall-auditorium",
    hallNameEn: "Grand Academic Auditorium",
    hallNameAr: "المدرج الأكاديمي الرئيسي",
    chairName: "Dr. Zaid Al-Qadi",
    chairAffiliation: "General Chair, E4S 2027",
    speakers: [],
    assignedPaperIds: [],
  },
];

function getStoredSessions(): ProgramSessionContract[] {
  if (typeof window === "undefined") return INITIAL_E4S_SESSIONS;
  const raw = localStorage.getItem(STORAGE_KEY_SESSIONS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(INITIAL_E4S_SESSIONS));
    return INITIAL_E4S_SESSIONS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return INITIAL_E4S_SESSIONS;
  }
}

function saveStoredSessions(sessions: ProgramSessionContract[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
}

class ProgramService {
  async listSessions(filters?: { day?: number; trackId?: string; type?: string }): Promise<ProgramSessionContract[]> {
    let list = getStoredSessions();

    if (filters?.day) {
      list = list.filter((s) => s.day === filters.day);
    }
    if (filters?.trackId && filters.trackId !== "all") {
      list = list.filter((s) => s.trackId === filters.trackId || s.trackId === "multidisciplinary");
    }
    if (filters?.type && filters.type !== "all") {
      list = list.filter((s) => s.type === filters.type);
    }

    return list.sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  async getSessionById(id: string): Promise<ProgramSessionContract | null> {
    const list = getStoredSessions();
    return list.find((s) => s.id === id) || null;
  }

  async createSession(data: Omit<ProgramSessionContract, "id">): Promise<ProgramSessionContract> {
    const sessions = getStoredSessions();
    const id = `sess-${Date.now().toString(36)}`;
    const newSession: ProgramSessionContract = {
      ...data,
      id,
    };
    sessions.push(newSession);
    saveStoredSessions(sessions);

    await auditService.logAction({
      action: "session_created",
      actorId: "usr-admin",
      actorName: "Dr. Zaid Al-Qadi",
      actorRole: "admin",
      targetId: newSession.id,
      targetName: newSession.titleEn,
      targetType: "session",
      details: { day: newSession.day, hallId: newSession.hallId },
    });

    return newSession;
  }

  async updateSession(id: string, updates: Partial<ProgramSessionContract>): Promise<ProgramSessionContract> {
    const sessions = getStoredSessions();
    const idx = sessions.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("Session not found");

    sessions[idx] = { ...sessions[idx], ...updates };
    saveStoredSessions(sessions);

    await auditService.logAction({
      action: "session_updated",
      actorId: "usr-admin",
      actorName: "Dr. Zaid Al-Qadi",
      actorRole: "admin",
      targetId: id,
      targetName: sessions[idx].titleEn,
      targetType: "session",
      details: updates,
    });

    return sessions[idx];
  }

  async deleteSession(id: string): Promise<boolean> {
    let sessions = getStoredSessions();
    const target = sessions.find((s) => s.id === id);
    sessions = sessions.filter((s) => s.id !== id);
    saveStoredSessions(sessions);

    if (target) {
      await auditService.logAction({
        action: "session_deleted",
        actorId: "usr-admin",
        actorName: "Dr. Zaid Al-Qadi",
        actorRole: "admin",
        targetId: id,
        targetName: target.titleEn,
        targetType: "session",
      });
    }

    return true;
  }

  async assignPaperToSession(sessionId: string, paperId: string): Promise<ProgramSessionContract> {
    const sessions = getStoredSessions();
    const idx = sessions.findIndex((s) => s.id === sessionId);
    if (idx === -1) throw new Error("Session not found");

    if (!sessions[idx].assignedPaperIds.includes(paperId)) {
      sessions[idx].assignedPaperIds.push(paperId);
      saveStoredSessions(sessions);

      await auditService.logAction({
        action: "paper_assigned_to_session",
        actorId: "usr-admin",
        actorName: "Dr. Zaid Al-Qadi",
        actorRole: "admin",
        targetId: sessionId,
        targetName: sessions[idx].titleEn,
        targetType: "session",
        details: { paperId },
      });
    }

    return sessions[idx];
  }

  async removePaperFromSession(sessionId: string, paperId: string): Promise<ProgramSessionContract> {
    const sessions = getStoredSessions();
    const idx = sessions.findIndex((s) => s.id === sessionId);
    if (idx === -1) throw new Error("Session not found");

    sessions[idx].assignedPaperIds = sessions[idx].assignedPaperIds.filter((p) => p !== paperId);
    saveStoredSessions(sessions);
    return sessions[idx];
  }

  subscribeSessions(callback: (sessions: ProgramSessionContract[]) => void): () => void {
    const list = getStoredSessions().sort((a, b) =>
      a.day !== b.day ? a.day - b.day : a.startTime.localeCompare(b.startTime)
    );
    callback(list);
    return () => {};
  }

  async getConfig(): Promise<ProgramPageConfig> {
    if (typeof window === "undefined") return DEFAULT_PROGRAM_CONFIG;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (raw) return { ...DEFAULT_PROGRAM_CONFIG, ...JSON.parse(raw) };
    } catch {}
    return DEFAULT_PROGRAM_CONFIG;
  }

  subscribeConfig(callback: (config: ProgramPageConfig) => void): () => void {
    this.getConfig().then(callback);
    return () => {};
  }

  async saveConfig(updates: Partial<ProgramPageConfig>): Promise<ProgramPageConfig> {
    const current = await this.getConfig();
    const merged: ProgramPageConfig = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(merged));
    }
    return merged;
  }

  async deleteAllSessions(): Promise<void> {
    saveStoredSessions([]);
  }

  async getHalls(): Promise<ConferenceHall[]> {
    return E4S_CONFERENCE_HALLS;
  }

  async generateIcsForSession(sessionId: string): Promise<string> {
    const session = await this.getSessionById(sessionId);
    if (!session) throw new Error("Session not found");

    return generateIcsCalendar({
      id: session.id,
      title: session.titleEn,
      description: session.descriptionEn,
      date: session.date,
      startTime: session.startTime,
      endTime: session.endTime,
      location: `${session.hallNameEn || session.hallId}, North Carolina A&T State University, Greensboro, NC, USA`,
    });
  }
}

export const localProgramService = new ProgramService();
export const programService = isFirebaseConfigured() ? firebaseProgramService : localProgramService;

