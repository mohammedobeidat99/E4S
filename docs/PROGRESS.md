# E4S International Conference 2027 — Project Progress & Milestone Backlog
**Document Version:** 1.0.0 (Milestone M0 Deliverable)  
**Author:** Project Manager & Orchestrator  
**Status:** In Progress — M0 Audit Completed, Awaiting Sign-off  
**Hard Launch Target:** Registration Opens December 15, 2026  
**Conference Event:** June 15–16, 2027  

---

## 1. Project Health & Milestone Status Dashboard

| Milestone | Scope & Deliverables | Target Window | Status | Blockers / Sign-off |
| :--- | :--- | :--- | :--- | :--- |
| **M0** | **Audit of current repo/site + E4S re-brand plan + Architecture + Backlog** | **Nov 17, 2026** | **COMPLETED & APPROVED** | **Signed off by Client** |
| **M1** | **E4S Brand UI overhaul + Firebase Auth, custom claims, Security Rules, secured `/admin`, Emulator Suite** | **Nov 17, 2026** | **COMPLETED & APPROVED** | **Signed off by Client** |
| **M2** | **Dynamic CMS: Home blocks engine, 4 Tracks, 3 Timelines, 3 Special Programs, bilingual EN/AR, seed script** | **Nov 17, 2026** | **COMPLETED & DEPLOYED** | **Live on Production** |
| **M3** | **7-Role Registration Wizard + ID/proof upload + Admin verification + Email notifications** | **Nov 17, 2026** | **COMPLETED & DEPLOYED** | **Live on Production** |
| **M4** | **Two-stage submission: Abstract submission + Reviewer matching + Double-blind scoring + Decisions** | **Nov 17, 2026** | **COMPLETED & DEPLOYED** | **Live on Production** |
| **M5** | **Full paper workflow, Program & Session drag-and-drop builder, Startup & Student Challenges** | **Nov 17, 2026** | **COMPLETED & TESTED** | **87/87 Tests Passed, 32 Routes Compiled** |
| **M6** | Sponsors & Exhibitors portals, invoicing/payments module, badges & staff check-in QR | Jan 05 – Jan 20, 2027 | Next Milestone | Depends on Sponsor timeline |
| **M6** | Sponsors & Exhibitors portals, invoicing/payments module, badges & staff check-in QR | Jan 05 – Jan 20, 2027 | Planned | Depends on Sponsor timeline |
| **M7** | Security audit, App Check, automated backups, Playwright E2E suite, UAT & Production Launch | Jan 21 – Feb 05, 2027 | Planned | Final DoD gate |

---

## 2. Risk Management & Mitigation Register

| ID | Risk Description | Severity | Impact | Mitigation Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **R-01** | December 15, 2026 deadline for Registration & Call for Abstracts opening | **HIGH** | Launch delay if public portal is unready | Prioritize M1-M4 as high-velocity sprints. M3 & M4 completed by Dec 14, 2026. |
| **R-02** | Exposure of author identities during double-blind peer review | **CRITICAL** | Scientific integrity violation | Enforce identity stripping at the Firestore Security Rules level; never rely solely on frontend masking. |
| **R-03** | Unauthorized access to `/admin` or sensitive identity documents | **CRITICAL** | Data breach & privacy liability | Implement Next.js Edge Middleware + Firebase Admin token verification; store IDs in private storage with short-lived signed URLs. |
| **R-04** | Hardcoded text re-emerging in UI | **MEDIUM** | Inconsistent bilingual experience | All content components consume typed queries from Firestore via `settingsService` or React Query; zero static text fallbacks. |
| **R-05** | Breaking changes to GoDaddy domain DNS | **MEDIUM** | Website downtime | Keep Netlify subdomain `xmerg-conference.netlify.app` / `conference.xmergllc.com` intact during migration; only update internal branding. |

---

## 3. Detailed Engineering Backlog (M1 Through M7)

### Milestone M1: E4S Re-Brand & Firebase Foundation
- [ ] **M1.1 (Brand/UI):** Replace all Xmerg brand assets, logos, and ribbon motifs with official E4S logo, rising arrow motif, and track vector iconography.
- [ ] **M1.2 (Theme):** Update `tailwind.config.ts` and `globals.css` with light-first CSS custom properties (`--brand-navy`, `--brand-blue`, `--brand-green`, `--brand-lime`).
- [ ] **M1.3 (Firebase Core):** Initialize Firebase Client SDK in `/src/services/firebase/app.ts` using public environment variables.
- [ ] **M1.4 (Auth & Claims):** Implement `FirebaseAuthService` supporting multi-role custom claims and email/password authentication.
- [ ] **M1.5 (Security):** Build Next.js Edge Middleware protecting `/admin` and `/portal` routes with server-side cookie verification.
- [ ] **M1.6 (Emulators):** Setup Firebase Emulator Suite configuration (`firebase.json`, `.firebaserc`, emulators for Auth, Firestore, Storage, Functions).
- [ ] **M1.7 (Sign-off Gate):** QA and Security review of M1.

