import { 
  StartupChallengeSubmission, 
  StudentChallengeSubmission, 
  calculateStartupScore, 
  calculateStudentScore 
} from "@/contracts/program";
import { auditService } from "./auditService";
import { firebaseChallengesService } from "./firebase/challengesService";
import { isFirebaseConfigured } from "./firebase/app";

const STORAGE_KEY_STARTUPS = "e4s_startup_challenges";
const STORAGE_KEY_STUDENTS = "e4s_student_challenges";

export const INITIAL_STARTUP_ENTRIES: StartupChallengeSubmission[] = [
  {
    id: "sc-01",
    ventureName: "VoltMatrix AI",
    leadFounderName: "Eng. Ryan Gallagher",
    email: "ryan@voltmatrix.io",
    country: "USA",
    track: "energy",
    stage: "mvp",
    oneLinerEn: "AI-driven edge controllers optimizing microgrid battery lifecycle and peak shaving.",
    oneLinerAr: "وحدات تحكم ذكية مدعومة بالذكاء الاصطناعي لتحسين عمر بطاريات الشبكات المصغرة وتقليل ذروة الاستهلاك.",
    executiveSummary: "VoltMatrix provides hardware-software microcontrollers that predict commercial grid congestion and automate battery charge-discharge cycles, reducing grid strain by 28%.",
    pitchDeckUrl: "/mock-challenges/VoltMatrix_PitchDeck.pdf",
    pitchDeckFileName: "VoltMatrix_PitchDeck.pdf",
    scores: {
      marketFit: 4,
      technologyInnovation: 5,
      sustainabilityImpact: 5,
      executionTeam: 4,
    },
    weightedScore: 88,
    status: "shortlisted_finalist",
    evaluatorNotes: "High technology readiness with strong IP defensibility and proven field tests.",
    assignedPitchSlotId: "sess-04",
  },
  {
    id: "sc-02",
    ventureName: "HydroBio Polymers",
    leadFounderName: "Dr. Maya Lin",
    email: "maya@hydrobiotech.com",
    country: "Canada",
    track: "environment",
    stage: "prototype",
    oneLinerEn: "Seaweed-derived marine biodegradable packaging replacing single-use polyolefins.",
    oneLinerAr: "أغلفة قابلة للتحلل الحيوي البحري مستخلصة من الطحالب كبديل للبلاستيك أحادي الاستخدام.",
    executiveSummary: "Patented extraction yielding high-tensile bioplastics that dissolve harmlessly in ocean water within 45 days while matching commercial stretch-wrap performance.",
    pitchDeckUrl: "/mock-challenges/HydroBio_Deck.pdf",
    pitchDeckFileName: "HydroBio_Deck.pdf",
    scores: {
      marketFit: 5,
      technologyInnovation: 4,
      sustainabilityImpact: 5,
      executionTeam: 4,
    },
    weightedScore: 90,
    status: "shortlisted_finalist",
    evaluatorNotes: "Exceptional alignment with Environment and Circular Economy tracks.",
    assignedPitchSlotId: "sess-04",
  },
  {
    id: "sc-03",
    ventureName: "CircularCement Labs",
    leadFounderName: "Kareem Haddad",
    email: "kareem@circularcement.org",
    country: "Jordan",
    track: "sustainability",
    stage: "idea",
    oneLinerEn: "Zero-carbon geopolymer concrete using industrial slag and captured CO2.",
    oneLinerAr: "خرسانة جيوبوليمرية خالية من الكربون تعتمد على مخلفات الصهر واحتجاز ثاني أكسيد الكربون.",
    executiveSummary: "Novel binder formulation eliminating Portland clinker emissions, enabling circular construction materials for emerging infrastructure projects.",
    scores: {
      marketFit: 3,
      technologyInnovation: 4,
      sustainabilityImpact: 4,
      executionTeam: 3,
    },
    weightedScore: 63,
    status: "under_review",
    evaluatorNotes: "Promising lab chemistry, awaiting structural compressive strength verification.",
  },
];

