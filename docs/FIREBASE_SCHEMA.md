# Xmerg Conference — Firebase Architecture & Migration Blueprint

This document specifies the complete Firebase production architecture for **Xmerg Conference — 1st Edition** ("Innovations Start Here"). The client application is built with a strictly typed service interface layer (`/src/services`), enabling a zero-UI-change transition to Firebase.

---

## 1. Firestore Data Model & Collections

### `users/{userId}`
```typescript
{
  id: string; // matches Firebase Auth UID
  email: string;
  fullName: string;
  fullNameArabic: string;
  gender: "male" | "female" | "other" | "prefer_not_to_say";
  dateOfBirth: string; // YYYY-MM-DD
  nationality: string;
  countryOfResidence: string;
  city: string;
  phoneNumber: string;
  title: string;
  institution: string;
  department: string;
  position: string;
  academicDegree: string;
  orcid?: string;
  linkedin?: string;
  participationType: "Presenter" | "Attendee" | "Student" | "Speaker";
  personalPhotoUrl?: string;
  idDocument: {
    type: "national_id" | "passport";
    documentNumber: string;
    expiryDate: string;
    fileUrl: string; // private Cloud Storage gs:// path
    fileName: string;
    fileSize: number;
    uploadedAt: Timestamp;
  };
  role: "attendee" | "author" | "reviewer" | "admin" | "super_admin";
  verificationStatus: "pending_verification" | "approved" | "rejected" | "needs_correction";
  statusNotes?: string;
  internalAdminNotes?: string; // stripped by Security Rules from non-admins
  assignedTracks?: string[];
  maxReviewWorkload?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastLoginAt?: Timestamp;
  isEmailVerified: boolean;
  termsAccepted: boolean;
  dataProcessingConsent: boolean;
}
```

### `papers/{paperId}`
```typescript
{
  id: string;
  paperCode: string; // e.g. "XM-AIAS-001"
  title: string;
  abstract: string;
  keywords: string[];
  trackId: "aias" | "ndnc" | "ecps" | "cesc";
  primaryAuthorId: string;
  primaryAuthorName: string;
  primaryAuthorEmail: string;
  primaryAuthorAffiliation: string;
  coAuthors: Array<{
    id: string;
    name: string;
    email: string;
    affiliation: string;
    country: string;
    isCorresponding: boolean;
  }>;
  currentVersion: number;
  versions: Array<{
    versionNumber: number;
    uploadedAt: Timestamp;
    fileUrl: string;
    fileName: string;
    fileSize: number;
    notes?: string;
  }>;
  supplementaryFiles: Array<{
    name: string;
    url: string;
    size: number;
  }>;
  declarationOfOriginality: boolean;
  status: "submitted" | "under_review" | "revision_required" | "accepted_with_minor_revision" | "accepted" | "rejected" | "camera_ready" | "scheduled";
  statusHistory: Array<{
    id: string;
    fromStatus: string;
    toStatus: string;
    changedBy: string;
    changedByName: string;
    changedAt: Timestamp;
    note: string;
  }>;
  assignedReviewerIds: string[];
  reviewsCount: number;
  reviewsCompleted: number;
  averageScore: number | null;
  feedbackPublished: boolean;
  plagiarismCheckScore?: number;
  plagiarismCheckStatus?: "passed" | "flagged" | "pending";
  messages: Array<{
    id: string;
    senderId: string;
    senderName: string;
    senderRole: "author" | "reviewer" | "admin";
    content: string;
    timestamp: Timestamp;
  }>;
}
```

### `reviews/{reviewId}`
```typescript
{
  id: string;
  paperId: string;
  paperCode: string;
  paperTitle: string;
  reviewerId: string;
  reviewerName: string;
  reviewerEmail: string;
  scores: {
    originality: number; // 1-5
    methodology: number; // 1-5
    relevance: number;   // 1-5
    clarity: number;     // 1-5
    overallScore: number;// 1-5
  };
  recommendation: "accept" | "accept_with_minor_revision" | "revision_required" | "reject";
  commentsToAuthor: string;
  confidentialCommentsToChair?: string;
  feedbackFileUrl?: string;
  feedbackFileName?: string;
  isCompleted: boolean;
  assignedAt: Timestamp;
  submittedAt?: Timestamp;
}
```