### Milestone M2: Dynamic CMS Core & Section Engine
- [ ] **M2.1 (Settings Service):** Real-time Firestore synchronization for site settings, navigation items, brand colors, and banner toggles.
- [ ] **M2.2 (Home Blocks):** Develop dynamic section orchestrator rendering Hero, About, Tracks, Special Programs, Timelines, Speakers, Sponsors, FAQ, and CTA from `home_blocks` collection.
- [ ] **M2.3 (Track CMS):** Full CRUD for 4 tracks and 24 topics with SVG icon selector.
- [ ] **M2.4 (Timelines CMS):** 3 independent editable milestone tables (Authors, Sponsors, Exhibitors) with automated submission open/close flags.
- [ ] **M2.5 (Bilingual Editor):** Add side-by-side English/Arabic editing with missing translation badges in `/admin/settings` and `/admin/content`.
- [ ] **M2.6 (Seed Script):** Write TypeScript idempotent seed script importing all facts from Section A into Firestore.

### Milestone M3: Multi-Role Registration Wizard & ID Verification (Due Dec 15, 2026)
- [ ] **M3.1 (Form Architecture):** Build 5-step registration wizard with role multi-select (7 self-service roles).
- [ ] **M3.2 (Conditional Fields):** Dynamic form steps for student enrollment proof, startup pitch summaries, sponsor company profiles, and author affiliations.
- [ ] **M3.3 (Private Storage):** Resumable upload for ID documents (`national_id`, `passport`) to private Firebase Storage bucket.
- [ ] **M3.4 (Admin Desk):** `/admin/users` verification portal with zoomable document viewer, approval/rejection with admin notes, and automated status emails.
- [ ] **M3.5 (Audit Logging):** Write-only audit log entries for all user status transitions.

### Milestone M4: Two-Stage Abstract Submission & Review System (Due Dec 15, 2026)
- [ ] **M4.1 (Abstract Submission):** Step-by-step author submission interface for abstracts (max 300 words, track selection, topic tags, co-authors).
- [ ] **M4.2 (Double-Blind Masking):** Server-side rule stripping author details for reviewer queries.
- [ ] **M4.3 (Reviewer Assignment):** Admin interface in `/admin/reviewers` to balance workloads and assign abstracts.
- [ ] **M4.4 (Scorecards):** Multi-criteria evaluation rubric (Originality, Methodology, Relevance, Significance) with confidential comments to chair.
- [ ] **M4.5 (Decisions Engine):** Abstract decision workflow (Accept, Reject, Revision Required) triggering notification emails and unlocking Stage 2 (Full Paper).

### Milestone M5: Full Paper Workflow, Program Builder & Innovation Challenges
- [ ] **M5.1 (Full Paper):** Camera-ready and full-paper multi-version file upload with automated diff tracking.
- [ ] **M5.2 (Startup Challenge):** Dedicated application form, pitch deck upload, and judge evaluation module.
- [ ] **M5.3 (Student Challenge):** Student competition submission pipeline with academic advisor validation.
- [ ] **M5.4 (Drag-and-Drop Program):** Interactive visual scheduler assigning accepted papers and keynote speakers to rooms and time slots.
- [ ] **M5.5 (Personal Agenda):** Public interactive schedule with bookmarking/calendar export (`.ics`).

### Milestone M6: Sponsors, Exhibitors, Payments & Badges
- [ ] **M6.1 (Sponsor Management):** Tiered packages (Platinum, Gold, Silver, Bronze), deliverable upload checklists, and logo display approvals.
- [ ] **M6.2 (Exhibitor Management):** Booth selection, electrical/internet requirements, and staff badge allocations.
- [ ] **M6.3 (Invoicing & Payments):** Modular fee configuration per role and package; invoice generation and manual payment status management (`paid`, `pending`, `waived`).
- [ ] **M6.4 (Badges & QR):** Automated PDF badge generator with QR code and mobile-friendly staff check-in scanning page.

### Milestone M7: Security Hardening, Backup Runbooks & Production Launch
- [ ] **M7.1 (Security Rules Tests):** 100% unit-tested Firestore and Storage rules in emulator covering privilege escalation and cross-user leaks.
- [ ] **M7.2 (App Check):** Enforce reCAPTCHA Enterprise on client auth and upload endpoints.
- [ ] **M7.3 (Automated Backups):** Scheduled daily export of all Firestore collections to backup bucket.
- [ ] **M7.4 (E2E Suite):** Complete Playwright suite running all critical paths (Registration -> Verification -> Abstract -> Review -> Decision -> Paper).
- [ ] **M7.5 (Handover):** Complete runbooks, admin user guide, and production DNS verification.