export const INITIAL_STUDENT_ENTRIES: StudentChallengeSubmission[] = [
  {
    id: "stu-01",
    studentName: "Amira Al-Mansoor",
    email: "amira.m@aggies.ncat.edu",
    university: "North Carolina A&T State University",
    degreeLevel: "masters",
    expectedGraduation: "2027-05",
    advisorName: "Prof. Dr. Sami Al-Hasan",
    projectTitle: "Tandem Perovskite-Silicon Photovoltaics with Graphene Interlayers",
    track: "energy",
    abstract: "Investigating the stability and carrier transport efficiency of wide-bandgap perovskite top cells with atom-thin graphene protective barrier layers under simulated accelerated thermal stress.",
    posterFileUrl: "/mock-challenges/Poster_Tandem_Solar.pdf",
    posterFileName: "Poster_Tandem_Solar.pdf",
    scores: {
      academicRigor: 5,
      creativity: 4,
      sustainabilitySolution: 5,
      presentationQuality: 5,
    },
    weightedScore: 94,
    status: "shortlisted_finalist",
    evaluatorNotes: "Exceptional experimental rigor with top-tier publication potential.",
  },
  {
    id: "stu-02",
    studentName: "David O'Connor",
    email: "doconnor@gatech.edu",
    university: "Georgia Institute of Technology",
    degreeLevel: "undergraduate",
    expectedGraduation: "2027-06",
    advisorName: "Dr. Chen Wei",
    projectTitle: "Low-Cost IoT Sensor Network for Rural Aquifer Heavy-Metal Monitoring",
    track: "environment",
    abstract: "Design and field deployment of autonomous solar-powered electrochemical sensor nodes measuring trace lead and arsenic concentrations in groundwater, broadcasting via LoRaWAN.",
    posterFileUrl: "/mock-challenges/Poster_Aquifer_IoT.pdf",
    posterFileName: "Poster_Aquifer_IoT.pdf",
    scores: {
      academicRigor: 4,
      creativity: 5,
      sustainabilitySolution: 5,
      presentationQuality: 4,
    },
    weightedScore: 88,
    status: "shortlisted_finalist",
    evaluatorNotes: "Ingenious low-cost sensor design with immediate community public health impact.",
  },
  {
    id: "stu-03",
    studentName: "Fatima Zahra",
    email: "f.zahra@kaust.edu.sa",
    university: "KAUST",
    degreeLevel: "phd",
    expectedGraduation: "2028-06",
    advisorName: "Prof. Al-Sulaiman",
    projectTitle: "Direct Air Capture of CO2 Utilizing Solar Thermochemical Cycling",
    track: "engineering",
    abstract: "Modeling concentrated solar flux reactor aerodynamics to drive metal oxide redox reactions for energy-efficient atmospheric carbon extraction.",
    posterFileUrl: "/mock-challenges/Poster_DAC_Solar.pdf",
    posterFileName: "Poster_DAC_Solar.pdf",
    scores: {
      academicRigor: 4,
      creativity: 4,
      sustainabilitySolution: 4,
      presentationQuality: 4,
    },
    weightedScore: 75,
    status: "under_review",
    evaluatorNotes: "High-level theoretical thermodynamics modeling, awaiting prototype build.",
  },
];

function getStoredStartups(): StartupChallengeSubmission[] {
  if (typeof window === "undefined") return INITIAL_STARTUP_ENTRIES;
  const raw = localStorage.getItem(STORAGE_KEY_STARTUPS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_STARTUPS, JSON.stringify(INITIAL_STARTUP_ENTRIES));
    return INITIAL_STARTUP_ENTRIES;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return INITIAL_STARTUP_ENTRIES;
  }
}

function saveStoredStartups(entries: StartupChallengeSubmission[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_STARTUPS, JSON.stringify(entries));
}

function getStoredStudents(): StudentChallengeSubmission[] {
  if (typeof window === "undefined") return INITIAL_STUDENT_ENTRIES;
  const raw = localStorage.getItem(STORAGE_KEY_STUDENTS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(INITIAL_STUDENT_ENTRIES));
    return INITIAL_STUDENT_ENTRIES;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return INITIAL_STUDENT_ENTRIES;
  }
}

function saveStoredStudents(entries: StudentChallengeSubmission[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(entries));
}

class ChallengesService {
  // STARTUP CHALLENGE METHODS
  async listStartupEntries(): Promise<StartupChallengeSubmission[]> {
    return getStoredStartups();
  }

  async getStartupEntry(id: string): Promise<StartupChallengeSubmission | null> {
    const list = getStoredStartups();
    return list.find((s) => s.id === id) || null;
  }

