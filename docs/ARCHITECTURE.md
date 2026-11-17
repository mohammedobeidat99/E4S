# E4S International Conference 2027 — Platform Architecture & Technical Blueprint
**Document Version:** 1.0.0 (Milestone M0 Deliverable)  
**Author:** Solution Architect & Orchestrator  
**Status:** Approved for Architecture Baseline — Awaiting Client M0 Sign-Off  
**Target Event Date:** June 15–16, 2027 | North Carolina A&T State University  
**Registration Opening Deadline:** December 15, 2026  

---

## 1. Executive Summary & Architecture Philosophy

The E4S Conference Platform is transformed from an existing Next.js 14 client-prototype into an enterprise-grade, secure, multi-tenant-ready academic conference management platform backed by Google Firebase (Auth, Firestore, Cloud Storage, Cloud Functions, and App Check). 

### Core Architecture Axioms:
1. **Zero Hardcoded Content (Pure Dynamic CMS):** Every string, date, banner, track, milestone, program item, speaker bio, and sponsor is stored in Firestore and editable from `/admin` without code changes or redeployments.
2. **Preserve & Elevate:** Maintain the existing Next.js App Router structure, TypeScript schemas, tailwind styling system, and clean `/services` interface pattern while replacing mock implementations with real Firebase services.
3. **Multi-Role User Model:** A single user identity can simultaneously hold multiple roles (e.g., `['author', 'reviewer', 'attendee']`). Roles are stored as an array and synchronized to Firebase Auth Custom Claims.
4. **Deny-by-Default Security & Zero-Trust:** Client-side route guards are strictly presentational. Server-side middleware, Cloud Functions callable validation, and fine-grained Firestore/Storage Security Rules form impenetrable boundaries.
5. **Light-First E4S Brand System:** Primary aesthetic is crisp, luminous white/off-white surfaces `#FFFFFF` / `#F8FAFC`, deep corporate navy `#0A2540`, vibrant energy royal blue `#0066CC`, rich sustainability green `#15803D`, and energetic lime `#84CC16`, with WCAG AA compliance and dark-mode support.

---

## 2. Audit of Existing Repository & Live Deployment

### 2.1 File & Route Structure
* **App Router Entrypoints (30 routes):**
  * **Public Pages:** `/`, `/about`, `/schedule`, `/speakers`, `/venue`, `/sponsors`, `/call-for-papers`, `/contact`, `/privacy`, `/terms`.
  * **Authentication:** `/login`, `/register`, `/forgot-password`, `/verify-email`.
  * **Author/User Portal:** `/portal`, `/portal/profile`, `/portal/badge`, `/portal/submissions`, `/portal/submissions/new`, `/portal/submissions/[id]`.
  * **Administration Dashboard:** `/admin`, `/admin/users`, `/admin/papers`, `/admin/papers/[id]`, `/admin/reviewers`, `/admin/program`, `/admin/communications`, `/admin/settings`, `/admin/audit`.
* **Services Layer (`/src/services`):**
  * `authService.ts`, `userService.ts`, `paperService.ts`, `reviewService.ts`, `storageService.ts`, `notificationService.ts`, `auditService.ts`, `settingsService.ts`.
  * Current status: Built on in-memory mock databases (`mockData.ts`) and browser `localStorage`.
* **State & Context:**
  * `AuthContext.tsx`: Tracks single-role user, mock switch user feature.
  * `I18nContext.tsx`: Static dictionary in-memory with legacy Xmerg references.
  * `ThemeContext.tsx`: Dark/Light theme toggle supporting tailwind class strategy.

### 2.2 Security & Operational Deficiencies in Current Codebase
| Component | Existing State | Critical Vulnerability / Gap | Target Production Fix |
| :--- | :--- | :--- | :--- |
| **`/admin` Access** | Client-side check in `AdminLayout.tsx` with one-click "admin@demo.com" login | Unauthenticated users can access UI and mock data by toggling state | Next.js Edge Middleware verifying Firebase Session Cookie + Admin Custom Claims + MFA requirement |
| **User Roles** | `user.role: UserRole` (single string) | Cannot represent users holding multiple roles (e.g. Author + Reviewer) | Refactor to `user.roles: UserRole[]` with primary active context and claims |
| **Data Persistence** | In-memory `mockData.ts` + `localStorage` | Data lost on refresh/clearing cache; zero backend synchronization | Full Firestore collections with optimistic mutations and error boundaries |
| **File Storage** | Base64 strings / simulated URLs | File uploads do not upload to Cloud Storage; no virus scanning or size limits | Firebase Cloud Storage with private buckets, short-lived signed URLs, and mime-type enforcement |
| **Review Anonymity** | Partial frontend masking | Reviewers can inspect author objects if loaded in memory | Server-side Firestore rules strip author identity fields on queries from non-chairs when double-blind is active |
| **Audit Trail** | Appended to local array | Client can tamper with audit records | Append-only Firestore collection writable ONLY by Firebase Cloud Functions triggers |

