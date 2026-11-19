/**
 * @file seed-e4s-facts.ts
 * Master seed script populating Firestore with every Section A Conference Fact:
 * - 4 Tracks (Energy, Engineering, Environment, Sustainability) with 24 topics
 * - 3 Timelines (Authors, Sponsors, Exhibitors)
 * - 3 Special Programs (International Research, Startup Challenge, Student Challenge)
 * - 7 Home Blocks (Dynamic CMS default order and bilingual copy)
 * - Global Site Settings (Name, Host, Dates, Tagline, Descriptions, Policies)
 */

import { initializeApp, getApps } from "firebase/app";
import { getFirestore, doc, setDoc, writeBatch } from "firebase/firestore";
import { DEFAULT_HOME_BLOCKS } from "../src/contracts/cms";
import { CONFERENCE_TRACKS, IMPORTANT_DATES, SPECIAL_PROGRAMS } from "../src/config/site";
import { INITIAL_E4S_SESSIONS } from "../src/services/programService";
import { INITIAL_STARTUP_ENTRIES, INITIAL_STUDENT_ENTRIES } from "../src/services/challengesService";
import { DEFAULT_E4S_EMAIL_TEMPLATES } from "../src/services/firebase/settingsService";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyMockKeyForE4SConference2027",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "e4s-website.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "e4s-website",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "e4s-website.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "100000000000",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:100000000000:web:mocke4sappid",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);

export async function seedAllConferenceFacts() {
  console.log("Starting E4S 2027 Firestore facts seed...");

  const batch = writeBatch(db);

  // 1. Site Global Configuration (configs/site)
  const siteConfigRef = doc(db, "configs", "site");
  batch.set(
    siteConfigRef,
    {
      name: "E4S International Conference 2027",
      shortName: "E4S 2027",
      meaning: "Energy, Engineering, and Environment for Sustainability",
      tagline: "Ideas • Innovation • Impact",
      taglineAr: "أفكار • ابتكار • أثر",
      host: "North Carolina A&T State University",
      hostAr: "جامعة ولاية كارولاينا الشمالية الزراعية والتقنية A&T",
      dates: "June 15-16, 2027",
      datesAr: "15-16 حزيران 2027",
      venue: "Student Center & Alumni-Foundation Event Center",
      city: "Greensboro",
      state: "North Carolina",
      country: "USA",
      contactEmail: "info@e4s-conference.org",
      submissionsOpen: true,
      registrationOpen: true,
      blindReviewEnabled: true,
      isPublished: true,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  // 2. Home Blocks (home_blocks/{blockId})
  DEFAULT_HOME_BLOCKS.forEach((block) => {
    const blockRef = doc(db, "home_blocks", block.id);
    batch.set(blockRef, block, { merge: true });
  });

  // 3. Tracks & Topics (tracks/{trackId})
  CONFERENCE_TRACKS.forEach((track) => {
    const trackRef = doc(db, "tracks", track.id);
    batch.set(
      trackRef,
      {
        ...track,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  });

  // 4. Special Programs (special_programs/{programId})
  SPECIAL_PROGRAMS.forEach((prog) => {
    const progRef = doc(db, "special_programs", prog.id);
    batch.set(
      progRef,
      {
        ...prog,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  });

  // 5. Timelines (timelines/{milestoneId})
  IMPORTANT_DATES.forEach((date) => {
    const dateRef = doc(db, "timelines", date.id);
    batch.set(
      dateRef,
      {
        ...date,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  });

  // 6. Master Administrator Account (users/usr-e4s-admin)
  const adminRef = doc(db, "users", "usr-e4s-admin");
  batch.set(
    adminRef,
    {
      id: "usr-e4s-admin",
      email: "e4s.xmergllc@gmail.com",
      fullName: "E4S Conference Directorate",
      fullNameArabic: "إدارة مؤتمر E4S الدولي 2027",
      role: "admin",
      roles: ["admin", "administrator"],
      verificationStatus: "approved",
      institution: "North Carolina A&T State University",
      countryOfResidence: "United States",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  // 7. Program Sessions (program_sessions/{sessionId})
  INITIAL_E4S_SESSIONS.forEach((session) => {
    const sRef = doc(db, "program_sessions", session.id);
    batch.set(sRef, { ...session, updatedAt: new Date().toISOString() }, { merge: true });
  });

  // 8. Innovation Challenges
  INITIAL_STARTUP_ENTRIES.forEach((entry) => {
    const stRef = doc(db, "startup_challenges", entry.id);
    batch.set(stRef, entry, { merge: true });
  });

  INITIAL_STUDENT_ENTRIES.forEach((entry) => {
    const stuRef = doc(db, "student_challenges", entry.id);
    batch.set(stuRef, entry, { merge: true });
  });

  // 9. Email Templates (configs/email_templates)
  const tplRef = doc(db, "configs", "email_templates");
  batch.set(tplRef, { templates: DEFAULT_E4S_EMAIL_TEMPLATES, updatedAt: new Date().toISOString() }, { merge: true });

  await batch.commit();
  console.log("Successfully committed all Section A E4S facts to Firestore!");
}

// Allow direct CLI invocation
if (require.main === module) {
  seedAllConferenceFacts()
    .then(() => {
      console.log("Seed completed.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed error:", err);
      process.exit(1);
    });
}
