# E4S International Conference 2027 Web Platform
> **Conference Name**: E4S International Conference 2027 (Energy, Engineering, and Environment for Sustainability)  
> **Host Institution**: North Carolina A&T State University (Greensboro, NC, USA)  
> **Tagline**: *"Ideas • Innovation • Impact"*  
> **Dates**: June 15 – 16, 2027 (2 Days)  
> **Venue**: Grand Ballroom & Technology Complex, North Carolina A&T State University  
> **Tracks (4 Tracks, 24 Topics)**: Energy, Engineering, Environment, Sustainability  
> **Secretariat Contact**: `secretariat@e4s-conference.org`  
> **Production URL**: `https://conference.xmergllc.com`

---

## 🚀 Platform Overview & Engineering Architecture

The **E4S 2027 Conference Platform** is a full-featured, bilingual (English LTR + Arabic RTL), production-grade conference management system built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and backed by **Google Firebase (Auth, Firestore, Cloud Storage, Edge Functions)**.

Everything on the website—content blocks, timelines, tracks, topics, special programs, paper submissions, review rubrics, schedule slotting, sponsors, and on-site gate check-ins—is manageable dynamically via the **Separated Admin Dashboard (`/admin`)** without code deployments.

---

## 🛠️ Core Capabilities Across Milestones (M0 – M7)

### 1. Dynamic CMS Core & Home Blocks Engine (M2)
- Reorder landing page sections dynamically via drag-and-drop or order arrows.
- Bilingual copy editing directly in the admin dashboard.
- Live visibility toggles for each block (Hero, Tracks, Keynotes, Special Programs, Timeline, Pricing, Venue).
- Master seed script (`scripts/seed-e4s-facts.ts`) populating all 4 tracks, 24 topics, 3 timelines, and 3 special programs.

### 2. Multi-Role 5-Step Registration Wizard (M3)
- 7 Self-Registration Roles: Delegate, Presenting Author, Peer Reviewer, Startup Founder, Student Competitor, Sponsor Rep, Exhibitor.
- 4 Admin-Assigned Roles: Track Chair, Organizing Committee, Gate Staff, Super Admin.
- Identity & Student Proof document verification desk (`/admin/users`) with audit logging.

### 3. Two-Stage Submission & Double-Blind Review Engine (M4)
- **Stage 1 (Abstract Submission)**: 300-word limit enforced, keyword indexing, and ethics declarations.
- **Double-Blind Review**: Strips primary author name, email, institution, and co-authors before reviewer access.
- **Conflict of Interest (COI)**: Prevents assigning reviewers sharing institutional affiliations or past co-authorship.
- **Stage 2 (Full Paper)**: Unlocked only after editorial acceptance of abstract; 5-criterion weighted rubric (0–100%).
- **Stage 3 (Camera-Ready)**: Unblinded final manuscript and signed copyright agreement upload.

### 4. Interactive Program Builder & Innovation Challenges (M5)
- **2-Day Official Schedule (June 15–16, 2027)** across 4 university halls.
- **1-Click iCalendar (.ics)**: RFC 5545 calendar export for individual sessions and the full program.
- **Startup Innovation Challenge**: 4-metric rubric scoring (Market Fit, Tech Innovation, Sustainability Impact, Team).
- **Student Innovation Challenge**: 4-metric rubric scoring (Academic Rigor, Creativity, Sustainability Solution, Presentation).

### 5. Sponsors, Exhibitors, Invoicing & Digital QR Passes (M6)
- **Tiered Sponsorships**: Diamond (\$25k), Platinum (\$15k), Gold (\$7.5k), Silver (\$3.5k), Academic Partner (\$1.5k).
- **Expo Booth Management**: Real-time booth reservation in Grand Ballroom & Innovation Pavilion.
- **Billing & Invoices**: Auto-generated `INV-2027-E4S-XXXX` invoices with tax calculations and payment tracking.
- **Verifiable Attendee Pass & Attendance Certificate (`/portal/badge`)**: Dynamic SVG QR code containing cryptographic verification token.
- **On-Site Gate Check-In Desk (`/admin/checkin`)**: Fast QR scanner with duplicate check-in warning detection.

### 6. Security Hardening & Automated Testing (M7)
- **Zero-Trust Rules**: Deny-by-default `firestore.rules` and `storage.rules`.
- **Input Sanitization**: Defense against XSS and script injections (`src/utils/security.ts`).
- **File Upload Protection**: MIME type validation and size limits.
- **126 Automated Tests (`scripts/test-conference-flows.ts`)**: 100% test pass rate covering RBAC, submissions, reviews, program slotting, and gate check-in.

---

## 🏃 Getting Started

### Local Setup
```bash
# Clone repository
git clone https://github.com/xmergllc/conference-website.git
cd "xmerg conference website"

# Install dependencies
npm install

# Run automated test suite (126 tests)
npm test

# Run development server
npm run dev
```

### Production Build
```bash
npm run build
```

---

## 📚 Documentation
- [Architecture Blueprint](file:///c:/Users/mobeidat/Desktop/xmerg%20conference%20website/docs/ARCHITECTURE.md)
- [Administrative Operations Guide](file:///c:/Users/mobeidat/Desktop/xmerg%20conference%20website/docs/ADMIN_GUIDE.md)
- [DevOps Runbook & Disaster Recovery](file:///c:/Users/mobeidat/Desktop/xmerg%20conference%20website/docs/RUNBOOK.md)
- [Engineering Task Board](file:///c:/Users/mobeidat/Desktop/xmerg%20conference%20website/docs/TASKS.md)
- [Project Progress & Milestones](file:///c:/Users/mobeidat/Desktop/xmerg%20conference%20website/docs/PROGRESS.md)
