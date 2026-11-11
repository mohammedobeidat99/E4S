# Xmerg Conference — 1st Edition Web Platform
> **Tagline**: *"Innovations Start Here"*  
> **Dates**: October 18 – 20, 2026  
> **Venue**: King Hussein Cultural Center & Royal Convention Hall, Amman, Jordan  
> **Tracks**: AIAS, NDNC, ECPS, CESC  
> **Secretariat**: `secretariat@xmerg.org`  

A production-grade, bilingual (Arabic RTL + English LTR) conference management web application built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **TanStack Query & Table**, **Framer Motion**, and **Recharts**.

---

## 🚀 Key Features & Architectural Modules

### 1. Brand Identity & Visual Language
* Derived directly from `xmerg_logo.jpg`:
  * **Deep Ink Void**: `#040718`, Surface `#0B1224`, Raised `#121B33`.
  * **Primary Accent (Lime)**: `#9BD13A` (hover `#A8E043`).
  * **Secondary Accent (Emerald)**: `#1FA37A`.
  * **Gradient Accent**: `linear-gradient(135deg, #9BD13A 0%, #1FA37A 100%)` reserved for the brand mark, hero accent lines, progress meters, and primary CTAs.
  * **Typography**: Geometric display grotesque (**Sora** / **Cairo** for Arabic) and clean UI sans (**IBM Plex Sans** / **IBM Plex Sans Arabic**).
  * **Interactive SVG Ribbon Motif**: Atmospheric flowing ribbon strands representing emergence and cross-disciplinary innovation.

### 2. Public Marketing Website
* **Home (`/`)**: Asymmetrical editorial hero with live 4-digit countdown clock, 1st Edition badge, conference tracks spotlight, keynote speakers preview, key dates timeline, ecosystem sponsors, and FAQ.
* **Call for Papers (`/call-for-papers`)**: Technical tracks breakdown, formatting rules, and direct template downloads (.docx and LaTeX .zip).
* **Schedule & Program (`/schedule`)**: Day 1, Day 2, and Day 3 tabs with track filtering and session slot details.
* **Speakers Directory (`/speakers`)**: Keynote faculty with interactive biography and talk abstract drawers.
* **Venue & Travel (`/venue`)**: Directions, airport transit from Queen Alia Airport (AMM), hotel delegate discounts, and consular visa guidance.
* **Sponsors (`/sponsors`)**: Tiered sponsorship packages (Diamond, Platinum, Gold) and inquiry form.
* **About & Governance (`/about`)**: Steering committee and scientific integrity pledge.
* **Secretariat Contact (`/contact`)**: Inquiries form with automated categorization.
* **Legal**: Privacy Policy (`/privacy`) and Terms of Submission (`/terms`).

### 3. Auth & Multi-Step Registration Wizard
* **6-Step Registration Flow (`/register`)**:
  1. *Account*: Email, password strength meter, confirm password.
  2. *Personal Info*: Legal name, Arabic name, gender, DOB, nationality, country of residence, city, phone with country code.
  3. *Professional Info*: Title (Dr./Prof./Eng./Mr./Ms.), institution, department, position, degree, ORCID, LinkedIn, participation type.
  4. *Identity Verification*: Document type (National ID or Passport), document number, expiry date, drag-and-drop file upload with preview (JPG/PNG/PDF max 5MB).
  5. *Consent*: Terms, privacy policy, and data-processing consent checkboxes.
  6. *Review & Confirm*: Summary cards with per-section edit buttons.
* **Autosave**: Progress is autosaved in `localStorage`.
* **Instant Demo Accounts**: One-click quick login for testing:
  * **Author**: `author@demo.com`
  * **Reviewer**: `reviewer@demo.com`
  * **Admin Desk**: `admin@demo.com`

### 4. Author & Attendee Portal (`/portal`)
* **Overview (`/portal`)**: Account status card (`approved` | `pending_verification` | `needs_correction` | `rejected`), next steps checklist, and notifications.
* **Profile (`/portal/profile`)**: Update profile data with re-verification safeguards.
* **My Submissions (`/portal/submissions`)**: List of papers with status badges.
* **New Submission (`/portal/submissions/new`)**: Gated to approved users; live abstract word counter, keywords chips, dynamic co-authors rows, paper upload (max 10MB), and originality declaration.
* **Paper Details (`/portal/submissions/[id]`)**: Visual status stepper pipeline, version history with downloads, peer-review evaluation reports (when published by track chair), revision upload modal, and direct messaging with the secretariat.
* **Badge & Certificate (`/portal/badge`)**: Digital attendee pass with security QR code and official printable attendance certificate.

### 5. Admin & Reviewer Dashboard (`/admin`)
* **Overview (`/admin`)**: Real-time KPI cards, Recharts visualizations (Submissions by Track, Status Distribution, Registration Velocity), action tasks, and security audit feed.
* **Users & Verification (`/admin/users`)**: Data table with status/country filters, search, CSV export, and an interactive ID document viewer (zoom, rotate, download) with Approve, Reject, and Request Correction actions.
* **Papers & Review Hub (`/admin/papers`)**: Papers table, blind review mode toggle, and reviewer assignment modal.
* **Paper Review Workspace (`/admin/papers/[id]`)**: Detailed scoring criteria (1-5 across originality, methodology, relevance, clarity), overall recommendation, comments to author, confidential comments to chair, and feedback publish toggle.
* **Reviewers Pool (`/admin/reviewers`)**: Workload tracker and invitations.
* **Program Manager (`/admin/program`)**: Session slotting and room allocation.
* **Communications (`/admin/communications`)**: Transactional email templates editor and broadcast announcer.
* **Audit Log (`/admin/audit`)**: Immutable security action ledger.
* **Settings (`/admin/settings`)**: Submission gates, deadlines, and upload limits.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 14+ (App Router) |
| **Language** | TypeScript (strict mode) |
| **Styling** | Tailwind CSS + Custom Design Tokens |
| **Icons** | Lucide React |
| **Charts** | Recharts |
| **State & Cache** | TanStack Query + Context API |
| **Internationalization** | Dual LTR / RTL Custom Context (`dir="rtl"` / `dir="ltr"`) |

---

## 🔄 Firebase Ready Architecture

All data operations are decoupled through the service layer in `/src/services`:
* `authService.ts`: User session & authentication.
* `userService.ts`: Verification desk & user listings.
* `paperService.ts`: Submissions, status transitions, and versioning.
* `reviewService.ts`: Review scoring and assignments.
* `storageService.ts`: File uploads with size and MIME validation.
* `notificationService.ts`: In-app alerts & triggers.
* `auditService.ts`: Security action ledger.
* `settingsService.ts`: Operational gates and email templates.

To connect to live Firebase:
1. Populate `.env.local` with your Firebase project credentials.
2. Set `NEXT_PUBLIC_USE_FIREBASE=true`.
3. Consult `docs/FIREBASE_SCHEMA.md` for Firestore collection structures, Security Rules, Storage Rules, and Cloud Functions.

---

## 💻 Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build production bundle
npm run build

# Start production server
npm start
```