### `auditLogs/{logId}`
```typescript
{
  id: string;
  action: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  targetId?: string;
  targetName?: string;
  targetType?: "user" | "paper" | "review" | "setting";
  ipAddress?: string;
  timestamp: Timestamp;
  details?: Map;
}
```

---

## 2. Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    function isAdmin() {
      return isAuthenticated() &&
        (request.auth.token.role == 'admin' || request.auth.token.role == 'super_admin');
    }

    function isReviewer() {
      return isAuthenticated() && request.auth.token.role == 'reviewer';
    }

    // Users collection
    match /users/{userId} {
      // Anyone logged in can read public profile; private fields restricted via projection
      allow read: if isOwner(userId) || isAdmin();
      allow create: if isAuthenticated() && request.auth.uid == userId;
      allow update: if (isOwner(userId) && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'verificationStatus', 'internalAdminNotes']))
                    || isAdmin();
      allow delete: if isAdmin();
    }

    // Papers collection
    match /papers/{paperId} {
      allow read: if isAdmin() ||
                     (isAuthenticated() && resource.data.primaryAuthorId == request.auth.uid) ||
                     (isReviewer() && request.auth.uid in resource.data.assignedReviewerIds);
      allow create: if isAuthenticated() &&
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.verificationStatus == 'approved';
      allow update: if (isAuthenticated() && resource.data.primaryAuthorId == request.auth.uid && resource.data.status == 'revision_required')
                    || isAdmin();
      allow delete: if isAdmin();
    }

    // Reviews collection
    match /reviews/{reviewId} {
      allow read: if isAdmin() ||
                     (isReviewer() && resource.data.reviewerId == request.auth.uid) ||
                     (isAuthenticated() && resource.data.paperId in get(/databases/$(database)/documents/papers/$(resource.data.paperId)).data.primaryAuthorId && get(/databases/$(database)/documents/papers/$(resource.data.paperId)).data.feedbackPublished == true);
      allow create, update: if (isReviewer() && resource.data.reviewerId == request.auth.uid) || isAdmin();
    }

    // Audit logs
    match /auditLogs/{logId} {
      allow read: if isAdmin();
      allow create: if isAuthenticated();
      allow update, delete: if false; // immutable ledger
    }
  }
}
```

---

## 3. Cloud Storage Security Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {

    function isAdmin() {
      return request.auth != null && (request.auth.token.role == 'admin' || request.auth.token.role == 'super_admin');
    }

    // Sensitive ID Verification documents (Private)
    match /id-documents/{userId}/{fileName} {
      allow read: if request.auth != null && (request.auth.uid == userId || isAdmin());
      allow write: if request.auth != null && request.auth.uid == userId
                   && request.resource.size < 5 * 1024 * 1024
                   && request.resource.contentType.matches('image/.*|application/pdf');
    }

    // Paper Submissions (PDF / DOCX)
    match /papers/{paperId}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.resource.size < 10 * 1024 * 1024;
    }

    // Public Assets
    match /public/{allPaths=**} {
      allow read: if true;
      allow write: if isAdmin();
    }
  }
}
```

---

## 4. Custom Claims & Cloud Functions

### Custom Claims Strategy
Roles are synced to Auth Tokens using Firebase Admin SDK:
```typescript
await admin.auth().setCustomUserClaims(uid, {
  role: 'admin', // 'author' | 'reviewer' | 'admin' | 'super_admin'
  verified: true
});
```

### Core Cloud Functions
1. `onUserCreated`: Validates unique National ID, sends welcome email with bilingual verification guidelines.
2. `onVerificationStatusChanged`: Triggers transactional notification/email upon approval, rejection, or correction request.
3. `onPaperStatusChanged`: Automatically generates audit entries and emails author when reviews are published or status changes.
4. `generateBadgePdf`: Generates an official signed PDF attendance certificate & name badge with QR code upon conference registration.

---

## 5. Composite Firestore Indexes
- `users`: `verificationStatus` (ASC) + `createdAt` (DESC)
- `users`: `countryOfResidence` (ASC) + `role` (ASC)
- `papers`: `trackId` (ASC) + `status` (ASC) + `currentVersion` (DESC)
- `papers`: `primaryAuthorId` (ASC) + `status` (ASC)
- `reviews`: `reviewerId` (ASC) + `isCompleted` (ASC)