---

## 3. E4S Design System & Brand Identity

### 3.1 Color Palette & Token Architecture
```css
:root {
  /* Luminous Light-First Surface Tokens */
  --background: #ffffff;
  --surface-raised: #f8fafc;
  --surface-overlay: #f1f5f9;
  --border: #e2e8f0;
  --border-subtle: #edf2f7;

  /* Typography Colors */
  --foreground: #0a2540;        /* Deep Navy Primary Text */
  --foreground-muted: #475569;  /* Slate Secondary Text */
  --foreground-subtle: #94a3b8; /* Muted Meta Text */

  /* E4S Brand Hex Palette (Derived from Official Logo) */
  --brand-navy: #0a2540;        /* Official E4S Deep Navy */
  --brand-blue: #0066cc;        /* Official E4S Energy Blue */
  --brand-blue-hover: #0052a3;
  --brand-green: #15803d;       /* Official E4S Leaf Forest Green */
  --brand-green-hover: #166534;
  --brand-lime: #84cc16;        /* Official E4S Growth Arrow Lime */
  --brand-lime-hover: #65a30d;

  /* Semantic UI Tokens */
  --primary: var(--brand-blue);
  --primary-foreground: #ffffff;
  --secondary: var(--brand-green);
  --secondary-foreground: #ffffff;
  --accent: var(--brand-lime);
  --accent-foreground: #0a2540;

  /* WCAG AA Status Indicators */
  --status-pending: #d97706;
  --status-approved: #15803d;
  --status-rejected: #dc2626;
  --status-revision: #ea580c;
  --status-review: #0284c7;
}

.dark {
  --background: #061325;        /* Deep Midnight Navy */
  --surface-raised: #0b1f38;
  --surface-overlay: #102a4c;
  --border: rgba(255, 255, 255, 0.12);
  --border-subtle: rgba(255, 255, 255, 0.08);

  --foreground: #ffffff;
  --foreground-muted: #94a3b8;
  --foreground-subtle: #64748b;

  --primary: #38bdf8;
  --secondary: #4ade80;
  --accent: #a3e635;
}
```

### 3.2 Visual Language & Track Iconography
No emojis in production UI. The four tracks are branded using clean, high-precision SVG vector icons based on the official E4S logo glyphs:
1. **⚡ Energy:** Clean angular lightning bolt in royal blue gradient (`#0066CC` -> `#0284C7`).
2. **⚙️ Engineering:** Precision involute gear icon in deep navy/steel (`#0A2540` -> `#1E3A8A`).
3. **🌎 Environment:** Continents & latitude-gridded globe in azure and green (`#0066CC` + `#15803D`).
4. **🍃 Sustainability:** Organic two-tone venation leaf in emerald and lime (`#15803D` + `#84CC16`).

---

## 4. Firestore Database Architecture (Normalized & Scalable)

