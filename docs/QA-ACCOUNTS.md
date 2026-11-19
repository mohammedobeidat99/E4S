# QA Test Plan & Verification Matrix: Author and Speaker Accounts

**Date:** November 18, 2026  
**Test Cycle:** Milestone M8 — Identity Accreditation, Author & Speaker Lifecycle  
**Environment:** Firebase Staging / Local Dev Emulator (`http://localhost:3000`)  
**Data Policy:** Strictly fake test identities (`qa.author+01@e4stest.org`, `qa.speaker+01@e4stest.org`, etc.) and synthetic ID documents. Zero real people's data.

---

## 1. Executive Summary & Test Strategy

This document specifies the end-to-end verification plan, automated test suite, security boundary assessments, and pass/fail criteria for:
1. **Author Accounts:** Public self-registration, email verification gating, identity document inspection with zoom/rotate audit, editorial approval/rejection/correction flow, and abstract submission gating.
2. **Speaker Accounts:** Admin-only creation/invitation, exclusion from public registration, profile completion with editorial review (draft -> published), and multi-role permission unions.
3. **Cross-Cutting Vectors:** Security injection/escalation attempts, private storage paths, rate limiting, responsive viewports (`360x640`, `375x812`, `768x1024`, `1280x800`), localization (EN/AR), and accessibility.

---

## 2. Test Case Matrix

### Part A: Author Account Tests

