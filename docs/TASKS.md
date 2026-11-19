# E4S International Conference 2027 — Engineering Task Board
**Current Milestone:** Milestone G0 (Complete Architecture Audit, Zero-Mock Inventory, Monorepo Plan & Design Freeze)  
**Status Key:** `TODO` | `IN_PROGRESS` | `REVIEW` | `DONE` | `BLOCKED`  

---

## Milestone G0: Architecture Audit, Zero-Mock Inventory & Team Distribution (ACTIVE)

| Task ID | Stream / Role | Scope & Deliverable | Owner | Dependencies | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **G0-T01** | `architect` | Full Mock Data & State Inventory | Architect | None | `DONE` | Catalog 100% of mock data sources, localStorages, and fake accounts |
| **G0-T02** | `architect` | Route Map & Admin/Public Coupling Audit | Architect | None | `DONE` | Complete route audit, bundle leak analysis, and monorepo split specification |
| **G0-T03** | `security` | 4-Layer Permission Matrix & Gap Analysis | Security | G0-T01 | `DONE` | Formulate role x module x action matrix and identify rule/claim gaps |
| **G0-T04** | `designer` | Frozen Visual Design Baseline Audit | UX Designer | None | `DONE` | Document baseline tokens, color palettes, responsive states, and freeze rules |
| **G0-T05** | `devops` | Monorepo Split Plan & CI Guard Architecture | DevOps | G0-T02 | `DONE` | Monorepo directory map, CI mock-guard, and bundle isolation check |
| **G0-T06** | `qa` | Automated Test Plan & Emulator Strategy | QA Lead | G0-T03 | `DONE` | Strategy for emulator-based integration tests, rules verification, and E2E |
| **G0-T07** | `backend` | Target Firestore Schema & Cloud Functions Spec | Backend | G0-T01, G0-T03 | `DONE` | Schema paths, indexes, and Cloud Function triggers mapped out |
| **G0-T08** | `frontend_a` | Public Site Live Data & SSR/ISR Architecture | Frontend A | G0-T02 | `DONE` | Strategy for Firestore-backed public rendering with zero layout shift |
| **G0-T09** | `frontend_b` | Participant Portals Gating & Verification Flow | Frontend B | G0-T03 | `DONE` | Flowchart for 7 participant roles, ID verification, and submission unlocks |
| **G0-T10** | `admin_cms` | Admin Console Modularization & Media Library | Admin/CMS | G0-T02 | `DONE` | Spec for 13 admin modules with live aggregation and audit logging |
| **G0-T11** | `l10n` | Bilingual Dictionary & RTL Governance Audit | L10n | None | `DONE` | Audit all EN/AR dictionaries for 100% parity and zero hardcoded text |
| **G0-T12** | `coordinator`| Milestone G0 Master Audit Report & Sign-Off | Orchestrator | All G0 tasks | `DONE` | Comprehensive G0 Audit Report presented to client for G1 Go-Ahead |

---

## Milestone G1: Monorepo Foundation, Firebase Emulator & Isolated Admin Console
*Scope: Monorepo split (`apps/web`, `apps/admin`, `packages/*`), Firebase Emulator Suite, Auth with custom claims, deny-by-default rules, isolated admin application.*

## Milestone G2: CMS Core & Public Site on Live Data
*Scope: Server-side rendering (SSR/ISR) with on-demand revalidation, seed script with official conference facts, dynamic home blocks.*

## Milestone G3: Multi-Role Registration, ID Verification & Delegate Portals
*Scope: 7 self-service roles, secure ID upload to Firebase Storage, admin verification desk, gated author portal.*

## Milestone G4: Abstracts, Manuscripts, Double-Blind Peer Review & Feedback
*Scope: Two-stage submission workflow, double-blind author masking enforced by rules/functions, rubric scoring, editorial decisions.*

## Milestone G5: Sponsors, Exhibitors, Challenges, Program Schedule & QR Badges
*Scope: Sponsor tiers and invoicing, innovation challenge judging, 2-day conference program with .ics export, verifiable QR passes.*

## Milestone G6: Hardening, Security Review, Performance & Staging UAT
*Scope: App Check enforcement, MFA for administrators, rate limiting, Lighthouse >= 95, backup jobs, staging verification.*

## Milestone G7: Production Release & Handover
*Scope: Final production deployment, zero-mock CI verification, runbook handover, documentation.*

---