```
/configs/
  └── site (document: singleton for global site settings, CMS navigation, brand theme, feature toggles)
  └── permissions_matrix (document: role x module x action definition)
  └── registration_fields (document: custom form builder schema per role)

/home_blocks/ (collection of ordered modular CMS sections)
  └── {blockId} (hero, about, tracks, programs, timelines, speakers_preview, sponsors_strip, faq, cta)

/tracks/ (collection)
  └── {trackId} (energy, engineering, environment, sustainability)
      └── subtopics/ {topicId}

/timelines/ (collection: authors, sponsors, exhibitors)
  └── {timelineId}
      └── milestones/ {milestoneId} (date, label, description, automationTrigger)

/special_programs/ (collection: research_program, startup_challenge, student_challenge)
  └── {programId}

/users/ (collection)
  └── {userId} (profile, roles array, verification status, contact details)
      └── private/ (subcollection: idDocument, internalAdminNotes, sensitive verification proofs)
          └── verification_data
      └── consents/ {consentId} (versioned legal acceptances with timestamp and IP hash)

/submissions/ (collection: abstracts and full papers)
  └── {submissionId}
      ├── title, abstract, keywords, trackId, topicId, stage ("abstract" | "full_paper")
      ├── authorIds: string[] (indexed for queries)
      ├── correspondingAuthor: { name, email, affiliation, orcid }
      ├── coAuthors: Array<{ name, email, affiliation, orcid }>
      ├── isDoubleBlind: boolean
      ├── status: ("abstract_submitted" | "abstract_under_review" | "abstract_accepted" | "abstract_rejected" | "paper_submitted" | "paper_under_review" | "revision_required" | "accepted" | "rejected" | "camera_ready")
      ├── currentVersion: number
      ├── files: Array<{ stage, version, storagePath, downloadUrl, uploadedAt, fileName, fileSize }>
      └── reviews/ (subcollection)
          └── {reviewId}
              ├── reviewerId (masked when served to authors)
              ├── scores: { originality, methodology, clarity, relevance, significance }
              ├── totalScore: number
              ├── recommendation: ("accept" | "minor_revision" | "major_revision" | "reject")
              ├── commentsForAuthor: string
              ├── confidentialCommentsForChair: string
              ├── feedbackFileUrl?: string
              └── submittedAt: Timestamp

/startup_applications/ (collection)
  └── {appId} (startupName, founderName, pitchSummary, stage, pitchDeckUrl, reviewScores)

/student_applications/ (collection)
  └── {appId} (studentName, university, advisorName, proofOfEnrollmentUrl, projectSummary)

/sponsors/ (collection)
  └── {sponsorId} (companyName, tier, logoUrl, website, commitmentDeadline, paymentStatus, isPublished)

/exhibitors/ (collection)
  └── {exhibitorId} (companyName, boothNumber, requirements, boothStaff, paymentStatus, isPublished)

/speakers/ (collection)
  └── {speakerId} (name, title, affiliation, bio, photoUrl, sessionTitle, trackId, isKeynote, order)

/program_sessions/ (collection)
  └── {sessionId} (title, trackId, room, date, startTime, endTime, chairId, paperIds, speakerIds)

/media_library/ (collection)
  └── {mediaId} (storagePath, downloadUrl, altTextEn, altTextAr, fileSize, mimeType, dimensions, usedIn)

/communication_logs/ (collection)
  └── {logId} (recipientEmail, templateId, subject, status, sentAt, triggerEvent)

/audit_logs/ (collection - write-only via Cloud Functions)
  └── {logId} (action, actorId, actorEmail, targetCollection, targetId, diffBefore, diffAfter, timestamp, ipHash)
```

---

## 5. Security & Access Control Model

### 5.1 The 11 Platform Roles
1. **Self-Registration Roles (7):**
   * `attendee`: Standard conference participant; ticket and schedule access.
   * `author`: Submits abstracts, tracks reviews, uploads camera-ready papers.
   * `reviewer`: Evaluates assigned abstracts and papers; scorecards and chair feedback.
   * `startup_participant`: Applies for Startup Innovation Challenge.
   * `student_competitor`: Applies for Student Innovation Challenge; submits enrollment proofs.
   * `sponsor`: Manages sponsorship profile, logos, deliverables, and attendee passes.
   * `exhibitor`: Manages booth specs, exhibitor badge credentials, and directory profile.
2. **Admin-Assigned Roles (4):**
   * `speaker`: Keynote and invited panelist profile with assigned schedule sessions.
   * `session_chair`: Manages sessions, introduces papers, and coordinates Q&A.
   * `committee_member`: Organizers and track chairs with scoped evaluation access.
   * `administrator`: Conference executive with full platform oversight (custom sub-roles: `content_manager`, `registration_manager`, `program_chair`, `super_admin`).

### 5.2 Role Enforcement Engine
* **Token Custom Claims:**
  Claims payload: `{ roles: ['author', 'reviewer'], superAdmin: false, orgId: 'e4s-2027' }`.
* **Verification Security Policy:**
  Reviewers and Student Competitors are defaulted to `verificationStatus: "pending_verification"`. Custom claims do not grant reviewer capabilities until an administrator transitions the status to `"approved"`.
* **Zero Trust Storage Rules:**
  * Proof of enrollment & National IDs are stored under `/protected_documents/{userId}/`. Only permitted admins (`hasRole('admin')`) and the authenticated document owner can read them via short-lived signed URLs generated by Cloud Functions.
  * Direct public bucket access to identity proofs is disabled at the storage rule level.

---

## 6. Implementation Milestones (M0 to M7)

```
M0: Architecture, Repo Audit & Backlog [CURRENT] -> (Formal Review & Approval Gate)
M1: E4S Re-Brand & Firebase Foundation (Auth, Claims, Rules, Secured /admin, Emulator Suite, CI)
M2: Dynamic CMS Core (Settings, Navigation, Home Blocks, Tracks, Timelines, Bilingual Support)
M3: Multi-Role Registration Wizard & ID Verification System (Target: Complete before Dec 15, 2026)
M4: Two-Stage Abstract Submission & Double-Blind Peer Review (Target: Complete before Dec 15, 2026)
M5: Full Paper Workflow, Program/Session Builder & Innovation Challenges
M6: Sponsors, Exhibitors, Invoicing/Payments Module, Badges & Check-in QR
M7: Security Hardening, Backup Runbooks, Full E2E Playwright Suite, Production Launch
```