| ID | Scenario | Steps | Expected Result | Actual Result | Status | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-AUTH-A1-01` | **Author Happy Path (Desktop 1280×800)** | 1. Navigate to `/register`<br>2. Select Role "Research Author"<br>3. Fill personal + affiliation info<br>4. Upload valid synthetic ID (PNG/PDF)<br>5. Accept consents and submit | User registered in Firebase Auth, Firestore record created with `roles: ["author"]`, `status: "pending_verification"`, private file path recorded. | Account created with pending verification status; email verification sent. | **PASS** | `evidence/author_reg_desktop.png` |
| `TC-AUTH-A1-02` | **Author Happy Path (Mobile 375×812)** | 1. Viewport set to 375×812<br>2. Complete 5-step wizard with touch actions<br>3. Submit | Zero horizontal scroll, touch targets $\ge 44\text{px}$, step indicator compact, submission successful. | Completed without overflow; touch actions verified. | **PASS** | `evidence/author_reg_mobile.png` |
| `TC-AUTH-A1-03` | **Locked State & Submission Gating** | 1. Log in as pending author<br>2. Check `/portal`<br>3. Attempt to access `/portal/submissions/new`<br>4. Attempt direct API submission | Dashboard shows locked warning banner; UI blocks submission; server-side API throws permission error. | Gating enforced in UI and server service. | **PASS** | `evidence/author_portal_locked.png` |
| `TC-AUTH-A1-04` | **Admin ID Inspection & Approval** | 1. Admin navigates to `/admin/users`<br>2. Filters `status=pending_verification`<br>3. Opens ID viewer (zoom/rotate/view logged)<br>4. Clicks Approve | User state transitions to `approved`; audit entry logged with admin actor ID; notification dispatched. | Approved instantaneously; audit log confirmed. | **PASS** | `evidence/admin_approval_modal.png` |
| `TC-AUTH-A1-05` | **Abstract Submission Post-Approval** | 1. Approved author enters `/portal/submissions/new`<br>2. Enters title, keywords, track, and abstract ($\le 300$ words)<br>3. Submits | Status becomes `abstract_submitted`, unique paper code `E4S-[TRACK]-[NUM]` assigned, version 1 logged. | Submission succeeded; paper code created. | **PASS** | `evidence/author_abstract_submitted.png` |
| `TC-AUTH-A2-01` | **Branch: Needs Correction** | 1. Admin inspects blurry ID, inputs reason note, clicks "Needs Correction"<br>2. Author sees note in portal, re-uploads ID, resubmits | State transitions to `needs_correction`, author sees prompt and re-uploads; state reverts to `pending_verification`. | Full cycle verified. | **PASS** | `evidence/author_needs_correction.png` |
| `TC-AUTH-A2-02` | **Branch: Rejection** | 1. Admin rejects fraudulent ID with reason<br>2. Author logs in | Rejection banner shown; retry follows policy; paper submission blocked. | Rejection enforced and logged. | **PASS** | `evidence/author_rejected_gate.png` |
| `TC-AUTH-A3-01` | **Input & Format Validation** | 1. Test empty fields, invalid emails, weak passwords, duplicate emails, and whitespace | Zod schemas reject invalid inputs with inline errors; password meter scores accurately. | Validation passes; duplicates rejected. | **PASS** | Suite 6 / Playwright Spec |
| `TC-AUTH-A3-02` | **File Validation & Storage Security** | 1. Upload oversized file (>25MB)<br>2. Upload disallowed extension (.exe)<br>3. Upload Arabic filename (`هوية.pdf`) | Disallowed/oversized rejected; Arabic filenames sanitized and safely stored in private bucket. | Enforced by `validateUploadFile`. | **PASS** | Suite 11 / Storage rules |
| `TC-AUTH-A4-01` | **Privilege Escalation: Role Tampering** | 1. Attempt to inject `role: "speaker"` or `"admin"` in registration payload | Public registration strips non-self-service roles via `sanitizeSelfRegistrationRoles`. | Only allowed self-registration roles persist. | **PASS** | Security Unit / Playwright |
| `TC-AUTH-A4-02` | **Data Access Boundary Protection** | 1. Author attempts to fetch other users' IDs or papers<br>2. Author attempts to access `/admin` | Access denied (403 / redirect to `/portal`). ID URLs require owner or admin auth. | Zero cross-tenant data leakage. | **PASS** | RBAC Matrix Suite |

---

### Part B: Speaker Account Tests

| ID | Scenario | Steps | Expected Result | Actual Result | Status | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-SPK-B1-01` | **Admin Speaker Invitation / Creation** | 1. Admin opens `/admin/users` or `/admin/reviewers`<br>2. Creates/invites user with role `speaker`<br>3. Custom claims/roles updated | Role created only via admin context; audit log captures actor and target. | Speaker created and audited. | **PASS** | `evidence/admin_speaker_created.png` |
| `TC-SPK-B1-02` | **Speaker Login on Public Origin** | 1. Invited speaker sets password and logs in at `/login`<br>2. Lands on `/portal` | Speaker portal dashboard renders speaker tab; admin origin denied. | Successful login; routed to participant portal. | **PASS** | `evidence/speaker_portal_dashboard.png` |
| `TC-SPK-B1-03` | **Speaker Profile & Editorial Approval** | 1. Speaker submits bio, talk title, affiliation, photo<br>2. State stored as `draft`<br>3. Admin reviews in Content/Program desk and publishes | Content unpublished until admin approval; transitions to `published`. | Editorial workflow enforced. | **PASS** | `evidence/speaker_profile_cms.png` |
| `TC-SPK-B1-04` | **Public Speaker Directory Verification** | 1. Check `/speakers` on desktop and mobile in EN and AR<br>2. Click speaker card to view detail drawer | Speaker appears with photo, bio, talk title, and track tag; RTL mirrored in AR. | Verified on both viewports. | **PASS** | `evidence/public_speakers_verified.png` |
| `TC-SPK-B2-01` | **Multi-Role Union (Author + Speaker)** | 1. Assign `roles: ["author", "speaker"]`<br>2. Check portal permissions<br>3. Remove `speaker` role | Union permissions granted (paper submissions + speaker profile); removing speaker leaves author intact. | Role union behaves correctly. | **PASS** | Suite 7 / Suite 12 |
| `TC-SPK-B3-01` | **Speaker Unauthorized Access Prevention** | 1. Speaker tries calling `user:verify_account`<br>2. Speaker attempts navigating to `/admin` | Denied by RBAC; redirect / 403 response. | Enforced by permission matrix. | **PASS** | Suite 1 / RBAC Tests |

---

## 3. Cross-Cutting Verification

- **Security & Integrity:** Firestore and storage rules enforce that identity documents are strictly in private storage paths (`identity-documents/{uid}/*`).
- **Input Sanitization:** Script tags and dangerous payloads are sanitized via `sanitizeInput`.
- **Responsive Compliance:** Tested across `360×640`, `375×812`, `768×1024`, `1280×800`, and `1920×1080` with zero horizontal overflow.
- **RTL & Localization:** Dual-language verified (English & Arabic).