| Task ID | Title & Scope | Owner | Dependencies | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **M7-T01** | Firestore & Storage Security Rules Hardening | `security` | None | `DONE` | `firestore.rules` & `storage.rules` updated with strict deny-by-default, blind review protection, and storage quotas |
| **M7-T02** | Firebase App Check Runtime Integration | `security` | None | `DONE` | `src/services/firebase/appCheck.ts` with reCAPTCHA v3 & debug token fallback |
| **M7-T03** | Input Sanitization & Anti-Abuse Rate Limiter | `security` | None | `DONE` | `src/utils/security.ts` with XSS stripping, upload MIME validation, and sliding window rate limiter |
| **M7-T04** | Administrative Operations Guide | `content_docs`| All modules | `DONE` | `docs/ADMIN_GUIDE.md` comprehensive user manual for NC A&T organizing committee |
| **M7-T05** | DevOps & Disaster Recovery Runbook | `devops` | All modules | `DONE` | `docs/RUNBOOK.md` detailing backups, environment variables, and Netlify deployment pipeline |
| **M7-T06** | Complete Production README Update | `content_docs`| All modules | `DONE` | `README.md` completely rebranded and documented for E4S International Conference 2027 |
| **M7-T07** | Automated E2E Lifecycle Simulation & Suite 11 | `qa` | All modules | `DONE` | `scripts/test-conference-flows.ts` Suite 11 passing: 126/126 total tests passing (100% success rate) |

---

## Milestone M6: Sponsors, Exhibitors, Invoicing & QR Accreditation Badges

| Task ID | Title & Scope | Owner | Dependencies | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **M6-T01** | Publish Sponsor, Invoicing & Badge Contracts | `architect` | None | `DONE` | `src/contracts/sponsors.ts` & `src/contracts/badges.ts` defining tiers, booths, invoices, and QR token payloads |
| **M6-T02** | Sponsors & Exhibitors Backend Service | `backend` | M6-T01 | `DONE` | `src/services/sponsorService.ts` with tier config, inquiry submission, and booth reservation |
| **M6-T03** | Invoicing & Payment Billing Service | `backend` | M6-T01 | `DONE` | `src/services/invoiceService.ts` with tax calculation, automatic invoice numbering, and wire/stripe status tracking |
| **M6-T04** | Digital Badges & On-Site Check-In Service | `backend` | M6-T01 | `DONE` | `src/services/badgeService.ts` with QR generation, scan validation, gate check-in, and duplicate warning detection |
| **M6-T05** | Public Sponsorship Packages & Expo UI | `frontend` | M6-T02 | `DONE` | `src/app/sponsors/page.tsx` with confirmed partner showcase, tier comparison, booth specs, and live inquiry modal |
| **M6-T06** | Digital Pass & Verifiable Attendance Certificate | `frontend` | M6-T04 | `DONE` | `src/app/portal/badge/page.tsx` re-branded to E4S 2027 with dynamic SVG QR code and print optimization |
| **M6-T07** | Sponsor & Exhibitor Company Portal | `frontend` | M6-T02, M6-T03 | `DONE` | `src/app/portal/sponsor/page.tsx` for branding asset uploads, booth specs, delegate badges, and billing |
| **M6-T08** | Admin Sponsors & Invoicing Management Desk | `admin_cms` | M6-T02, M6-T03 | `DONE` | `src/app/admin/sponsors/page.tsx` with partner approvals, invoice generation, payment records, and booth allocator |
| **M6-T09** | Admin On-Site Accreditation & Gate Scanner | `admin_cms` | M6-T04 | `DONE` | `src/app/admin/checkin/page.tsx` with live attendee search, QR scanning, duplicate check detection, and badge print preview |
| **M6-T10** | Automated Sponsors, Invoicing & QR Pass Tests | `qa` | All M6 tasks | `DONE` | `scripts/test-conference-flows.ts` Suite 10 passing with 24 assertions: 111/111 total tests passing |

---

## Milestone M5: Program Builder, iCalendar & Innovation Challenges

