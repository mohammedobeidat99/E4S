# E4S International Conference 2027 — Architecture Decision Records (ADR)
**Maintained by:** Orchestrator & Solution Architect  

---

## ADR-001: Milestone M0 Approval & Scope Sign-Off
* **Date:** 2026-11-17
* **Status:** Accepted
* **Decision:** Milestone M0 (Repository Audit, Brand Transition Plan, Target Firestore Architecture, and Engineering Backlog) is formally approved. Multi-agent execution model activated for Milestone M1.
* **Context:** The client approved the initial M0 audit and mandated parallel multi-agent execution governed by strict ownership, contract-first design, and wave-based delivery.

## ADR-002: Multi-Role Array & Token Custom Claims Architecture
* **Date:** 2026-11-17
* **Status:** Accepted
* **Decision:** Refactor `user.role` from a single string to `user.roles: UserRole[]` (e.g. `['author', 'reviewer', 'attendee']`). 
* **Reason:** In academic conferences, participants frequently serve as authors while simultaneously acting as reviewers and attendees. Enforcing a single role prevents reviewers from submitting papers or vice versa. Custom claims in Firebase Auth will hold `{ roles: string[], superAdmin: boolean }`.

## ADR-003: Pure SVG Vector Iconography & Elimination of Emojis
* **Date:** 2026-11-17
* **Status:** Accepted
* **Decision:** Replace all emojis (⚡, ⚙️, 🌎, 🍃, 📄, 🚀, 🏆) in the production UI with precision SVG vector components derived from the official E4S logo glyphs.
* **Reason:** Preserves corporate and academic prestige, guarantees crisp rendering on high-DPI displays and dark mode, and aligns with Section B of the client brief.

## ADR-004: Next.js Edge Middleware for Admin Gate
* **Date:** 2026-11-17
* **Status:** Accepted
* **Decision:** Guard `/admin` and `/portal` using server-side Next.js Edge Middleware (`src/middleware.ts`) inspecting the `__session` cookie.
* **Reason:** Client-side guards are trivial to bypass in browser developer tools. True security requires server-level rejection before HTML or client JS bundles are delivered.

## ADR-005: Milestone G0 Architecture & Monorepo Separation Strategy
* **Date:** 2026-11-18
* **Status:** Proposed for Client Approval
* **Context:** The client mandated absolute isolation of the Administrator area from public/user pages to ensure zero admin code or route leaks in the public bundle, while keeping the visual design 100% frozen.
* **Decision:**
  1. **Target Monorepo Structure:** 
     - `apps/web`: Public website and delegate portals (`/portal/*`) deployed to `conference.xmergllc.com`.
     - `apps/admin`: Standalone Admin Console deployed on its own origin (`admin.xmergllc.com`) with independent session cookie (`__admin_session`), dedicated MFA login, and zero public routes.
     - `packages/contracts`: Single source of truth for types, Zod schemas, permission matrix, and service interfaces.
     - `packages/firebase`: Shared Client/Admin SDK wrappers, security helpers, and App Check integration.
     - `packages/ui`: Shared visual component library with design tokens strictly frozen.
  2. **Single Next.js Route-Group Isolation Fallback:** If hosting single-origin constraints require it, strictly isolate into route groups `app/(public)`, `app/(portal)`, and `app/(admin)` with separate layout boundaries, separate middleware cookie checks, and automated CI AST checks (`npm run verify:bundle-isolation`) preventing any admin component import into public bundles.
  3. **Zero-Mock Policy:** Remove all mock data files (`mockData.ts`, in-memory caches, localStorage fallbacks) and replace them with real Firebase Firestore, Storage, Auth, and Functions. Retain a single deterministic seed script (`scripts/seed`) containing only verified E4S conference facts.
