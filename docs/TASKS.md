# E4S International Conference 2027 — Engineering Task Board
**Current Milestone:** Milestone M1 (E4S Re-Brand & Firebase Foundation)  
**Status Key:** `TODO` | `IN_PROGRESS` | `REVIEW` | `DONE` | `BLOCKED`  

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