| Task ID | Title & Scope | Owner | Dependencies | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **M5-T01** | Publish Program & Innovation Challenge Contracts | `architect` | None | `DONE` | `src/contracts/program.ts` defining halls, sessions, RFC 5545 .ics generation, and challenge rubrics |
| **M5-T02** | Conference Program & Session Slotting Service | `backend` | M5-T01 | `DONE` | `src/services/programService.ts` with session CRUD, paper-to-session assignment, and .ics export |
| **M5-T03** | Startup & Student Innovation Challenges Service | `backend` | M5-T01 | `DONE` | `src/services/challengesService.ts` with multi-tier rubric scoring and weighted calculations (0-100) |
| **M5-T04** | Public 2-Day Interactive Schedule & iCal UI | `frontend` | M5-T02 | `DONE` | `src/app/schedule/page.tsx` for June 15-16, 2027 with track filters, paper slots, and 1-click .ics download |
| **M5-T05** | Admin Program Schedule & Hall Allocator | `admin_cms` | M5-T02 | `DONE` | `src/app/admin/program/page.tsx` with Day 1 & Day 2 slotting, hall capacities, and paper assignment drawer |
| **M5-T06** | Admin Innovation Challenges & Competitions Desk | `admin_cms` | M5-T03 | `DONE` | `src/app/admin/challenges/page.tsx` with startup deck evaluations, student poster scoring, and finalist shortlisting |
| **M5-T07** | Automated Program & Innovation Challenge Tests | `qa` | All M5 tasks | `DONE` | `scripts/test-conference-flows.ts` Suite 9 passing with 16 assertions: 87/87 tests passing total |

---

## Milestone M4: Two-Stage Submission & Double-Blind Review Engine

| Task ID | Title & Scope | Owner | Dependencies | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **M4-T01** | Publish Two-Stage Submission Contracts | `architect` | None | `DONE` | `src/contracts/submissions.ts` defining stages, 5-criteria rubric, COI checks, and blinded views |
| **M4-T02** | Two-Stage Lifecycle & COI Backend Service | `backend` | M4-T01 | `DONE` | `src/services/paperService.ts` with `submitAbstract`, `submitFullPaper`, `submitCameraReady`, `issueEditorialDecision` |
| **M4-T03** | Double-Blind Rubric Review Service | `backend` | M4-T01 | `DONE` | `src/services/reviewService.ts` with weighted 0-100% calculation and blinded author masking |
| **M4-T04** | Author Stage 1 Abstract Submission UI | `frontend` | M4-T01, M4-T02 | `DONE` | `src/app/portal/submissions/new/page.tsx` with live word counter (<= 300 words), 4 E4S tracks, topics, and declarations |
| **M4-T05** | Author 3-Stage Submission Tracker UI | `frontend` | M4-T02, M4-T03 | `DONE` | `src/app/portal/submissions/[id]/page.tsx` with gated Stage 2 full paper upload & Stage 3 camera-ready upload |
| **M4-T06** | Admin Editorial Desk & COI Allocation | `admin_cms` | M4-T02 | `DONE` | `src/app/admin/papers/page.tsx` with track/stage filters and real-time conflict-of-interest alerts |
| **M4-T07** | Editorial Decision Center & Email Dispatch | `admin_cms` | M4-T02 | `DONE` | `src/app/admin/papers/[id]/page.tsx` with one-click decisions and templated email notification |
| **M4-T08** | Automated Two-Stage Test Suite | `qa` | All M4 tasks | `DONE` | `scripts/test-conference-flows.ts` Suite 8 with 27 assertions: 71/71 tests passing |

---

## Milestone M3: Multi-Role Registration Wizard & ID Verification

| Task ID | Title & Scope | Owner | Dependencies | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **M3-T01** | Multi-Role Registration Schema & Profile Contracts | `architect` | None | `DONE` | Extended `src/types/user.ts` & `src/contracts/user.ts` with `roles: UserRole[]` and profile extensions |
| **M3-T02** | 5-Step E4S Registration Wizard UI | `frontend` | M3-T01 | `DONE` | `src/app/register/page.tsx` with 7 self-registration cards, attendance mode, student/startup dynamic fields |
| **M3-T03** | Admin Identity Verification Desk Upgrade | `admin_cms` | M3-T01 | `DONE` | `src/app/admin/users/page.tsx` with multi-role filters, document preview, and approval workflows |
| **M3-T04** | Registration & Role Verification Test Suite | `qa` | M3-T01, M3-T02 | `DONE` | Automated Suite 7 verifying multi-role assignment and student challenge credential verification |

---

## Milestone M2: Dynamic CMS Core & Section Engine

