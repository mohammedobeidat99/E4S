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
