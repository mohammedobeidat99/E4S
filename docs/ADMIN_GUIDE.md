# E4S International Conference 2027 — Administrative Operations & User Manual
**Host Institution:** North Carolina A&T State University (Greensboro, NC, USA)  
**Dates:** June 15–16, 2027  
**Platform URL:** `https://conference.xmergllc.com` | **Admin Portal:** `/admin`

---

## 1. Introduction & Access Control
The E4S Conference Platform is powered by Next.js, Firebase Auth & Firestore, featuring role-based access control (RBAC). The Separated Admin Dashboard (`/admin`) is gated by Next.js Edge Middleware and custom claims (`admin`, `administrator`, `super_admin`).

### Roles Summary
- **Primary Admin / General Chair:** Full access to all modules, financial invoices, editorial decisions, and system configuration.
- **Track Chair / Editor:** Access to assigned tracks in `/admin/papers`, reviewer allocation, and decision dispatch.
- **Gate Staff / Registration Desk:** Access to `/admin/checkin` for physical attendee check-in and badge printing.
- **Reviewer:** Dedicated double-blind portal at `/portal` (cannot access `/admin`).
- **Author / Delegate:** Self-service manuscript submission, schedule planner, and digital badge pass.

---

## 2. Dynamic CMS & Home Blocks Management (`/admin/content`)
All landing page sections are manageable dynamically without code deployments.

1. **Re-ordering Blocks:** Use the **Move Up (↑)** and **Move Down (↓)** controls on each card to change display order on the public home page.
2. **Visibility Toggle:** Click the green toggle button to instantly hide or show any section (Hero, Tracks, Keynotes, Special Programs, Timeline, Pricing, Venue).
3. **Bilingual Copy Editing:** Update English and Arabic titles and descriptions directly in the inline text inputs and click **Save Block Changes**.
4. **Special Programs & Competitions:** Configure the 3 primary programs:
   - International Research Program
   - Startup Innovation Challenge
   - Student Innovation Challenge

---

## 3. Two-Stage Peer Review & Editorial Workflow (`/admin/papers`)
The platform enforces a strict two-stage submission lifecycle:

### Stage 1: Abstract Submission (Opens Dec 15, 2026 — Deadline Feb 15, 2027)
- Abstracts are capped at **300 words** with automated client and server validation.
- Double-blind reviewer masking automatically strips primary author name, email, institution, and co-author names.
- Conflict of Interest (COI) engine alerts editors when an assigned reviewer shares an institution or co-authorship history with the author.

### Stage 2: Full Paper Review (Opens Feb 21, 2027 — Deadline Apr 1, 2027)
- Unlocked **only** after an editorial decision of `abstract_accepted` is issued.
- Authors upload blinded manuscripts (PDF, max 25 MB).
- Reviewers evaluate submissions using the 5-criterion weighted rubric:
  1. *Originality & Novelty* (20%)
  2. *Technical Quality & Methodology* (25%)
  3. *Relevance to E4S Tracks* (20%)
  4. *Clarity & Organization* (15%)
  5. *Sustainability Significance* (20%)
- Overall score synthesized on a **0–100% scale**.

### Stage 3: Camera-Ready & Copyright
- Authors submit final unblinded PDF and signed copyright release form before May 1, 2027.

---

## 4. Program Builder & Session Slotting (`/admin/program`)
1. **Conference Days:** Strictly configured for **June 15 (Day 1)** and **June 16 (Day 2), 2027**.
2. **Venue Halls:**
   - Grand Ballroom (Capacity: 850)
   - Hall 1: Clean Tech (Capacity: 320)
   - Hall 2: Sustainability Concourse (Capacity: 280)
   - Hall 3: Innovation Amphitheater (Capacity: 220)
3. **Slotting Accepted Papers:** Click **Assign Paper** on any technical session card, select an accepted camera-ready manuscript, and confirm slotting.
4. **Calendar Export:** Both individual sessions and full 2-day programs generate RFC 5545 `.ics` files compatible with Google Calendar, Microsoft Outlook, and Apple Calendar.

---

## 5. Innovation Challenges Desk (`/admin/challenges`)
1. **Startup Innovation Challenge:**
   - 4 Evaluation Criteria: Market Fit (25%), Tech Innovation (25%), Sustainability Impact (30%), Execution Capability (20%).
   - One-click pitch deck review and status advancement (`under_review` ➔ `shortlisted_finalist` ➔ `winner`).
2. **Student Innovation Challenge:**
   - 4 Evaluation Criteria: Academic Rigor (25%), Creativity (25%), Sustainability Solution (30%), Presentation (20%).
   - Student ID and university enrollment proof verification before entry shortlisting.

---

## 6. Sponsors, Exhibitors & Invoicing Desk (`/admin/sponsors`)
1. **Sponsorship Tiers:** Diamond (\$25k), Platinum (\$15k), Gold (\$7.5k), Silver (\$3.5k), Academic (\$1.5k).
2. **Inquiry Conversion:** Review inbound inquiries in the **Inquiries Tab** and click **Convert to Sponsor**.
3. **Invoice Issuance:** Click **Issue New Invoice**, enter organization billing details and line items. Generates an official `INV-2027-E4S-XXXX` invoice.
4. **Payment Recording:** When bank wire or corporate transfer is confirmed, click **Mark as Paid** to log reference number and audit trail.

---

## 7. On-Site Check-In & Accreditation Desk (`/admin/checkin`)
Operated at venue entrance gates during conference days (June 15–16, 2027):
1. **Gate Selector:** Choose operating station (e.g., Gate A - Main Concourse).
2. **QR Scanner / Pass Lookup:** Scan attendee physical/mobile QR pass or paste raw badge ID.
3. **Tamper-Proof Verification:** Validates `E4S-2027` cryptographic token payload.
4. **Duplicate Scan Alert:** If an attendee pass was already scanned, the desk displays an immediate visual warning and logs duplicate attempt timestamp.
5. **Badge Printing:** One-click badge preview and printer pass generation formatted for lanyard badges.