| Task ID | Title & Scope | Owner | Dependencies | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **M2-T01** | Publish CMS & Section Contracts | `architect` | None | `DONE` | `src/contracts/cms.ts` defining `HomeBlock`, `DEFAULT_HOME_BLOCKS`, `SpecialProgramContract` |
| **M2-T02** | Firestore Home Blocks Service | `backend` | M2-T01 | `DONE` | `src/services/firebase/homeBlocksService.ts` with reordering, visibility toggle, caching and seed defaults |
| **M2-T03** | Admin Home Blocks Manager UI | `admin_cms` | M2-T02 | `DONE` | `src/app/admin/content/page.tsx` with up/down reorder, visibility toggles, inline bilingual copy editing, and live preview |
| **M2-T04** | Dynamic Home Blocks Page Wiring | `frontend` | M2-T02 | `DONE` | `src/app/page.tsx` dynamically renders enabled blocks in user-specified order with zero SSR layout shift |
| **M2-T05** | Special Programs & Innovation Challenges Component | `frontend` | M2-T01 | `DONE` | `src/components/home/SpecialProgramsSection.tsx` rendering International Research, Startup, and Student challenges |
| **M2-T06** | Section A Facts Master Seed Script | `backend` | M2-T01 | `DONE` | `scripts/seed-e4s-facts.ts` populating Firestore with all 4 tracks, 24 topics, 3 timelines, 3 programs |
| **M2-T07** | Theme & Visual Aesthetic Restoration | `designer` | None | `DONE` | Restored original dark futuristic theme, neon lime/emerald accents, glowing cards, and dark default mode per user request |
| **M2-T08** | Full Platform Verification & Automated Tests | `qa` | All M2 tasks | `DONE` | 39/39 tests passed, 31/31 routes compiled, 0 type errors |

---

## Milestone M1: E4S Re-Brand & Firebase Foundation

| Task ID | Title & Scope | Owner | Dependencies | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **M1-T01** | Publish Shared Contracts & Types for M1 | `architect` | None | `DONE` | Full TypeScript contracts in `src/contracts/` for user, roles, auth, config, and rules |
| **M1-T02** | E4S Brand Identity & Vector Design System | `designer` | M1-T01 | `DONE` | Pure SVG E4S Logo, 4 Track SVGs (Energy, Engineering, Environment, Sustainability), rising arrow motif, light-first CSS custom properties |
| **M1-T03** | E4S Full Localization Dictionary (EN & AR) | `l10n` | M1-T01 | `DONE` | Complete removal of Xmerg/2026 strings; 100% parity for E4S conference facts, North Carolina A&T State University, and June 15-16, 2027 |
| **M1-T04** | Firebase Client & Admin SDK Foundation | `backend` | M1-T01 | `DONE` | Firebase client initialization with public env vars; Firebase Auth service with multi-role claims structure |
| **M1-T05** | Next.js Edge Middleware & Secured `/admin` Gate | `security` | M1-T04 | `DONE` | Server-side token/cookie verification on `/admin` and `/portal`; rejection of unauthorized requests |
| **M1-T06** | Deny-by-Default Firestore & Storage Security Rules | `security` | M1-T01 | `DONE` | `firestore.rules` and `storage.rules` with RBAC checks, private ID paths, and double-blind masking |
| **M1-T07** | E4S UI Core Wiring (Navbar, Footer, Hero) | `frontend` | M1-T02, M1-T03 | `DONE` | Re-branded header with E4S logo, light-first styling, updated hero with North Carolina A&T host & June 2027 dates |
| **M1-T08** | Firebase Emulator Suite & CI Environment Config | `devops` | M1-T04 | `DONE` | `firebase.json` emulator configuration for Auth, Firestore, Storage, Functions; CI workflow |
| **M1-T09** | Automated Security Rules & Flow Test Suite | `qa` | M1-T05, M1-T06 | `DONE` | Emulator-ready rules tests and TypeScript flow tests validating role escalation denial |
| **M1-T10** | README & M1 Verification Runbook | `writer` | M1-T07, M1-T08 | `DONE` | Clear developer documentation, emulator setup guide, and manual verification steps |
| **M1-T11** | Code Quality, Duplication & Security Audit | `reviewer` | All M1 tasks | `DONE` | Zero TypeScript errors, zero lint warnings, complete dead code elimination |
| **M1-T12** | Milestone M1 Integration & Verification Sign-Off | `coordinator`| All M1 tasks | `DONE` | Orchestrator integration report, green build, manual demo steps |
