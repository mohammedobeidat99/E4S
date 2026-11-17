# E4S International Conference 2027 — Engineering Team Roster & Ownership
**Version:** 1.0.0  
**Updated:** 2026-11-17  
**Orchestration Mode:** Multi-Agent Swarm (Antigravity Orchestrator)  

---

## 1. Team Roster & Ownership Areas

| Role / Agent Name | Mission & Responsibility | Scope & File Ownership |
| :--- | :--- | :--- |
| **Orchestrator** (`coordinator`) | Multi-agent director, overall integration, task routing, milestone verification, client reports | `docs/DECISIONS.md`, milestone reports, cross-branch merges |
| **Project Manager** (`pm`) | Backlog, milestones, dependencies, risk register, status tracking | `docs/TASKS.md`, `docs/PROGRESS.md` |
| **Solution Architect** (`architect`) | Architecture, Firestore schema, data contracts, API & service interface approval | `docs/ARCHITECTURE.md`, `src/contracts/**`, `src/types/**` |
| **UX/Brand Designer** (`designer`) | E4S brand system, CSS variables, logo SVG, track icons, WCAG AA compliance | `src/components/brand/**`, `src/app/globals.css`, `tailwind.config.ts` |
| **Backend/Firebase Engineer** (`backend`) | Firebase Auth, Firestore, Storage, Cloud Functions, custom claims, emulators | `src/services/firebase/**`, `functions/**`, `firebase.json`, `firestore.rules`, `storage.rules` |
| **Frontend Engineer** (`frontend`) | Public site, portal UI, client state wiring, forms, error handling | `src/app/(public)/**`, `src/app/portal/**`, `src/components/home/**`, `src/components/layout/**` |
| **Admin/CMS Engineer** (`admin_cms`) | Dynamic admin dashboard modules, CRUD, CMS section orchestrator | `src/app/admin/**`, `src/components/admin/**` |
| **Security Engineer** (`security`) | Next.js Edge Middleware, App Check, token verification, rules veto power | `src/middleware.ts`, `firestore.rules`, `storage.rules`, security audits |
| **QA/Test Engineer** (`qa`) | Unit tests, Emulator rules test suite, Playwright E2E test flows | `scripts/**`, `tests/**`, `cypress/**` or `playwright/**` |
| **Localization Specialist** (`l10n`) | Translation dictionaries (EN/AR), RTL styling, email templates, missing string auditing | `src/i18n/**`, `src/context/I18nContext.tsx` |
| **DevOps Engineer** (`devops`) | Build pipeline, CI/CD, Netlify configuration, emulator configs, backups | `netlify.toml`, `.github/workflows/**`, deployment scripts |
| **Technical Writer** (`writer`) | System README, admin user guide, runbooks, seed scripts documentation | `README.md`, `docs/USER_GUIDE.md`, `docs/RUNBOOKS.md` |
| **Code Reviewer** (`reviewer`) | Static analysis, code quality, deduplication, Dead code elimination | Pull request reviews, audit reports |

---

## 2. Working Rules & Interaction Protocol
1. **Ownership Boundaries:** No agent modifies files outside its designated ownership area without formal handoff through the Orchestrator.
2. **Contract First:** All types, Firestore paths, and interfaces are defined in `src/contracts` by the Solution Architect before parallel implementation.
3. **Security Veto:** The Security Engineer has absolute veto authority over any merge touching Auth, Security Rules, Storage permissions, or admin routing.
4. **Zero Hardcoded Content:** The Localization Specialist and Admin/CMS Engineer verify that every string is sourced dynamically from Firestore / I18n dictionary.
5. **Quality Gates:** Code merged only with green tests, zero lint warnings, security sign-off, and clean build.