  async submitStartupEntry(data: Omit<StartupChallengeSubmission, "id" | "scores" | "status">): Promise<StartupChallengeSubmission> {
    const entries = getStoredStartups();
    const id = `sc-${Date.now().toString(36)}`;
    const newEntry: StartupChallengeSubmission = {
      ...data,
      id,
      scores: { marketFit: 3, technologyInnovation: 3, sustainabilityImpact: 3, executionTeam: 3 },
      weightedScore: 50,
      status: "submitted",
    };
    entries.unshift(newEntry);
    saveStoredStartups(entries);

    await auditService.logAction({
      action: "startup_challenge_submitted",
      actorId: "usr-startup",
      actorName: newEntry.leadFounderName,
      actorRole: "startup_participant",
      targetId: newEntry.id,
      targetName: newEntry.ventureName,
      targetType: "challenge_entry",
    });

    return newEntry;
  }

  async scoreStartupEntry(
    id: string,
    scores: StartupChallengeSubmission["scores"],
    evaluatorNotes?: string,
    status?: StartupChallengeSubmission["status"]
  ): Promise<StartupChallengeSubmission> {
    const entries = getStoredStartups();
    const idx = entries.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("Startup entry not found");

    const weightedScore = calculateStartupScore(scores);
    entries[idx].scores = scores;
    entries[idx].weightedScore = weightedScore;
    if (evaluatorNotes) entries[idx].evaluatorNotes = evaluatorNotes;
    if (status) entries[idx].status = status;

    saveStoredStartups(entries);

    await auditService.logAction({
      action: "startup_challenge_scored",
      actorId: "usr-admin",
      actorName: "Dr. Zaid Al-Qadi",
      actorRole: "admin",
      targetId: id,
      targetName: entries[idx].ventureName,
      targetType: "challenge_entry",
      details: { weightedScore, status: entries[idx].status },
    });

    return entries[idx];
  }

  // STUDENT CHALLENGE METHODS
  async listStudentEntries(): Promise<StudentChallengeSubmission[]> {
    return getStoredStudents();
  }

  async getStudentEntry(id: string): Promise<StudentChallengeSubmission | null> {
    const list = getStoredStudents();
    return list.find((s) => s.id === id) || null;
  }

  async submitStudentEntry(data: Omit<StudentChallengeSubmission, "id" | "scores" | "status">): Promise<StudentChallengeSubmission> {
    const entries = getStoredStudents();
    const id = `stu-${Date.now().toString(36)}`;
    const newEntry: StudentChallengeSubmission = {
      ...data,
      id,
      scores: { academicRigor: 3, creativity: 3, sustainabilitySolution: 3, presentationQuality: 3 },
      weightedScore: 50,
      status: "submitted",
    };
    entries.unshift(newEntry);
    saveStoredStudents(entries);

    await auditService.logAction({
      action: "student_challenge_submitted",
      actorId: "usr-student",
      actorName: newEntry.studentName,
      actorRole: "student_competitor",
      targetId: newEntry.id,
      targetName: newEntry.projectTitle,
      targetType: "challenge_entry",
    });

    return newEntry;
  }

  async scoreStudentEntry(
    id: string,
    scores: StudentChallengeSubmission["scores"],
    evaluatorNotes?: string,
    status?: StudentChallengeSubmission["status"]
  ): Promise<StudentChallengeSubmission> {
    const entries = getStoredStudents();
    const idx = entries.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("Student entry not found");

    const weightedScore = calculateStudentScore(scores);
    entries[idx].scores = scores;
    entries[idx].weightedScore = weightedScore;
    if (evaluatorNotes) entries[idx].evaluatorNotes = evaluatorNotes;
    if (status) entries[idx].status = status;

    saveStoredStudents(entries);

    await auditService.logAction({
      action: "student_challenge_scored",
      actorId: "usr-admin",
      actorName: "Dr. Zaid Al-Qadi",
      actorRole: "admin",
      targetId: id,
      targetName: entries[idx].projectTitle,
      targetType: "challenge_entry",
      details: { weightedScore, status: entries[idx].status },
    });

    return entries[idx];
  }
}

export const localChallengesService = new ChallengesService();
export const challengesService = isFirebaseConfigured() ? firebaseChallengesService : localChallengesService;

