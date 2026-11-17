import { UserProfile } from "@/types/user";
import { Paper } from "@/types/paper";
import { Review } from "@/types/review";
import { AuditLogEntry, AppNotification } from "@/types/audit";

export const MOCK_USERS: UserProfile[] = [
  {
    "id": "usr-e4s-admin",
    "email": "e4s.xmergllc@gmail.com",
    "fullName": "E4S Conference Directorate",
    "fullNameArabic": "إدارة مؤتمر E4S الدولي 2027",
    "gender": "male",
    "dateOfBirth": "1980-01-01",
    "nationality": "American",
    "countryOfResidence": "United States",
    "city": "Greensboro",
    "phoneNumber": "+1 (336) 285-4000",
    "title": "Executive Director",
    "institution": "North Carolina A&T State University",
    "department": "Organizing Board",
    "position": "General Conference Chair",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1420-8490",
    "linkedin": "https://linkedin.com/in/e4s-chair",
    "participationType": "Attendee",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "E4S-CHAIR-001",
      "expiryDate": "2030-12-31",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_E4S_Accreditation.pdf",
      "fileSize": 1228800,
      "uploadedAt": "2026-11-01T10:00:00Z",
      "rejectionReason": ""
    },
    "role": "admin",
    "roles": ["admin", "administrator"],
    "verificationStatus": "approved",
    "statusNotes": "Primary Conference Administrator & Master Owner.",
    "internalAdminNotes": "Executive Master Admin Account for E4S 2027 Directorate.",
    "assignedTracks": ["Energy", "Engineering", "Environment", "Sustainability"],
    "maxReviewWorkload": 100,
    "createdAt": "2026-11-01T00:00:00Z",
    "updatedAt": "2026-11-17T12:00:00Z",
    "lastLoginAt": "2026-11-17T12:00:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-001",
    "email": "admin@demo.com",
    "fullName": "Dr. Zaid Al-Qadi",
    "fullNameArabic": "\u062f. \u0632\u064a\u062f \u0627\u0644\u0642\u0627\u0636\u064a",
    "gender": "male",
    "dateOfBirth": "1980-01-10",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5000000",
    "title": "Dr.",
    "institution": "National Cybersecurity Directorate",
    "department": "Faculty of Computing & Information Systems",
    "position": "Head of Security Architecture",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1420-8490",
    "linkedin": "https://linkedin.com/in/admin",
    "participationType": "Attendee",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-100000",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_admin.pdf",
      "fileSize": 1228800,
      "uploadedAt": "2026-03-10T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "admin",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-01T08:00:00Z",
    "updatedAt": "2026-03-05T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-002",
    "email": "reviewer@demo.com",
    "fullName": "Prof. Tariq Al-Husseini",
    "fullNameArabic": "\u0623.\u062f. \u0637\u0627\u0631\u0642 \u0627\u0644\u062d\u0633\u064a\u0646\u064a",
    "gender": "male",
    "dateOfBirth": "1981-02-11",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5000142",
    "title": "Prof.",
    "institution": "Royal Scientific Institute",
    "department": "Faculty of Computing & Information Systems",
    "position": "Professor of Autonomous Systems",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1437-8493",
    "linkedin": "https://linkedin.com/in/reviewer",
    "participationType": "Speaker",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472901",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_reviewer.pdf",
      "fileSize": 1274880,
      "uploadedAt": "2026-03-11T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "reviewer",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [
      "ecps",
      "cesc"
    ],
    "maxReviewWorkload": 5,
    "createdAt": "2026-03-02T08:00:00Z",
    "updatedAt": "2026-03-06T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-003",
    "email": "author@demo.com",
    "fullName": "Dr. Reem Al-Khatib",
    "fullNameArabic": "\u062f. \u0631\u064a\u0645 \u0627\u0644\u062e\u0637\u064a\u0628",
    "gender": "female",
    "dateOfBirth": "1982-03-12",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5000284",
    "title": "Dr.",
    "institution": "Levant Technology University",
    "department": "Faculty of Computing & Information Systems",
    "position": "Associate Professor of AI",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1454-8496",
    "linkedin": "https://linkedin.com/in/author",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-100146",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_author.pdf",
      "fileSize": 1320960,
      "uploadedAt": "2026-03-12T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-03T08:00:00Z",
    "updatedAt": "2026-03-07T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-004",
    "email": "pending.author@demo.com",
    "fullName": "Eng. Hisham Nabulsi",
    "fullNameArabic": "\u0645. \u0647\u0634\u0627\u0645 \u0627\u0644\u0646\u0627\u0628\u0644\u0633\u064a",
    "gender": "male",
    "dateOfBirth": "1983-04-13",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5000426",
    "title": "Eng.",
    "institution": "Amman Software Labs",
    "department": "Faculty of Computing & Information Systems",
    "position": "Lead Cloud Architect",
    "academicDegree": "M.Sc.",
    "orcid": "0000-0002-1471-8499",
    "linkedin": "https://linkedin.com/in/pending-author",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472903",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_pending.author.pdf",
      "fileSize": 1367040,
      "uploadedAt": "2026-03-13T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "pending_verification",
    "statusNotes": "Pending administrative review.",
    "internalAdminNotes": "",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-04T08:00:00Z",
    "updatedAt": "2026-03-08T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-005",
    "email": "correction.author@demo.com",
    "fullName": "Dr. Noor Al-Majali",
    "fullNameArabic": "\u062f. \u0646\u0648\u0631 \u0627\u0644\u0645\u062c\u0627\u0644\u064a",
    "gender": "female",
    "dateOfBirth": "1984-05-14",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5000568",
    "title": "Dr.",
    "institution": "Jordan University of Science & Tech",
    "department": "Faculty of Computing & Information Systems",
    "position": "Assistant Professor",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1488-8502",
    "linkedin": "https://linkedin.com/in/correction-author",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-100292",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_correction.author.pdf",
      "fileSize": 1413120,
      "uploadedAt": "2026-03-14T10:30:00Z",
      "rejectionReason": "Your submitted ID image is blurry and the expiration date is not clearly legible. Please upload a high-resolution scan or passport photo page."
    },
    "role": "author",
    "verificationStatus": "needs_correction",
    "statusNotes": "Your submitted ID image is blurry and the expiration date is not clearly legible. Please upload a high-resolution scan or passport photo page.",
    "internalAdminNotes": "Flagged for re-scan due to edge distortion.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-05T08:00:00Z",
    "updatedAt": "2026-03-09T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-006",
    "email": "superadmin@demo.com",
    "fullName": "Dr. Salma Obeidat",
    "fullNameArabic": "\u062f. \u0633\u0644\u0645\u0649 \u0639\u0628\u064a\u062f\u0627\u062a",
    "gender": "female",
    "dateOfBirth": "1985-06-15",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5000710",
    "title": "Dr.",
    "institution": "Xmerg Conference Steering Committee",
    "department": "Faculty of Computing & Information Systems",
    "position": "General Conference Chair",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1505-8505",
    "linkedin": "https://linkedin.com/in/superadmin",
    "participationType": "Attendee",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472905",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_superadmin.pdf",
      "fileSize": 1459200,
      "uploadedAt": "2026-03-15T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-06T08:00:00Z",
    "updatedAt": "2026-03-10T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-007",
    "email": "reviewer.rostova@demo.com",
    "fullName": "Dr. Elena Rostova",
    "fullNameArabic": "\u062f. \u0625\u064a\u0644\u064a\u0646\u0627 \u0631\u0648\u0633\u062a\u0648\u0641\u0627",
    "gender": "female",
    "dateOfBirth": "1986-07-16",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5000852",
    "title": "Dr.",
    "institution": "Zurich Center for Robotics",
    "department": "Faculty of Computing & Information Systems",
    "position": "Senior Research Fellow",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1522-8508",
    "linkedin": "https://linkedin.com/in/reviewer-rostova",
    "participationType": "Speaker",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-100438",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_reviewer.rostova.pdf",
      "fileSize": 1505280,
      "uploadedAt": "2026-03-16T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "reviewer",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [
      "aias",
      "ndnc"
    ],
    "maxReviewWorkload": 5,
    "createdAt": "2026-03-07T08:00:00Z",
    "updatedAt": "2026-03-11T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-008",
    "email": "reviewer.mansour@demo.com",
    "fullName": "Dr. Kareem Mansour",
    "fullNameArabic": "\u062f. \u0643\u0631\u064a\u0645 \u0645\u0646\u0635\u0648\u0631",
    "gender": "male",
    "dateOfBirth": "1987-08-17",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5000994",
    "title": "Dr.",
    "institution": "Global Cloud Labs",
    "department": "Faculty of Computing & Information Systems",
    "position": "Distinguished Systems Engineer",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1539-8511",
    "linkedin": "https://linkedin.com/in/reviewer-mansour",
    "participationType": "Speaker",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472907",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_reviewer.mansour.pdf",
      "fileSize": 1551360,
      "uploadedAt": "2026-03-17T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "reviewer",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [
      "ecps",
      "cesc"
    ],
    "maxReviewWorkload": 5,
    "createdAt": "2026-03-08T08:00:00Z",
    "updatedAt": "2026-03-12T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-009",
    "email": "reviewer.jenkins@demo.com",
    "fullName": "Prof. Sarah Jenkins",
    "fullNameArabic": "\u0623.\u062f. \u0633\u0627\u0631\u0629 \u062c\u064a\u0646\u0643\u064a\u0646\u0632",
    "gender": "female",
    "dateOfBirth": "1988-09-18",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5001136",
    "title": "Prof.",
    "institution": "Oxford Computing Group",
    "department": "Faculty of Computing & Information Systems",
    "position": "Chair of Distributed Systems",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1556-8514",
    "linkedin": "https://linkedin.com/in/reviewer-jenkins",
    "participationType": "Speaker",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-100584",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_reviewer.jenkins.pdf",
      "fileSize": 1597440,
      "uploadedAt": "2026-03-18T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "reviewer",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [
      "aias",
      "ndnc"
    ],
    "maxReviewWorkload": 5,
    "createdAt": "2026-03-09T08:00:00Z",
    "updatedAt": "2026-03-13T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-010",
    "email": "reviewer.haddad@demo.com",
    "fullName": "Dr. Nour Haddad",
    "fullNameArabic": "\u062f. \u0646\u0648\u0631 \u062d\u062f\u0627\u062f",
    "gender": "female",
    "dateOfBirth": "1989-01-19",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5001278",
    "title": "Dr.",
    "institution": "Mediterranean Clean Energy Center",
    "department": "Faculty of Computing & Information Systems",
    "position": "Director of Energy Systems",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1573-8517",
    "linkedin": "https://linkedin.com/in/reviewer-haddad",
    "participationType": "Speaker",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472909",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_reviewer.haddad.pdf",
      "fileSize": 1643520,
      "uploadedAt": "2026-03-19T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "reviewer",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [
      "ecps",
      "cesc"
    ],
    "maxReviewWorkload": 5,
    "createdAt": "2026-03-10T08:00:00Z",
    "updatedAt": "2026-03-14T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-011",
    "email": "reviewer.zhang@demo.com",
    "fullName": "Prof. Kenneth Zhang",
    "fullNameArabic": "\u0623.\u062f. \u0643\u064a\u0646\u064a\u062b \u062a\u0634\u0627\u0646\u063a",
    "gender": "male",
    "dateOfBirth": "1980-02-20",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5001420",
    "title": "Prof.",
    "institution": "Singapore Green Compute Initiative",
    "department": "Faculty of Computing & Information Systems",
    "position": "Principal Scientist",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1590-8520",
    "linkedin": "https://linkedin.com/in/reviewer-zhang",
    "participationType": "Speaker",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-100730",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_reviewer.zhang.pdf",
      "fileSize": 1689600,
      "uploadedAt": "2026-03-20T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "reviewer",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [
      "aias",
      "ndnc"
    ],
    "maxReviewWorkload": 5,
    "createdAt": "2026-03-11T08:00:00Z",
    "updatedAt": "2026-03-15T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-012",
    "email": "reviewer.stern@demo.com",
    "fullName": "Dr. Miriam Stern",
    "fullNameArabic": "\u062f. \u0645\u064a\u0631\u064a\u0627\u0645 \u0634\u062a\u064a\u0631\u0646",
    "gender": "female",
    "dateOfBirth": "1981-03-21",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5001562",
    "title": "Dr.",
    "institution": "Max Planck Institute",
    "department": "Faculty of Computing & Information Systems",
    "position": "Lead Cryptographic Auditor",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1607-8523",
    "linkedin": "https://linkedin.com/in/reviewer-stern",
    "participationType": "Speaker",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472911",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_reviewer.stern.pdf",
      "fileSize": 1735680,
      "uploadedAt": "2026-03-21T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "reviewer",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [
      "ecps",
      "cesc"
    ],
    "maxReviewWorkload": 5,
    "createdAt": "2026-03-12T08:00:00Z",
    "updatedAt": "2026-03-16T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-013",
    "email": "author.khalil@university.edu",
    "fullName": "Dr. Khalil Ibrahim",
    "fullNameArabic": "\u062f. \u062e\u0644\u064a\u0644 \u0625\u0628\u0631\u0627\u0647\u064a\u0645",
    "gender": "male",
    "dateOfBirth": "1982-04-22",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5001704",
    "title": "Dr.",
    "institution": "King Fahd University",
    "department": "Faculty of Computing & Information Systems",
    "position": "Department of Computer Science",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1624-8526",
    "linkedin": "https://linkedin.com/in/author-khalil",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-100876",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_author.khalil.pdf",
      "fileSize": 1781760,
      "uploadedAt": "2026-03-22T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-13T08:00:00Z",
    "updatedAt": "2026-03-17T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-014",
    "email": "author.nour@cairo-uni.edu",
    "fullName": "Dr. Nourhan El-Sayed",
    "fullNameArabic": "\u062f. \u0646\u0648\u0631\u0647\u0627\u0646 \u0627\u0644\u0633\u064a\u062f",
    "gender": "female",
    "dateOfBirth": "1983-05-23",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5001846",
    "title": "Dr.",
    "institution": "Cairo University",
    "department": "Faculty of Computing & Information Systems",
    "position": "Faculty of Engineering",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1641-8529",
    "linkedin": "https://linkedin.com/in/author-nour",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472913",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_author.nour.pdf",
      "fileSize": 1827840,
      "uploadedAt": "2026-03-23T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-14T08:00:00Z",
    "updatedAt": "2026-03-18T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-015",
    "email": "author.fadi@aub.edu.lb",
    "fullName": "Eng. Fadi Gemayel",
    "fullNameArabic": "\u0645. \u0641\u0627\u062f\u064a \u0627\u0644\u062c\u0645\u064a\u0644",
    "gender": "male",
    "dateOfBirth": "1984-06-24",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5001988",
    "title": "Eng.",
    "institution": "American University of Beirut",
    "department": "Faculty of Computing & Information Systems",
    "position": "Doctoral Candidate",
    "academicDegree": "M.Sc.",
    "orcid": "0000-0002-1658-8532",
    "linkedin": "https://linkedin.com/in/author-fadi",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-101022",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_author.fadi.pdf",
      "fileSize": 1873920,
      "uploadedAt": "2026-03-24T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-15T08:00:00Z",
    "updatedAt": "2026-03-19T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-016",
    "email": "author.leila@tunis-tech.tn",
    "fullName": "Dr. Leila Trabelsi",
    "fullNameArabic": "\u062f. \u0644\u064a\u0644\u0649 \u0627\u0644\u0637\u0631\u0627\u0628\u0644\u0633\u064a",
    "gender": "female",
    "dateOfBirth": "1985-07-25",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5002130",
    "title": "Dr.",
    "institution": "University of Tunis El Manar",
    "department": "Faculty of Computing & Information Systems",
    "position": "Researcher in Quantum Safe Networks",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1675-8535",
    "linkedin": "https://linkedin.com/in/author-leila",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472915",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_author.leila.pdf",
      "fileSize": 1920000,
      "uploadedAt": "2026-03-10T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-16T08:00:00Z",
    "updatedAt": "2026-03-20T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-017",
    "email": "author.yousef@squ.edu.om",
    "fullName": "Dr. Yousef Al-Balushi",
    "fullNameArabic": "\u062f. \u064a\u0648\u0633\u0641 \u0627\u0644\u0628\u0644\u0648\u0634\u064a",
    "gender": "male",
    "dateOfBirth": "1986-08-26",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5002272",
    "title": "Dr.",
    "institution": "Sultan Qaboos University",
    "department": "Faculty of Computing & Information Systems",
    "position": "Associate Professor",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1692-8538",
    "linkedin": "https://linkedin.com/in/author-yousef",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-101168",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_author.yousef.pdf",
      "fileSize": 1966080,
      "uploadedAt": "2026-03-11T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-17T08:00:00Z",
    "updatedAt": "2026-03-21T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-018",
    "email": "author.dana@kku.edu.sa",
    "fullName": "Dr. Dana Al-Qahtani",
    "fullNameArabic": "\u062f. \u062f\u0627\u0646\u0629 \u0627\u0644\u0642\u062d\u0637\u0627\u0646\u064a",
    "gender": "female",
    "dateOfBirth": "1987-09-27",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5002414",
    "title": "Dr.",
    "institution": "King Khalid University",
    "department": "Faculty of Computing & Information Systems",
    "position": "AI & Robotics Lab",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1709-8541",
    "linkedin": "https://linkedin.com/in/author-dana",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472917",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_author.dana.pdf",
      "fileSize": 2012160,
      "uploadedAt": "2026-03-12T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-18T08:00:00Z",
    "updatedAt": "2026-03-22T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-019",
    "email": "author.marwan@yu.edu.jo",
    "fullName": "Eng. Marwan Haddadin",
    "fullNameArabic": "\u0645. \u0645\u0631\u0648\u0627\u0646 \u062d\u062f\u0627\u062f\u064a\u0646",
    "gender": "male",
    "dateOfBirth": "1988-01-10",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5002556",
    "title": "Eng.",
    "institution": "Yarmouk University",
    "department": "Faculty of Computing & Information Systems",
    "position": "Lecturer in Cyber Defense",
    "academicDegree": "M.Sc.",
    "orcid": "0000-0002-1726-8544",
    "linkedin": "https://linkedin.com/in/author-marwan",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-101314",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_author.marwan.pdf",
      "fileSize": 2058240,
      "uploadedAt": "2026-03-13T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-19T08:00:00Z",
    "updatedAt": "2026-03-23T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-020",
    "email": "author.layla@sorbonne.fr",
    "fullName": "Dr. Layla Cherif",
    "fullNameArabic": "\u062f. \u0644\u064a\u0644\u0649 \u0627\u0644\u0634\u0631\u064a\u0641",
    "gender": "female",
    "dateOfBirth": "1989-02-11",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5002698",
    "title": "Dr.",
    "institution": "Sorbonne Universit\u00e9",
    "department": "Faculty of Computing & Information Systems",
    "position": "Postdoctoral Fellow",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1743-8547",
    "linkedin": "https://linkedin.com/in/author-layla",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472919",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_author.layla.pdf",
      "fileSize": 2104320,
      "uploadedAt": "2026-03-14T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-20T08:00:00Z",
    "updatedAt": "2026-03-24T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-021",
    "email": "author.mustafa@itu.edu.tr",
    "fullName": "Mustafa Demir",
    "fullNameArabic": "\u0645\u0635\u0637\u0641\u0649 \u062f\u0645\u064a\u0631",
    "gender": "male",
    "dateOfBirth": "1980-03-12",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5002840",
    "title": "Dr.",
    "institution": "Istanbul Technical University",
    "department": "Faculty of Computing & Information Systems",
    "position": "Distributed Cloud Lab",
    "academicDegree": "M.Sc.",
    "orcid": "0000-0002-1760-8550",
    "linkedin": "https://linkedin.com/in/author-mustafa",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-101460",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_author.mustafa.pdf",
      "fileSize": 2150400,
      "uploadedAt": "2026-03-15T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-01T08:00:00Z",
    "updatedAt": "2026-03-05T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-022",
    "email": "author.sarah@cam.ac.uk",
    "fullName": "Dr. Sarah Thornton",
    "fullNameArabic": "\u062f. \u0633\u0627\u0631\u0629 \u062b\u0648\u0631\u0646\u062a\u0648\u0646",
    "gender": "female",
    "dateOfBirth": "1981-04-13",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5002982",
    "title": "Dr.",
    "institution": "University of Cambridge",
    "department": "Faculty of Computing & Information Systems",
    "position": "Post-Quantum Cryptography Group",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1777-8553",
    "linkedin": "https://linkedin.com/in/author-sarah",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472921",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_author.sarah.pdf",
      "fileSize": 2196480,
      "uploadedAt": "2026-03-16T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-02T08:00:00Z",
    "updatedAt": "2026-03-06T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-023",
    "email": "attendee.ahmad@fintech.jo",
    "fullName": "Ahmad Al-Nsour",
    "fullNameArabic": "\u0623\u062d\u0645\u062f \u0627\u0644\u0646\u0633\u0648\u0631",
    "gender": "male",
    "dateOfBirth": "1982-05-14",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5003124",
    "title": "Dr.",
    "institution": "Amman Fintech Exchange",
    "department": "Faculty of Computing & Information Systems",
    "position": "Infrastructure Lead",
    "academicDegree": "B.Sc.",
    "orcid": "0000-0002-1794-8556",
    "linkedin": "https://linkedin.com/in/attendee-ahmad",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-101606",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_attendee.ahmad.pdf",
      "fileSize": 2242560,
      "uploadedAt": "2026-03-17T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-03T08:00:00Z",
    "updatedAt": "2026-03-07T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-024",
    "email": "attendee.fatima@bank.ae",
    "fullName": "Fatima Al-Suwaidi",
    "fullNameArabic": "\u0641\u0627\u0637\u0645\u0629 \u0627\u0644\u0633\u0648\u064a\u062f\u064a",
    "gender": "female",
    "dateOfBirth": "1983-06-15",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5003266",
    "title": "Dr.",
    "institution": "Emirates National Bank",
    "department": "Faculty of Computing & Information Systems",
    "position": "Chief Privacy Officer",
    "academicDegree": "M.Sc.",
    "orcid": "0000-0002-1811-8559",
    "linkedin": "https://linkedin.com/in/attendee-fatima",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472923",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_attendee.fatima.pdf",
      "fileSize": 2288640,
      "uploadedAt": "2026-03-18T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-04T08:00:00Z",
    "updatedAt": "2026-03-08T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-025",
    "email": "attendee.karim@startup.co",
    "fullName": "Karim Bouazizi",
    "fullNameArabic": "\u0643\u0631\u064a\u0645 \u0627\u0644\u0628\u0648\u0639\u0632\u064a\u0632\u064a",
    "gender": "male",
    "dateOfBirth": "1984-07-16",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5003408",
    "title": "Dr.",
    "institution": "Maghreb CleanGrid",
    "department": "Faculty of Computing & Information Systems",
    "position": "Founder & CTO",
    "academicDegree": "B.Sc.",
    "orcid": "0000-0002-1828-8562",
    "linkedin": "https://linkedin.com/in/attendee-karim",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-101752",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_attendee.karim.pdf",
      "fileSize": 2334720,
      "uploadedAt": "2026-03-19T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "pending_verification",
    "statusNotes": "Pending administrative review.",
    "internalAdminNotes": "",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-05T08:00:00Z",
    "updatedAt": "2026-03-09T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-026",
    "email": "attendee.mona@telecom.jo",
    "fullName": "Mona Al-Kabariti",
    "fullNameArabic": "\u0645\u0646\u0649 \u0627\u0644\u0643\u0628\u0627\u0631\u064a\u062a\u064a",
    "gender": "female",
    "dateOfBirth": "1985-08-17",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5003550",
    "title": "Dr.",
    "institution": "Orange Jordan R&D",
    "department": "Faculty of Computing & Information Systems",
    "position": "Network Strategy Director",
    "academicDegree": "M.Sc.",
    "orcid": "0000-0002-1845-8565",
    "linkedin": "https://linkedin.com/in/attendee-mona",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472925",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_attendee.mona.pdf",
      "fileSize": 2380800,
      "uploadedAt": "2026-03-20T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "pending_verification",
    "statusNotes": "Pending administrative review.",
    "internalAdminNotes": "",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-06T08:00:00Z",
    "updatedAt": "2026-03-10T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-027",
    "email": "attendee.rashed@energy.sa",
    "fullName": "Rashed Al-Dossary",
    "fullNameArabic": "\u0631\u0627\u0634\u062f \u0627\u0644\u062f\u0648\u0633\u0631\u064a",
    "gender": "male",
    "dateOfBirth": "1986-09-18",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5003692",
    "title": "Dr.",
    "institution": "Aramco Carbon Solutions",
    "department": "Faculty of Computing & Information Systems",
    "position": "Senior Energy Analyst",
    "academicDegree": "M.Sc.",
    "orcid": "0000-0002-1862-8568",
    "linkedin": "https://linkedin.com/in/attendee-rashed",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-101898",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_attendee.rashed.pdf",
      "fileSize": 2426880,
      "uploadedAt": "2026-03-21T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "pending_verification",
    "statusNotes": "Pending administrative review.",
    "internalAdminNotes": "",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-07T08:00:00Z",
    "updatedAt": "2026-03-11T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-028",
    "email": "attendee.lina@hu.edu.jo",
    "fullName": "Lina Al-Smadi",
    "fullNameArabic": "\u0644\u064a\u0646\u0627 \u0627\u0644\u0635\u0645\u0627\u062f\u064a",
    "gender": "female",
    "dateOfBirth": "1987-01-19",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5003834",
    "title": "Dr.",
    "institution": "Hashemite University",
    "department": "Faculty of Computing & Information Systems",
    "position": "Graduate Student",
    "academicDegree": "B.Sc.",
    "orcid": "0000-0002-1879-8571",
    "linkedin": "https://linkedin.com/in/attendee-lina",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472927",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_attendee.lina.pdf",
      "fileSize": 2472960,
      "uploadedAt": "2026-03-22T10:30:00Z",
      "rejectionReason": "Your submitted ID image is blurry and the expiration date is not clearly legible. Please upload a high-resolution scan or passport photo page."
    },
    "role": "author",
    "verificationStatus": "needs_correction",
    "statusNotes": "Your submitted ID image is blurry and the expiration date is not clearly legible. Please upload a high-resolution scan or passport photo page.",
    "internalAdminNotes": "Flagged for re-scan due to edge distortion.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-08T08:00:00Z",
    "updatedAt": "2026-03-12T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-029",
    "email": "attendee.omar@techhub.eg",
    "fullName": "Omar Al-Fiqi",
    "fullNameArabic": "\u0639\u0645\u0631 \u0627\u0644\u0641\u0642\u064a",
    "gender": "male",
    "dateOfBirth": "1988-02-20",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5003976",
    "title": "Dr.",
    "institution": "Cairo Smart Systems",
    "department": "Faculty of Computing & Information Systems",
    "position": "Systems Architect",
    "academicDegree": "B.Sc.",
    "orcid": "0000-0002-1896-8574",
    "linkedin": "https://linkedin.com/in/attendee-omar",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-102044",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_attendee.omar.pdf",
      "fileSize": 2519040,
      "uploadedAt": "2026-03-23T10:30:00Z",
      "rejectionReason": "Your submitted ID image is blurry and the expiration date is not clearly legible. Please upload a high-resolution scan or passport photo page."
    },
    "role": "author",
    "verificationStatus": "needs_correction",
    "statusNotes": "Your submitted ID image is blurry and the expiration date is not clearly legible. Please upload a high-resolution scan or passport photo page.",
    "internalAdminNotes": "Flagged for re-scan due to edge distortion.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-09T08:00:00Z",
    "updatedAt": "2026-03-13T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-030",
    "email": "attendee.huda@qu.edu.qa",
    "fullName": "Dr. Huda Al-Thani",
    "fullNameArabic": "\u062f. \u0647\u062f\u0649 \u0622\u0644 \u062b\u0627\u0646\u064a",
    "gender": "female",
    "dateOfBirth": "1989-03-21",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5004118",
    "title": "Dr.",
    "institution": "Qatar University",
    "department": "Faculty of Computing & Information Systems",
    "position": "Associate Professor",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1913-8577",
    "linkedin": "https://linkedin.com/in/attendee-huda",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472929",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_attendee.huda.pdf",
      "fileSize": 2565120,
      "uploadedAt": "2026-03-24T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-10T08:00:00Z",
    "updatedAt": "2026-03-14T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-031",
    "email": "researcher.alex@ethz.ch",
    "fullName": "Dr. Alexander Meyer",
    "fullNameArabic": "\u062f. \u0623\u0644\u0643\u0633\u0646\u062f\u0631 \u0645\u0627\u064a\u0631",
    "gender": "male",
    "dateOfBirth": "1980-04-22",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5004260",
    "title": "Dr.",
    "institution": "ETH Zurich",
    "department": "Faculty of Computing & Information Systems",
    "position": "Institute of Neuroinformatics",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1930-8580",
    "linkedin": "https://linkedin.com/in/researcher-alex",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-102190",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_researcher.alex.pdf",
      "fileSize": 2611200,
      "uploadedAt": "2026-03-10T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-11T08:00:00Z",
    "updatedAt": "2026-03-15T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-032",
    "email": "researcher.chen@tsinghua.edu.cn",
    "fullName": "Prof. Wei Chen",
    "fullNameArabic": "\u0623.\u062f. \u0648\u064a \u062a\u0634\u064a\u0646",
    "gender": "male",
    "dateOfBirth": "1981-05-23",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5004402",
    "title": "Prof.",
    "institution": "Tsinghua University",
    "department": "Faculty of Computing & Information Systems",
    "position": "National Key Cloud Laboratory",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1947-8583",
    "linkedin": "https://linkedin.com/in/researcher-chen",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472931",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_researcher.chen.pdf",
      "fileSize": 2657280,
      "uploadedAt": "2026-03-11T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-12T08:00:00Z",
    "updatedAt": "2026-03-16T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-033",
    "email": "researcher.priya@iitb.ac.in",
    "fullName": "Dr. Priya Sharma",
    "fullNameArabic": "\u062f. \u0628\u0631\u064a\u0627 \u0634\u0627\u0631\u0645\u0627",
    "gender": "female",
    "dateOfBirth": "1982-06-24",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5004544",
    "title": "Dr.",
    "institution": "IIT Bombay",
    "department": "Faculty of Computing & Information Systems",
    "position": "Dept of Electrical Engineering",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1964-8586",
    "linkedin": "https://linkedin.com/in/researcher-priya",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-102336",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_researcher.priya.pdf",
      "fileSize": 2703360,
      "uploadedAt": "2026-03-12T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-13T08:00:00Z",
    "updatedAt": "2026-03-17T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-034",
    "email": "researcher.diego@usp.br",
    "fullName": "Dr. Diego Santos",
    "fullNameArabic": "\u062f. \u062f\u064a\u064a\u063a\u0648 \u0633\u0627\u0646\u062a\u0648\u0633",
    "gender": "male",
    "dateOfBirth": "1983-07-25",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5004686",
    "title": "Dr.",
    "institution": "University of S\u00e3o Paulo",
    "department": "Faculty of Computing & Information Systems",
    "position": "Clean Computing Group",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-1981-8589",
    "linkedin": "https://linkedin.com/in/researcher-diego",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472933",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_researcher.diego.pdf",
      "fileSize": 2749440,
      "uploadedAt": "2026-03-13T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-14T08:00:00Z",
    "updatedAt": "2026-03-18T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-035",
    "email": "researcher.sofia@upm.es",
    "fullName": "Sofia Rossi",
    "fullNameArabic": "\u0635\u0648\u0641\u064a\u0627 \u0631\u0648\u0633\u064a",
    "gender": "female",
    "dateOfBirth": "1984-08-26",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5004828",
    "title": "Dr.",
    "institution": "Universidad Polit\u00e9cnica de Madrid",
    "department": "Faculty of Computing & Information Systems",
    "position": "Doctoral Researcher",
    "academicDegree": "M.Sc.",
    "orcid": "0000-0002-1998-8592",
    "linkedin": "https://linkedin.com/in/researcher-sofia",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-102482",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_researcher.sofia.pdf",
      "fileSize": 2795520,
      "uploadedAt": "2026-03-14T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "pending_verification",
    "statusNotes": "Pending administrative review.",
    "internalAdminNotes": "",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-15T08:00:00Z",
    "updatedAt": "2026-03-19T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-036",
    "email": "researcher.lucas@tum.de",
    "fullName": "Lucas Mueller",
    "fullNameArabic": "\u0644\u0648\u0643\u0627\u0633 \u0645\u0648\u0644\u0631",
    "gender": "male",
    "dateOfBirth": "1985-09-27",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5004970",
    "title": "Dr.",
    "institution": "TU Munich",
    "department": "Faculty of Computing & Information Systems",
    "position": "Autonomous Systems Lab",
    "academicDegree": "M.Sc.",
    "orcid": "0000-0002-2015-8595",
    "linkedin": "https://linkedin.com/in/researcher-lucas",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472935",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_researcher.lucas.pdf",
      "fileSize": 2841600,
      "uploadedAt": "2026-03-15T10:30:00Z",
      "rejectionReason": "Document expired and unauthorized photocopy."
    },
    "role": "author",
    "verificationStatus": "rejected",
    "statusNotes": "Pending administrative review.",
    "internalAdminNotes": "",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-16T08:00:00Z",
    "updatedAt": "2026-03-20T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-037",
    "email": "researcher.zainab@bau.edu.lb",
    "fullName": "Zainab Mortada",
    "fullNameArabic": "\u0632\u064a\u0646\u0628 \u0645\u0631\u062a\u0636\u0649",
    "gender": "female",
    "dateOfBirth": "1986-01-10",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5005112",
    "title": "Dr.",
    "institution": "Beirut Arab University",
    "department": "Faculty of Computing & Information Systems",
    "position": "Senior Lecturer",
    "academicDegree": "M.Sc.",
    "orcid": "0000-0002-2032-8598",
    "linkedin": "https://linkedin.com/in/researcher-zainab",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-102628",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_researcher.zainab.pdf",
      "fileSize": 2887680,
      "uploadedAt": "2026-03-16T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-17T08:00:00Z",
    "updatedAt": "2026-03-21T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-038",
    "email": "researcher.tariq@uqu.edu.sa",
    "fullName": "Dr. Tariq Al-Harbi",
    "fullNameArabic": "\u062f. \u0637\u0627\u0631\u0642 \u0627\u0644\u062d\u0631\u0628\u064a",
    "gender": "male",
    "dateOfBirth": "1987-02-11",
    "nationality": "Saudi",
    "countryOfResidence": "Saudi Arabia",
    "city": "Riyadh",
    "phoneNumber": "+962 79 5005254",
    "title": "Dr.",
    "institution": "Umm Al-Qura University",
    "department": "Faculty of Computing & Information Systems",
    "position": "Faculty of Computing",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-2049-8601",
    "linkedin": "https://linkedin.com/in/researcher-tariq",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472937",
      "expiryDate": "2029-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_researcher.tariq.pdf",
      "fileSize": 2933760,
      "uploadedAt": "2026-03-17T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-18T08:00:00Z",
    "updatedAt": "2026-03-22T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-039",
    "email": "researcher.maryam@just.edu.jo",
    "fullName": "Maryam Al-Jarrah",
    "fullNameArabic": "\u0645\u0631\u064a\u0645 \u0627\u0644\u062c\u0631\u0627\u062d",
    "gender": "female",
    "dateOfBirth": "1988-03-12",
    "nationality": "International",
    "countryOfResidence": "United Kingdom",
    "city": "London",
    "phoneNumber": "+962 79 5005396",
    "title": "Dr.",
    "institution": "Jordan University of Science & Tech",
    "department": "Faculty of Computing & Information Systems",
    "position": "Research Assistant",
    "academicDegree": "B.Sc.",
    "orcid": "0000-0002-2066-8604",
    "linkedin": "https://linkedin.com/in/researcher-maryam",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "national_id",
      "documentNumber": "ID-962-102774",
      "expiryDate": "20210-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_researcher.maryam.pdf",
      "fileSize": 2979840,
      "uploadedAt": "2026-03-18T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "pending_verification",
    "statusNotes": "Pending administrative review.",
    "internalAdminNotes": "",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-19T08:00:00Z",
    "updatedAt": "2026-03-23T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  },
  {
    "id": "usr-040",
    "email": "researcher.khalid@kust.edu.iq",
    "fullName": "Dr. Khalid Barzani",
    "fullNameArabic": "\u062f. \u062e\u0627\u0644\u062f \u0628\u0631\u0632\u0627\u0646\u064a",
    "gender": "male",
    "dateOfBirth": "1989-04-13",
    "nationality": "Jordanian",
    "countryOfResidence": "Jordan",
    "city": "Amman",
    "phoneNumber": "+962 79 5005538",
    "title": "Dr.",
    "institution": "Komar University of Science & Tech",
    "department": "Faculty of Computing & Information Systems",
    "position": "Assistant Professor",
    "academicDegree": "Ph.D.",
    "orcid": "0000-0002-2083-8607",
    "linkedin": "https://linkedin.com/in/researcher-khalid",
    "participationType": "Presenter",
    "personalPhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "idDocument": {
      "type": "passport",
      "documentNumber": "P-8472939",
      "expiryDate": "2028-11-20",
      "fileUrl": "/mock-documents/id-scan-verified.pdf",
      "fileName": "Official_ID_Scan_researcher.khalid.pdf",
      "fileSize": 3025920,
      "uploadedAt": "2026-03-19T10:30:00Z",
      "rejectionReason": ""
    },
    "role": "author",
    "verificationStatus": "approved",
    "statusNotes": "Identity verified against official civil register.",
    "internalAdminNotes": "Verified by admin desk A. Legitimate academic affiliation confirmed.",
    "assignedTracks": [],
    "maxReviewWorkload": 0,
    "createdAt": "2026-03-20T08:00:00Z",
    "updatedAt": "2026-03-24T14:20:00Z",
    "lastLoginAt": "2026-10-25T19:40:00Z",
    "isEmailVerified": true,
    "termsAccepted": true,
    "dataProcessingConsent": true
  }
];

export const MOCK_PAPERS: Paper[] = [
  {
    "id": "pap-001",
    "paperCode": "XM-AIAS-001",
    "title": "Verifiable Neuro-Symbolic Guardrails for Autonomous Swarm Navigation",
    "abstract": "This paper investigates foundational breakthroughs in verifiable neuro-symbolic guardrails for autonomous swarm navigation. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Verifiable",
      "Neuro-Symbolic",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "aias",
    "primaryAuthorId": "usr-003",
    "primaryAuthorName": "Dr. Reem Al-Khatib",
    "primaryAuthorEmail": "author@demo.com",
    "primaryAuthorAffiliation": "Levant Technology University",
    "coAuthors": [
      {
        "id": "coa-0-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-0-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-10T11:00:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-001_v1.pdf",
        "fileName": "XM-AIAS-001_Original_Manuscript.pdf",
        "fileSize": 2457600,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [
      {
        "name": "Benchmark_Code_Artifact.zip",
        "url": "/mock-files/artifacts.zip",
        "size": 3500000
      },
      {
        "name": "Mathematical_Proofs_Appendix.pdf",
        "url": "/mock-files/appendix.pdf",
        "size": 890000
      }
    ],
    "declarationOfOriginality": true,
    "status": "submitted",
    "statusHistory": [
      {
        "id": "sh-0-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-003",
        "changedByName": "Dr. Reem Al-Khatib",
        "changedAt": "2026-04-10T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      }
    ],
    "assignedReviewerIds": [],
    "reviewsCount": 0,
    "reviewsCompleted": 0,
    "averageScore": null,
    "feedbackPublished": false,
    "plagiarismCheckScore": 4,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-0-1",
        "senderId": "usr-003",
        "senderName": "Dr. Reem Al-Khatib",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-0-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-10T11:00:00Z",
    "updatedAt": "2026-05-12T16:30:00Z"
  },
  {
    "id": "pap-002",
    "paperCode": "XM-AIAS-002",
    "title": "Generative Multi-Agent Architectures for Real-Time Protein Conformation Folding",
    "abstract": "This paper investigates foundational breakthroughs in generative multi-agent architectures for real-time protein conformation folding. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Generative",
      "Multi-Agent",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "aias",
    "primaryAuthorId": "usr-004",
    "primaryAuthorName": "Eng. Hisham Nabulsi",
    "primaryAuthorEmail": "pending.author@demo.com",
    "primaryAuthorAffiliation": "Amman Software Labs",
    "coAuthors": [
      {
        "id": "coa-1-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-11T11:00:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-002_v1.pdf",
        "fileName": "XM-AIAS-002_Original_Manuscript.pdf",
        "fileSize": 2539520,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "under_review",
    "statusHistory": [
      {
        "id": "sh-1-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-004",
        "changedByName": "Eng. Hisham Nabulsi",
        "changedAt": "2026-04-11T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-1-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-19T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 2,
    "averageScore": 2.1,
    "feedbackPublished": false,
    "plagiarismCheckScore": 5,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-1-1",
        "senderId": "usr-004",
        "senderName": "Eng. Hisham Nabulsi",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-1-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-11T11:00:00Z",
    "updatedAt": "2026-05-13T16:30:00Z"
  },
  {
    "id": "pap-003",
    "paperCode": "XM-AIAS-003",
    "title": "Provable Safety Guarantees in Dynamic Reinforcement Learning Under Adversarial Perturbations",
    "abstract": "This paper investigates foundational breakthroughs in provable safety guarantees in dynamic reinforcement learning under adversarial perturbations. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Provable",
      "Safety",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "aias",
    "primaryAuthorId": "usr-005",
    "primaryAuthorName": "Dr. Noor Al-Majali",
    "primaryAuthorEmail": "correction.author@demo.com",
    "primaryAuthorAffiliation": "Jordan University of Science & Tech",
    "coAuthors": [
      {
        "id": "coa-2-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-2-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-12T11:00:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-003_v1.pdf",
        "fileName": "XM-AIAS-003_Original_Manuscript.pdf",
        "fileSize": 2621440,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "accepted",
    "statusHistory": [
      {
        "id": "sh-2-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-005",
        "changedByName": "Dr. Noor Al-Majali",
        "changedAt": "2026-04-12T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-2-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-20T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-2-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-12T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 6,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-2-1",
        "senderId": "usr-005",
        "senderName": "Dr. Noor Al-Majali",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-2-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-12T11:00:00Z",
    "updatedAt": "2026-05-14T16:30:00Z"
  },
  {
    "id": "pap-004",
    "paperCode": "XM-AIAS-004",
    "title": "Edge Foundation Models: Quantization and Zero-Latency Neural Inference on Embedded RISC-V",
    "abstract": "This paper investigates foundational breakthroughs in edge foundation models: quantization and zero-latency neural inference on embedded risc-v. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Edge",
      "Foundation",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "aias",
    "primaryAuthorId": "usr-013",
    "primaryAuthorName": "Dr. Khalil Ibrahim",
    "primaryAuthorEmail": "author.khalil@university.edu",
    "primaryAuthorAffiliation": "King Fahd University",
    "coAuthors": [
      {
        "id": "coa-3-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-13T11:00:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-004_v1.pdf",
        "fileName": "XM-AIAS-004_Original_Manuscript.pdf",
        "fileSize": 2703360,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-15T16:30:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-004_v2_revised.pdf",
        "fileName": "XM-AIAS-004_Revised_Manuscript_R1.pdf",
        "fileSize": 2754560,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [
      {
        "name": "Benchmark_Code_Artifact.zip",
        "url": "/mock-files/artifacts.zip",
        "size": 3500000
      },
      {
        "name": "Mathematical_Proofs_Appendix.pdf",
        "url": "/mock-files/appendix.pdf",
        "size": 890000
      }
    ],
    "declarationOfOriginality": true,
    "status": "accepted_with_minor_revision",
    "statusHistory": [
      {
        "id": "sh-3-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-013",
        "changedByName": "Dr. Khalil Ibrahim",
        "changedAt": "2026-04-13T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-3-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-21T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-3-3",
        "fromStatus": "under_review",
        "toStatus": "accepted_with_minor_revision",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-13T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted With Minor Revision."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 3.8,
    "feedbackPublished": true,
    "plagiarismCheckScore": 7,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-3-1",
        "senderId": "usr-013",
        "senderName": "Dr. Khalil Ibrahim",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-3-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-13T11:00:00Z",
    "updatedAt": "2026-05-15T16:30:00Z"
  },
  {
    "id": "pap-005",
    "paperCode": "XM-AIAS-005",
    "title": "Hierarchical Attention Mechanisms for Long-Horizon Spatial Reasoning in Robotics",
    "abstract": "This paper investigates foundational breakthroughs in hierarchical attention mechanisms for long-horizon spatial reasoning in robotics. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Hierarchical",
      "Attention",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "aias",
    "primaryAuthorId": "usr-014",
    "primaryAuthorName": "Dr. Nourhan El-Sayed",
    "primaryAuthorEmail": "author.nour@cairo-uni.edu",
    "primaryAuthorAffiliation": "Cairo University",
    "coAuthors": [
      {
        "id": "coa-4-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-4-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-14T11:00:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-005_v1.pdf",
        "fileName": "XM-AIAS-005_Original_Manuscript.pdf",
        "fileSize": 2785280,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-16T16:30:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-005_v2_revised.pdf",
        "fileName": "XM-AIAS-005_Revised_Manuscript_R1.pdf",
        "fileSize": 2836480,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "revision_required",
    "statusHistory": [
      {
        "id": "sh-4-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-014",
        "changedByName": "Dr. Nourhan El-Sayed",
        "changedAt": "2026-04-14T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-4-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-22T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-4-3",
        "fromStatus": "under_review",
        "toStatus": "revision_required",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-14T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Revision Required."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 3.0,
    "feedbackPublished": true,
    "plagiarismCheckScore": 8,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-4-1",
        "senderId": "usr-014",
        "senderName": "Dr. Nourhan El-Sayed",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-4-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-14T11:00:00Z",
    "updatedAt": "2026-05-16T16:30:00Z"
  },
  {
    "id": "pap-006",
    "paperCode": "XM-AIAS-006",
    "title": "Explainable Multi-Modal Diagnosis via Counterfactual Causal Graph Generators",
    "abstract": "This paper investigates foundational breakthroughs in explainable multi-modal diagnosis via counterfactual causal graph generators. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Explainable",
      "Multi-Modal",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "aias",
    "primaryAuthorId": "usr-015",
    "primaryAuthorName": "Eng. Fadi Gemayel",
    "primaryAuthorEmail": "author.fadi@aub.edu.lb",
    "primaryAuthorAffiliation": "American University of Beirut",
    "coAuthors": [
      {
        "id": "coa-5-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-15T11:00:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-006_v1.pdf",
        "fileName": "XM-AIAS-006_Original_Manuscript.pdf",
        "fileSize": 2867200,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-17T16:30:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-006_v2_revised.pdf",
        "fileName": "XM-AIAS-006_Revised_Manuscript_R1.pdf",
        "fileSize": 2918400,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "camera_ready",
    "statusHistory": [
      {
        "id": "sh-5-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-015",
        "changedByName": "Eng. Fadi Gemayel",
        "changedAt": "2026-04-15T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-5-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-23T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-5-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-15T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 9,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-5-1",
        "senderId": "usr-015",
        "senderName": "Eng. Fadi Gemayel",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-5-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-15T11:00:00Z",
    "updatedAt": "2026-05-17T16:30:00Z"
  },
  {
    "id": "pap-007",
    "paperCode": "XM-AIAS-007",
    "title": "Autonomous Threat Modeling in Large Language Model Agents: An Empirical Audit",
    "abstract": "This paper investigates foundational breakthroughs in autonomous threat modeling in large language model agents: an empirical audit. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Autonomous",
      "Threat",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "aias",
    "primaryAuthorId": "usr-016",
    "primaryAuthorName": "Dr. Leila Trabelsi",
    "primaryAuthorEmail": "author.leila@tunis-tech.tn",
    "primaryAuthorAffiliation": "University of Tunis El Manar",
    "coAuthors": [
      {
        "id": "coa-6-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-6-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-16T11:00:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-007_v1.pdf",
        "fileName": "XM-AIAS-007_Original_Manuscript.pdf",
        "fileSize": 2949120,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [
      {
        "name": "Benchmark_Code_Artifact.zip",
        "url": "/mock-files/artifacts.zip",
        "size": 3500000
      },
      {
        "name": "Mathematical_Proofs_Appendix.pdf",
        "url": "/mock-files/appendix.pdf",
        "size": 890000
      }
    ],
    "declarationOfOriginality": true,
    "status": "rejected",
    "statusHistory": [
      {
        "id": "sh-6-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-016",
        "changedByName": "Dr. Leila Trabelsi",
        "changedAt": "2026-04-16T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-6-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-24T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-6-3",
        "fromStatus": "under_review",
        "toStatus": "rejected",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-16T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Rejected."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 2.1,
    "feedbackPublished": true,
    "plagiarismCheckScore": 10,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-6-1",
        "senderId": "usr-016",
        "senderName": "Dr. Leila Trabelsi",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-6-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-16T11:00:00Z",
    "updatedAt": "2026-05-18T16:30:00Z"
  },
  {
    "id": "pap-008",
    "paperCode": "XM-AIAS-008",
    "title": "Self-Supervised Representation Learning for High-Resolution Earth Observation",
    "abstract": "This paper investigates foundational breakthroughs in self-supervised representation learning for high-resolution earth observation. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Self-Supervised",
      "Representation",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "aias",
    "primaryAuthorId": "usr-017",
    "primaryAuthorName": "Dr. Yousef Al-Balushi",
    "primaryAuthorEmail": "author.yousef@squ.edu.om",
    "primaryAuthorAffiliation": "Sultan Qaboos University",
    "coAuthors": [
      {
        "id": "coa-7-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-17T11:00:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-008_v1.pdf",
        "fileName": "XM-AIAS-008_Original_Manuscript.pdf",
        "fileSize": 3031040,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-19T16:30:00Z",
        "fileUrl": "/mock-papers/XM-AIAS-008_v2_revised.pdf",
        "fileName": "XM-AIAS-008_Revised_Manuscript_R1.pdf",
        "fileSize": 3082240,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "scheduled",
    "statusHistory": [
      {
        "id": "sh-7-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-017",
        "changedByName": "Dr. Yousef Al-Balushi",
        "changedAt": "2026-04-17T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-7-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-25T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-7-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-17T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 11,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-7-1",
        "senderId": "usr-017",
        "senderName": "Dr. Yousef Al-Balushi",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-7-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": "d1-s4",
    "scheduledRoom": "Hall A (Ammon)",
    "scheduledTimeSlot": "12:00 - 13:30",
    "createdAt": "2026-04-17T11:00:00Z",
    "updatedAt": "2026-05-19T16:30:00Z"
  },
  {
    "id": "pap-009",
    "paperCode": "XM-NDNC-009",
    "title": "Deterministic Terahertz Wireless Mesh Fabrics for Ultra-Reliable Low-Latency 6G",
    "abstract": "This paper investigates foundational breakthroughs in deterministic terahertz wireless mesh fabrics for ultra-reliable low-latency 6g. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Deterministic",
      "Terahertz",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ndnc",
    "primaryAuthorId": "usr-018",
    "primaryAuthorName": "Dr. Dana Al-Qahtani",
    "primaryAuthorEmail": "author.dana@kku.edu.sa",
    "primaryAuthorAffiliation": "King Khalid University",
    "coAuthors": [
      {
        "id": "coa-8-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-8-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-18T11:00:00Z",
        "fileUrl": "/mock-papers/XM-NDNC-009_v1.pdf",
        "fileName": "XM-NDNC-009_Original_Manuscript.pdf",
        "fileSize": 3112960,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "submitted",
    "statusHistory": [
      {
        "id": "sh-8-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-018",
        "changedByName": "Dr. Dana Al-Qahtani",
        "changedAt": "2026-04-18T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      }
    ],
    "assignedReviewerIds": [],
    "reviewsCount": 0,
    "reviewsCompleted": 0,
    "averageScore": null,
    "feedbackPublished": false,
    "plagiarismCheckScore": 4,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-8-1",
        "senderId": "usr-018",
        "senderName": "Dr. Dana Al-Qahtani",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-8-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-18T11:00:00Z",
    "updatedAt": "2026-05-20T16:30:00Z"
  },
  {
    "id": "pap-010",
    "paperCode": "XM-NDNC-010",
    "title": "Byzantine Fault Tolerant Consensus with Sub-Millisecond Finality in Asynchronous Networks",
    "abstract": "This paper investigates foundational breakthroughs in byzantine fault tolerant consensus with sub-millisecond finality in asynchronous networks. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Byzantine",
      "Fault",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ndnc",
    "primaryAuthorId": "usr-019",
    "primaryAuthorName": "Eng. Marwan Haddadin",
    "primaryAuthorEmail": "author.marwan@yu.edu.jo",
    "primaryAuthorAffiliation": "Yarmouk University",
    "coAuthors": [
      {
        "id": "coa-9-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-19T11:00:00Z",
        "fileUrl": "/mock-papers/XM-NDNC-010_v1.pdf",
        "fileName": "XM-NDNC-010_Original_Manuscript.pdf",
        "fileSize": 3194880,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [
      {
        "name": "Benchmark_Code_Artifact.zip",
        "url": "/mock-files/artifacts.zip",
        "size": 3500000
      },
      {
        "name": "Mathematical_Proofs_Appendix.pdf",
        "url": "/mock-files/appendix.pdf",
        "size": 890000
      }
    ],
    "declarationOfOriginality": true,
    "status": "under_review",
    "statusHistory": [
      {
        "id": "sh-9-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-019",
        "changedByName": "Eng. Marwan Haddadin",
        "changedAt": "2026-04-19T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-9-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-27T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 1,
    "averageScore": 2.1,
    "feedbackPublished": false,
    "plagiarismCheckScore": 5,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-9-1",
        "senderId": "usr-019",
        "senderName": "Eng. Marwan Haddadin",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-9-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-19T11:00:00Z",
    "updatedAt": "2026-05-21T16:30:00Z"
  },
  {
    "id": "pap-011",
    "paperCode": "XM-NDNC-011",
    "title": "Zero-Trust Microsegmentation for Multi-Tenant Hybrid Cloud Enclaves",
    "abstract": "This paper investigates foundational breakthroughs in zero-trust microsegmentation for multi-tenant hybrid cloud enclaves. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Zero-Trust",
      "Microsegmentation",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ndnc",
    "primaryAuthorId": "usr-020",
    "primaryAuthorName": "Dr. Layla Cherif",
    "primaryAuthorEmail": "author.layla@sorbonne.fr",
    "primaryAuthorAffiliation": "Sorbonne Universit\u00e9",
    "coAuthors": [
      {
        "id": "coa-10-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-10-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-20T11:00:00Z",
        "fileUrl": "/mock-papers/XM-NDNC-011_v1.pdf",
        "fileName": "XM-NDNC-011_Original_Manuscript.pdf",
        "fileSize": 3276800,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "accepted",
    "statusHistory": [
      {
        "id": "sh-10-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-020",
        "changedByName": "Dr. Layla Cherif",
        "changedAt": "2026-04-20T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-10-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-18T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-10-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-10T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 6,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-10-1",
        "senderId": "usr-020",
        "senderName": "Dr. Layla Cherif",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-10-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-20T11:00:00Z",
    "updatedAt": "2026-05-12T16:30:00Z"
  },
  {
    "id": "pap-012",
    "paperCode": "XM-NDNC-012",
    "title": "Self-Healing Distributed Routing in Constrained Edge-Cloud Environments",
    "abstract": "This paper investigates foundational breakthroughs in self-healing distributed routing in constrained edge-cloud environments. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Self-Healing",
      "Distributed",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ndnc",
    "primaryAuthorId": "usr-021",
    "primaryAuthorName": "Mustafa Demir",
    "primaryAuthorEmail": "author.mustafa@itu.edu.tr",
    "primaryAuthorAffiliation": "Istanbul Technical University",
    "coAuthors": [
      {
        "id": "coa-11-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-21T11:00:00Z",
        "fileUrl": "/mock-papers/XM-NDNC-012_v1.pdf",
        "fileName": "XM-NDNC-012_Original_Manuscript.pdf",
        "fileSize": 3358720,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-13T16:30:00Z",
        "fileUrl": "/mock-papers/XM-NDNC-012_v2_revised.pdf",
        "fileName": "XM-NDNC-012_Revised_Manuscript_R1.pdf",
        "fileSize": 3409920,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "revision_required",
    "statusHistory": [
      {
        "id": "sh-11-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-021",
        "changedByName": "Mustafa Demir",
        "changedAt": "2026-04-21T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-11-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-19T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-11-3",
        "fromStatus": "under_review",
        "toStatus": "revision_required",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-11T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Revision Required."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 3.0,
    "feedbackPublished": true,
    "plagiarismCheckScore": 7,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-11-1",
        "senderId": "usr-021",
        "senderName": "Mustafa Demir",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-11-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-21T11:00:00Z",
    "updatedAt": "2026-05-13T16:30:00Z"
  },
  {
    "id": "pap-013",
    "paperCode": "XM-NDNC-013",
    "title": "Software-Defined Resilient Inter-Datacenter Optical Topologies via Deep Reinforcement Control",
    "abstract": "This paper investigates foundational breakthroughs in software-defined resilient inter-datacenter optical topologies via deep reinforcement control. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Software-Defined",
      "Resilient",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ndnc",
    "primaryAuthorId": "usr-022",
    "primaryAuthorName": "Dr. Sarah Thornton",
    "primaryAuthorEmail": "author.sarah@cam.ac.uk",
    "primaryAuthorAffiliation": "University of Cambridge",
    "coAuthors": [
      {
        "id": "coa-12-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-12-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-22T11:00:00Z",
        "fileUrl": "/mock-papers/XM-NDNC-013_v1.pdf",
        "fileName": "XM-NDNC-013_Original_Manuscript.pdf",
        "fileSize": 3440640,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-14T16:30:00Z",
        "fileUrl": "/mock-papers/XM-NDNC-013_v2_revised.pdf",
        "fileName": "XM-NDNC-013_Revised_Manuscript_R1.pdf",
        "fileSize": 3491840,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [
      {
        "name": "Benchmark_Code_Artifact.zip",
        "url": "/mock-files/artifacts.zip",
        "size": 3500000
      },
      {
        "name": "Mathematical_Proofs_Appendix.pdf",
        "url": "/mock-files/appendix.pdf",
        "size": 890000
      }
    ],
    "declarationOfOriginality": true,
    "status": "camera_ready",
    "statusHistory": [
      {
        "id": "sh-12-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-022",
        "changedByName": "Dr. Sarah Thornton",
        "changedAt": "2026-04-22T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-12-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-20T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-12-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-12T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 8,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-12-1",
        "senderId": "usr-022",
        "senderName": "Dr. Sarah Thornton",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-12-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-22T11:00:00Z",
    "updatedAt": "2026-05-14T16:30:00Z"
  },
  {
    "id": "pap-014",
    "paperCode": "XM-NDNC-014",
    "title": "Decentralized State-Machine Replication for Cross-Border Sovereign Data Trusts",
    "abstract": "This paper investigates foundational breakthroughs in decentralized state-machine replication for cross-border sovereign data trusts. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Decentralized",
      "State-Machine",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ndnc",
    "primaryAuthorId": "usr-023",
    "primaryAuthorName": "Ahmad Al-Nsour",
    "primaryAuthorEmail": "attendee.ahmad@fintech.jo",
    "primaryAuthorAffiliation": "Amman Fintech Exchange",
    "coAuthors": [
      {
        "id": "coa-13-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-23T11:00:00Z",
        "fileUrl": "/mock-papers/XM-NDNC-014_v1.pdf",
        "fileName": "XM-NDNC-014_Original_Manuscript.pdf",
        "fileSize": 3522560,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-15T16:30:00Z",
        "fileUrl": "/mock-papers/XM-NDNC-014_v2_revised.pdf",
        "fileName": "XM-NDNC-014_Revised_Manuscript_R1.pdf",
        "fileSize": 3573760,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "scheduled",
    "statusHistory": [
      {
        "id": "sh-13-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-023",
        "changedByName": "Ahmad Al-Nsour",
        "changedAt": "2026-04-23T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-13-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-21T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-13-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-13T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 9,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-13-1",
        "senderId": "usr-023",
        "senderName": "Ahmad Al-Nsour",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-13-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": "Hall A (Ammon)",
    "scheduledTimeSlot": "12:00 - 13:30",
    "createdAt": "2026-04-23T11:00:00Z",
    "updatedAt": "2026-05-15T16:30:00Z"
  },
  {
    "id": "pap-015",
    "paperCode": "XM-NDNC-015",
    "title": "Congestion-Free RDMA Over Converged Ethernet for Hyper-Scale AI Training Clusters",
    "abstract": "This paper investigates foundational breakthroughs in congestion-free rdma over converged ethernet for hyper-scale ai training clusters. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Congestion-Free",
      "RDMA",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ndnc",
    "primaryAuthorId": "usr-024",
    "primaryAuthorName": "Fatima Al-Suwaidi",
    "primaryAuthorEmail": "attendee.fatima@bank.ae",
    "primaryAuthorAffiliation": "Emirates National Bank",
    "coAuthors": [
      {
        "id": "coa-14-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-14-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-24T11:00:00Z",
        "fileUrl": "/mock-papers/XM-NDNC-015_v1.pdf",
        "fileName": "XM-NDNC-015_Original_Manuscript.pdf",
        "fileSize": 3604480,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "rejected",
    "statusHistory": [
      {
        "id": "sh-14-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-024",
        "changedByName": "Fatima Al-Suwaidi",
        "changedAt": "2026-04-24T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-14-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-22T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-14-3",
        "fromStatus": "under_review",
        "toStatus": "rejected",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-14T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Rejected."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007"
    ],
    "reviewsCount": 2,
    "reviewsCompleted": 2,
    "averageScore": 2.1,
    "feedbackPublished": true,
    "plagiarismCheckScore": 10,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-14-1",
        "senderId": "usr-024",
        "senderName": "Fatima Al-Suwaidi",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-14-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-24T11:00:00Z",
    "updatedAt": "2026-05-16T16:30:00Z"
  },
  {
    "id": "pap-016",
    "paperCode": "XM-ECPS-016",
    "title": "Lattice-Based Post-Quantum Digital Signatures for Resource-Constrained Industrial IoT",
    "abstract": "This paper investigates foundational breakthroughs in lattice-based post-quantum digital signatures for resource-constrained industrial iot. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Lattice-Based",
      "Post-Quantum",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ecps",
    "primaryAuthorId": "usr-025",
    "primaryAuthorName": "Karim Bouazizi",
    "primaryAuthorEmail": "attendee.karim@startup.co",
    "primaryAuthorAffiliation": "Maghreb CleanGrid",
    "coAuthors": [
      {
        "id": "coa-15-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-10T11:00:00Z",
        "fileUrl": "/mock-papers/XM-ECPS-016_v1.pdf",
        "fileName": "XM-ECPS-016_Original_Manuscript.pdf",
        "fileSize": 3686400,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [
      {
        "name": "Benchmark_Code_Artifact.zip",
        "url": "/mock-files/artifacts.zip",
        "size": 3500000
      },
      {
        "name": "Mathematical_Proofs_Appendix.pdf",
        "url": "/mock-files/appendix.pdf",
        "size": 890000
      }
    ],
    "declarationOfOriginality": true,
    "status": "submitted",
    "statusHistory": [
      {
        "id": "sh-15-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-025",
        "changedByName": "Karim Bouazizi",
        "changedAt": "2026-04-10T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      }
    ],
    "assignedReviewerIds": [],
    "reviewsCount": 0,
    "reviewsCompleted": 0,
    "averageScore": null,
    "feedbackPublished": false,
    "plagiarismCheckScore": 11,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-15-1",
        "senderId": "usr-025",
        "senderName": "Karim Bouazizi",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-15-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-10T11:00:00Z",
    "updatedAt": "2026-05-17T16:30:00Z"
  },
  {
    "id": "pap-017",
    "paperCode": "XM-ECPS-017",
    "title": "Hardware Enclaves Against Microarchitectural Speculative Execution Side-Channels",
    "abstract": "This paper investigates foundational breakthroughs in hardware enclaves against microarchitectural speculative execution side-channels. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Hardware",
      "Enclaves",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ecps",
    "primaryAuthorId": "usr-026",
    "primaryAuthorName": "Mona Al-Kabariti",
    "primaryAuthorEmail": "attendee.mona@telecom.jo",
    "primaryAuthorAffiliation": "Orange Jordan R&D",
    "coAuthors": [
      {
        "id": "coa-16-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-16-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-11T11:00:00Z",
        "fileUrl": "/mock-papers/XM-ECPS-017_v1.pdf",
        "fileName": "XM-ECPS-017_Original_Manuscript.pdf",
        "fileSize": 3768320,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "under_review",
    "statusHistory": [
      {
        "id": "sh-16-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-026",
        "changedByName": "Mona Al-Kabariti",
        "changedAt": "2026-04-11T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-16-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-24T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 2,
    "averageScore": 2.1,
    "feedbackPublished": false,
    "plagiarismCheckScore": 4,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-16-1",
        "senderId": "usr-026",
        "senderName": "Mona Al-Kabariti",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-16-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-11T11:00:00Z",
    "updatedAt": "2026-05-18T16:30:00Z"
  },
  {
    "id": "pap-018",
    "paperCode": "XM-ECPS-018",
    "title": "Differential Privacy in Federated Medical Learning Without Utility Degradation",
    "abstract": "This paper investigates foundational breakthroughs in differential privacy in federated medical learning without utility degradation. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Differential",
      "Privacy",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ecps",
    "primaryAuthorId": "usr-027",
    "primaryAuthorName": "Rashed Al-Dossary",
    "primaryAuthorEmail": "attendee.rashed@energy.sa",
    "primaryAuthorAffiliation": "Aramco Carbon Solutions",
    "coAuthors": [
      {
        "id": "coa-17-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-12T11:00:00Z",
        "fileUrl": "/mock-papers/XM-ECPS-018_v1.pdf",
        "fileName": "XM-ECPS-018_Original_Manuscript.pdf",
        "fileSize": 3850240,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "accepted",
    "statusHistory": [
      {
        "id": "sh-17-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-027",
        "changedByName": "Rashed Al-Dossary",
        "changedAt": "2026-04-12T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-17-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-25T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-17-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-17T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 5,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-17-1",
        "senderId": "usr-027",
        "senderName": "Rashed Al-Dossary",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-17-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-12T11:00:00Z",
    "updatedAt": "2026-05-19T16:30:00Z"
  },
  {
    "id": "pap-019",
    "paperCode": "XM-ECPS-019",
    "title": "Zero-Knowledge Proofs for Verifiable Credential Exchange in Sovereign Digital Identity",
    "abstract": "This paper investigates foundational breakthroughs in zero-knowledge proofs for verifiable credential exchange in sovereign digital identity. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Zero-Knowledge",
      "Proofs",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ecps",
    "primaryAuthorId": "usr-028",
    "primaryAuthorName": "Lina Al-Smadi",
    "primaryAuthorEmail": "attendee.lina@hu.edu.jo",
    "primaryAuthorAffiliation": "Hashemite University",
    "coAuthors": [
      {
        "id": "coa-18-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-18-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-13T11:00:00Z",
        "fileUrl": "/mock-papers/XM-ECPS-019_v1.pdf",
        "fileName": "XM-ECPS-019_Original_Manuscript.pdf",
        "fileSize": 3932160,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-20T16:30:00Z",
        "fileUrl": "/mock-papers/XM-ECPS-019_v2_revised.pdf",
        "fileName": "XM-ECPS-019_Revised_Manuscript_R1.pdf",
        "fileSize": 3983360,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [
      {
        "name": "Benchmark_Code_Artifact.zip",
        "url": "/mock-files/artifacts.zip",
        "size": 3500000
      },
      {
        "name": "Mathematical_Proofs_Appendix.pdf",
        "url": "/mock-files/appendix.pdf",
        "size": 890000
      }
    ],
    "declarationOfOriginality": true,
    "status": "accepted_with_minor_revision",
    "statusHistory": [
      {
        "id": "sh-18-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-028",
        "changedByName": "Lina Al-Smadi",
        "changedAt": "2026-04-13T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-18-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-26T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-18-3",
        "fromStatus": "under_review",
        "toStatus": "accepted_with_minor_revision",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-18T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted With Minor Revision."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 3.8,
    "feedbackPublished": true,
    "plagiarismCheckScore": 6,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-18-1",
        "senderId": "usr-028",
        "senderName": "Lina Al-Smadi",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-18-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-13T11:00:00Z",
    "updatedAt": "2026-05-20T16:30:00Z"
  },
  {
    "id": "pap-020",
    "paperCode": "XM-ECPS-020",
    "title": "Autonomous Cyber Threat Hunting in SCADA Power Grids Using GNN Flow Representations",
    "abstract": "This paper investigates foundational breakthroughs in autonomous cyber threat hunting in scada power grids using gnn flow representations. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Autonomous",
      "Cyber",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ecps",
    "primaryAuthorId": "usr-029",
    "primaryAuthorName": "Omar Al-Fiqi",
    "primaryAuthorEmail": "attendee.omar@techhub.eg",
    "primaryAuthorAffiliation": "Cairo Smart Systems",
    "coAuthors": [
      {
        "id": "coa-19-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-14T11:00:00Z",
        "fileUrl": "/mock-papers/XM-ECPS-020_v1.pdf",
        "fileName": "XM-ECPS-020_Original_Manuscript.pdf",
        "fileSize": 4014080,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-21T16:30:00Z",
        "fileUrl": "/mock-papers/XM-ECPS-020_v2_revised.pdf",
        "fileName": "XM-ECPS-020_Revised_Manuscript_R1.pdf",
        "fileSize": 4065280,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "camera_ready",
    "statusHistory": [
      {
        "id": "sh-19-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-029",
        "changedByName": "Omar Al-Fiqi",
        "changedAt": "2026-04-14T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-19-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-27T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-19-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-19T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 7,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-19-1",
        "senderId": "usr-029",
        "senderName": "Omar Al-Fiqi",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-19-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-14T11:00:00Z",
    "updatedAt": "2026-05-21T16:30:00Z"
  },
  {
    "id": "pap-021",
    "paperCode": "XM-ECPS-021",
    "title": "Resilience Analysis of Critical Water Infrastructure Under Coordinated Cyber-Physical Exploits",
    "abstract": "This paper investigates foundational breakthroughs in resilience analysis of critical water infrastructure under coordinated cyber-physical exploits. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Resilience",
      "Analysis",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ecps",
    "primaryAuthorId": "usr-030",
    "primaryAuthorName": "Dr. Huda Al-Thani",
    "primaryAuthorEmail": "attendee.huda@qu.edu.qa",
    "primaryAuthorAffiliation": "Qatar University",
    "coAuthors": [
      {
        "id": "coa-20-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-20-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-15T11:00:00Z",
        "fileUrl": "/mock-papers/XM-ECPS-021_v1.pdf",
        "fileName": "XM-ECPS-021_Original_Manuscript.pdf",
        "fileSize": 4096000,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-12T16:30:00Z",
        "fileUrl": "/mock-papers/XM-ECPS-021_v2_revised.pdf",
        "fileName": "XM-ECPS-021_Revised_Manuscript_R1.pdf",
        "fileSize": 4147200,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "scheduled",
    "statusHistory": [
      {
        "id": "sh-20-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-030",
        "changedByName": "Dr. Huda Al-Thani",
        "changedAt": "2026-04-15T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-20-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-18T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-20-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-10T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 8,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-20-1",
        "senderId": "usr-030",
        "senderName": "Dr. Huda Al-Thani",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-20-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": "d2-s2",
    "scheduledRoom": "Hall A (Ammon)",
    "scheduledTimeSlot": "12:00 - 13:30",
    "createdAt": "2026-04-15T11:00:00Z",
    "updatedAt": "2026-05-12T16:30:00Z"
  },
  {
    "id": "pap-022",
    "paperCode": "XM-ECPS-022",
    "title": "Provably Secure Memory Tagging Extensions for Bare-Metal Cloud Virtualization",
    "abstract": "This paper investigates foundational breakthroughs in provably secure memory tagging extensions for bare-metal cloud virtualization. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Provably",
      "Secure",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ecps",
    "primaryAuthorId": "usr-031",
    "primaryAuthorName": "Dr. Alexander Meyer",
    "primaryAuthorEmail": "researcher.alex@ethz.ch",
    "primaryAuthorAffiliation": "ETH Zurich",
    "coAuthors": [
      {
        "id": "coa-21-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-16T11:00:00Z",
        "fileUrl": "/mock-papers/XM-ECPS-022_v1.pdf",
        "fileName": "XM-ECPS-022_Original_Manuscript.pdf",
        "fileSize": 4177920,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [
      {
        "name": "Benchmark_Code_Artifact.zip",
        "url": "/mock-files/artifacts.zip",
        "size": 3500000
      },
      {
        "name": "Mathematical_Proofs_Appendix.pdf",
        "url": "/mock-files/appendix.pdf",
        "size": 890000
      }
    ],
    "declarationOfOriginality": true,
    "status": "under_review",
    "statusHistory": [
      {
        "id": "sh-21-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-031",
        "changedByName": "Dr. Alexander Meyer",
        "changedAt": "2026-04-16T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-21-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-19T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007"
    ],
    "reviewsCount": 2,
    "reviewsCompleted": 1,
    "averageScore": 2.1,
    "feedbackPublished": false,
    "plagiarismCheckScore": 9,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-21-1",
        "senderId": "usr-031",
        "senderName": "Dr. Alexander Meyer",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-21-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-16T11:00:00Z",
    "updatedAt": "2026-05-13T16:30:00Z"
  },
  {
    "id": "pap-023",
    "paperCode": "XM-ECPS-023",
    "title": "Formal Verification of Smart Contract Financial Primitives Under Adversarial Flash-Loans",
    "abstract": "This paper investigates foundational breakthroughs in formal verification of smart contract financial primitives under adversarial flash-loans. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Formal",
      "Verification",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "ecps",
    "primaryAuthorId": "usr-032",
    "primaryAuthorName": "Prof. Wei Chen",
    "primaryAuthorEmail": "researcher.chen@tsinghua.edu.cn",
    "primaryAuthorAffiliation": "Tsinghua University",
    "coAuthors": [
      {
        "id": "coa-22-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-22-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-17T11:00:00Z",
        "fileUrl": "/mock-papers/XM-ECPS-023_v1.pdf",
        "fileName": "XM-ECPS-023_Original_Manuscript.pdf",
        "fileSize": 4259840,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "rejected",
    "statusHistory": [
      {
        "id": "sh-22-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-032",
        "changedByName": "Prof. Wei Chen",
        "changedAt": "2026-04-17T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-22-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-20T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-22-3",
        "fromStatus": "under_review",
        "toStatus": "rejected",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-12T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Rejected."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 2.1,
    "feedbackPublished": true,
    "plagiarismCheckScore": 10,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-22-1",
        "senderId": "usr-032",
        "senderName": "Prof. Wei Chen",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-22-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-17T11:00:00Z",
    "updatedAt": "2026-05-14T16:30:00Z"
  },
  {
    "id": "pap-024",
    "paperCode": "XM-CESC-024",
    "title": "Carbon-Aware Cloud Workflow Scheduling Using Neural Renewable Energy Predictors",
    "abstract": "This paper investigates foundational breakthroughs in carbon-aware cloud workflow scheduling using neural renewable energy predictors. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Carbon-Aware",
      "Cloud",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "cesc",
    "primaryAuthorId": "usr-033",
    "primaryAuthorName": "Dr. Priya Sharma",
    "primaryAuthorEmail": "researcher.priya@iitb.ac.in",
    "primaryAuthorAffiliation": "IIT Bombay",
    "coAuthors": [
      {
        "id": "coa-23-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-18T11:00:00Z",
        "fileUrl": "/mock-papers/XM-CESC-024_v1.pdf",
        "fileName": "XM-CESC-024_Original_Manuscript.pdf",
        "fileSize": 4341760,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "submitted",
    "statusHistory": [
      {
        "id": "sh-23-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-033",
        "changedByName": "Dr. Priya Sharma",
        "changedAt": "2026-04-18T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      }
    ],
    "assignedReviewerIds": [],
    "reviewsCount": 0,
    "reviewsCompleted": 0,
    "averageScore": null,
    "feedbackPublished": false,
    "plagiarismCheckScore": 11,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-23-1",
        "senderId": "usr-033",
        "senderName": "Dr. Priya Sharma",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-23-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-18T11:00:00Z",
    "updatedAt": "2026-05-15T16:30:00Z"
  },
  {
    "id": "pap-025",
    "paperCode": "XM-CESC-025",
    "title": "Thermodynamic Optimization of Immersion-Cooled High-Density Compute Clusters",
    "abstract": "This paper investigates foundational breakthroughs in thermodynamic optimization of immersion-cooled high-density compute clusters. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Thermodynamic",
      "Optimization",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "cesc",
    "primaryAuthorId": "usr-034",
    "primaryAuthorName": "Dr. Diego Santos",
    "primaryAuthorEmail": "researcher.diego@usp.br",
    "primaryAuthorAffiliation": "University of S\u00e3o Paulo",
    "coAuthors": [
      {
        "id": "coa-24-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-24-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-19T11:00:00Z",
        "fileUrl": "/mock-papers/XM-CESC-025_v1.pdf",
        "fileName": "XM-CESC-025_Original_Manuscript.pdf",
        "fileSize": 4423680,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [
      {
        "name": "Benchmark_Code_Artifact.zip",
        "url": "/mock-files/artifacts.zip",
        "size": 3500000
      },
      {
        "name": "Mathematical_Proofs_Appendix.pdf",
        "url": "/mock-files/appendix.pdf",
        "size": 890000
      }
    ],
    "declarationOfOriginality": true,
    "status": "under_review",
    "statusHistory": [
      {
        "id": "sh-24-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-034",
        "changedByName": "Dr. Diego Santos",
        "changedAt": "2026-04-19T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-24-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-22T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 2,
    "averageScore": 2.1,
    "feedbackPublished": false,
    "plagiarismCheckScore": 4,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-24-1",
        "senderId": "usr-034",
        "senderName": "Dr. Diego Santos",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-24-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-19T11:00:00Z",
    "updatedAt": "2026-05-16T16:30:00Z"
  },
  {
    "id": "pap-026",
    "paperCode": "XM-CESC-026",
    "title": "Low-Power Neuromorphic Silicon for Real-Time Sensor Processing at the Edge",
    "abstract": "This paper investigates foundational breakthroughs in low-power neuromorphic silicon for real-time sensor processing at the edge. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Low-Power",
      "Neuromorphic",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "cesc",
    "primaryAuthorId": "usr-035",
    "primaryAuthorName": "Sofia Rossi",
    "primaryAuthorEmail": "researcher.sofia@upm.es",
    "primaryAuthorAffiliation": "Universidad Polit\u00e9cnica de Madrid",
    "coAuthors": [
      {
        "id": "coa-25-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 1,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-20T11:00:00Z",
        "fileUrl": "/mock-papers/XM-CESC-026_v1.pdf",
        "fileName": "XM-CESC-026_Original_Manuscript.pdf",
        "fileSize": 4505600,
        "notes": "Initial submission for double-blind peer review."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "accepted",
    "statusHistory": [
      {
        "id": "sh-25-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-035",
        "changedByName": "Sofia Rossi",
        "changedAt": "2026-04-20T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-25-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-23T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-25-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-15T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 5,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-25-1",
        "senderId": "usr-035",
        "senderName": "Sofia Rossi",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-25-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-20T11:00:00Z",
    "updatedAt": "2026-05-17T16:30:00Z"
  },
  {
    "id": "pap-027",
    "paperCode": "XM-CESC-027",
    "title": "Life-Cycle Carbon Footprint Auditing in Sovereign Cloud Data Centers",
    "abstract": "This paper investigates foundational breakthroughs in life-cycle carbon footprint auditing in sovereign cloud data centers. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Life-Cycle",
      "Carbon",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "cesc",
    "primaryAuthorId": "usr-036",
    "primaryAuthorName": "Lucas Mueller",
    "primaryAuthorEmail": "researcher.lucas@tum.de",
    "primaryAuthorAffiliation": "TU Munich",
    "coAuthors": [
      {
        "id": "coa-26-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-26-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-21T11:00:00Z",
        "fileUrl": "/mock-papers/XM-CESC-027_v1.pdf",
        "fileName": "XM-CESC-027_Original_Manuscript.pdf",
        "fileSize": 4587520,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-18T16:30:00Z",
        "fileUrl": "/mock-papers/XM-CESC-027_v2_revised.pdf",
        "fileName": "XM-CESC-027_Revised_Manuscript_R1.pdf",
        "fileSize": 4638720,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "accepted_with_minor_revision",
    "statusHistory": [
      {
        "id": "sh-26-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-036",
        "changedByName": "Lucas Mueller",
        "changedAt": "2026-04-21T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-26-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-24T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-26-3",
        "fromStatus": "under_review",
        "toStatus": "accepted_with_minor_revision",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-16T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted With Minor Revision."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 3.8,
    "feedbackPublished": true,
    "plagiarismCheckScore": 6,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-26-1",
        "senderId": "usr-036",
        "senderName": "Lucas Mueller",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-26-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-21T11:00:00Z",
    "updatedAt": "2026-05-18T16:30:00Z"
  },
  {
    "id": "pap-028",
    "paperCode": "XM-CESC-028",
    "title": "Circular Electronics: Automated Rare-Earth Recovery Modeling via Deep Vision Inspection",
    "abstract": "This paper investigates foundational breakthroughs in circular electronics: automated rare-earth recovery modeling via deep vision inspection. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Circular",
      "Electronics:",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "cesc",
    "primaryAuthorId": "usr-037",
    "primaryAuthorName": "Zainab Mortada",
    "primaryAuthorEmail": "researcher.zainab@bau.edu.lb",
    "primaryAuthorAffiliation": "Beirut Arab University",
    "coAuthors": [
      {
        "id": "coa-27-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-22T11:00:00Z",
        "fileUrl": "/mock-papers/XM-CESC-028_v1.pdf",
        "fileName": "XM-CESC-028_Original_Manuscript.pdf",
        "fileSize": 4669440,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-19T16:30:00Z",
        "fileUrl": "/mock-papers/XM-CESC-028_v2_revised.pdf",
        "fileName": "XM-CESC-028_Revised_Manuscript_R1.pdf",
        "fileSize": 4720640,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [
      {
        "name": "Benchmark_Code_Artifact.zip",
        "url": "/mock-files/artifacts.zip",
        "size": 3500000
      },
      {
        "name": "Mathematical_Proofs_Appendix.pdf",
        "url": "/mock-files/appendix.pdf",
        "size": 890000
      }
    ],
    "declarationOfOriginality": true,
    "status": "camera_ready",
    "statusHistory": [
      {
        "id": "sh-27-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-037",
        "changedByName": "Zainab Mortada",
        "changedAt": "2026-04-22T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-27-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-25T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-27-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-17T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 7,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-27-1",
        "senderId": "usr-037",
        "senderName": "Zainab Mortada",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-27-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-22T11:00:00Z",
    "updatedAt": "2026-05-19T16:30:00Z"
  },
  {
    "id": "pap-029",
    "paperCode": "XM-CESC-029",
    "title": "Grid-Interactive Data Centers as Flexible Virtual Power Plants in Smart Grids",
    "abstract": "This paper investigates foundational breakthroughs in grid-interactive data centers as flexible virtual power plants in smart grids. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Grid-Interactive",
      "Data",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "cesc",
    "primaryAuthorId": "usr-038",
    "primaryAuthorName": "Dr. Tariq Al-Harbi",
    "primaryAuthorEmail": "researcher.tariq@uqu.edu.sa",
    "primaryAuthorAffiliation": "Umm Al-Qura University",
    "coAuthors": [
      {
        "id": "coa-28-1",
        "name": "Prof. Tariq Al-Husseini",
        "email": "tariq.h@rsi.org.jo",
        "affiliation": "Royal Scientific Institute",
        "country": "Jordan",
        "isCorresponding": false
      },
      {
        "id": "coa-28-2",
        "name": "Dr. Sarah Jenkins",
        "email": "s.jenkins@oxford.ac.uk",
        "affiliation": "University of Oxford",
        "country": "United Kingdom",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-23T11:00:00Z",
        "fileUrl": "/mock-papers/XM-CESC-029_v1.pdf",
        "fileName": "XM-CESC-029_Original_Manuscript.pdf",
        "fileSize": 4751360,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-20T16:30:00Z",
        "fileUrl": "/mock-papers/XM-CESC-029_v2_revised.pdf",
        "fileName": "XM-CESC-029_Revised_Manuscript_R1.pdf",
        "fileSize": 4802560,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "scheduled",
    "statusHistory": [
      {
        "id": "sh-28-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-038",
        "changedByName": "Dr. Tariq Al-Harbi",
        "changedAt": "2026-04-23T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-28-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-26T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-28-3",
        "fromStatus": "under_review",
        "toStatus": "accepted",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-18T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Accepted."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 4.5,
    "feedbackPublished": true,
    "plagiarismCheckScore": 8,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-28-1",
        "senderId": "usr-038",
        "senderName": "Dr. Tariq Al-Harbi",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-28-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": "Hall A (Ammon)",
    "scheduledTimeSlot": "12:00 - 13:30",
    "createdAt": "2026-04-23T11:00:00Z",
    "updatedAt": "2026-05-20T16:30:00Z"
  },
  {
    "id": "pap-030",
    "paperCode": "XM-CESC-030",
    "title": "Energy-Proportional Optical Interconnects for Exascale Computing Fabrics",
    "abstract": "This paper investigates foundational breakthroughs in energy-proportional optical interconnects for exascale computing fabrics. We develop a novel algorithmic framework verified across high-concurrency benchmarks, demonstrating a 38.4% improvement in execution latency and mathematically proven convergence under adversarial constraints. Comprehensive empirical ablations validate theoretical bounds across varied workload distributions.",
    "keywords": [
      "Energy-Proportional",
      "Optical",
      "Distributed Computing",
      "Optimization",
      "Security"
    ],
    "trackId": "cesc",
    "primaryAuthorId": "usr-039",
    "primaryAuthorName": "Maryam Al-Jarrah",
    "primaryAuthorEmail": "researcher.maryam@just.edu.jo",
    "primaryAuthorAffiliation": "Jordan University of Science & Tech",
    "coAuthors": [
      {
        "id": "coa-29-1",
        "name": "Dr. Elena Rostova",
        "email": "elena.rostova@zcr.ethz.ch",
        "affiliation": "Zurich Center for Robotics",
        "country": "Switzerland",
        "isCorresponding": false
      }
    ],
    "currentVersion": 2,
    "versions": [
      {
        "versionNumber": 1,
        "uploadedAt": "2026-04-24T11:00:00Z",
        "fileUrl": "/mock-papers/XM-CESC-030_v1.pdf",
        "fileName": "XM-CESC-030_Original_Manuscript.pdf",
        "fileSize": 4833280,
        "notes": "Initial submission for double-blind peer review."
      },
      {
        "versionNumber": 2,
        "uploadedAt": "2026-05-21T16:30:00Z",
        "fileUrl": "/mock-papers/XM-CESC-030_v2_revised.pdf",
        "fileName": "XM-CESC-030_Revised_Manuscript_R1.pdf",
        "fileSize": 4884480,
        "notes": "Addressed reviewer comments regarding experimental baselines and ablation tests."
      }
    ],
    "supplementaryFiles": [],
    "declarationOfOriginality": true,
    "status": "revision_required",
    "statusHistory": [
      {
        "id": "sh-29-1",
        "fromStatus": "submitted",
        "toStatus": "submitted",
        "changedBy": "usr-039",
        "changedByName": "Maryam Al-Jarrah",
        "changedAt": "2026-04-24T11:00:00Z",
        "note": "Manuscript received and entered into the editorial tracking queue."
      },
      {
        "id": "sh-29-2",
        "fromStatus": "submitted",
        "toStatus": "under_review",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-04-27T09:15:00Z",
        "note": "Independent reviewers assigned. Double-blind evaluation underway."
      },
      {
        "id": "sh-29-3",
        "fromStatus": "under_review",
        "toStatus": "revision_required",
        "changedBy": "usr-001",
        "changedByName": "Dr. Zaid Al-Qadi",
        "changedAt": "2026-05-19T14:00:00Z",
        "note": "Editorial decision reached following consolidated reviewer recommendations: Revision Required."
      }
    ],
    "assignedReviewerIds": [
      "usr-002",
      "usr-007",
      "usr-008"
    ],
    "reviewsCount": 3,
    "reviewsCompleted": 3,
    "averageScore": 3.0,
    "feedbackPublished": true,
    "plagiarismCheckScore": 9,
    "plagiarismCheckStatus": "passed",
    "messages": [
      {
        "id": "msg-29-1",
        "senderId": "usr-039",
        "senderName": "Maryam Al-Jarrah",
        "senderRole": "author",
        "content": "Dear Conference Secretariat, we have submitted the supplementary mathematical proof appendix. Please confirm receipt.",
        "timestamp": "2026-04-12T14:10:00Z"
      },
      {
        "id": "msg-29-2",
        "senderId": "usr-001",
        "senderName": "Dr. Zaid Al-Qadi",
        "senderRole": "admin",
        "content": "Received and validated. The supplementary appendix has been forwarded to the assigned review panel.",
        "timestamp": "2026-04-13T09:25:00Z"
      }
    ],
    "scheduledSessionId": null,
    "scheduledRoom": null,
    "scheduledTimeSlot": null,
    "createdAt": "2026-04-24T11:00:00Z",
    "updatedAt": "2026-05-21T16:30:00Z"
  }
];

export const MOCK_REVIEWS: Review[] = [
  {
    "id": "rev-001",
    "paperId": "pap-002",
    "paperCode": "XM-AIAS-002",
    "paperTitle": "Generative Multi-Agent Architectures for Real-Time Protein Conformation Folding",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Generative Multi-Agent Architectures for Real-Time Protein Conformation Folding. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-002_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-002.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-002",
    "paperId": "pap-002",
    "paperCode": "XM-AIAS-002",
    "paperTitle": "Generative Multi-Agent Architectures for Real-Time Protein Conformation Folding",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 1,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Generative Multi-Agent Architectures for Real-Time Protein Conformation Folding. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-002_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-002.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-003",
    "paperId": "pap-003",
    "paperCode": "XM-AIAS-003",
    "paperTitle": "Provable Safety Guarantees in Dynamic Reinforcement Learning Under Adversarial Perturbations",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Provable Safety Guarantees in Dynamic Reinforcement Learning Under Adversarial Perturbations. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-003_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-003.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-004",
    "paperId": "pap-003",
    "paperCode": "XM-AIAS-003",
    "paperTitle": "Provable Safety Guarantees in Dynamic Reinforcement Learning Under Adversarial Perturbations",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 4,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Provable Safety Guarantees in Dynamic Reinforcement Learning Under Adversarial Perturbations. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-003_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-003.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-005",
    "paperId": "pap-003",
    "paperCode": "XM-AIAS-003",
    "paperTitle": "Provable Safety Guarantees in Dynamic Reinforcement Learning Under Adversarial Perturbations",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Provable Safety Guarantees in Dynamic Reinforcement Learning Under Adversarial Perturbations. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-003_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-003.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-006",
    "paperId": "pap-004",
    "paperCode": "XM-AIAS-004",
    "paperTitle": "Edge Foundation Models: Quantization and Zero-Latency Neural Inference on Embedded RISC-V",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 4,
      "methodology": 4,
      "relevance": 5,
      "clarity": 4,
      "overallScore": 4
    },
    "recommendation": "weak_accept",
    "commentsToAuthor": "The authors present a compelling study on Edge Foundation Models: Quantization and Zero-Latency Neural Inference on Embedded RISC-V. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-004_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-004.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-007",
    "paperId": "pap-004",
    "paperCode": "XM-AIAS-004",
    "paperTitle": "Edge Foundation Models: Quantization and Zero-Latency Neural Inference on Embedded RISC-V",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 4,
      "methodology": 3,
      "relevance": 5,
      "clarity": 4,
      "overallScore": 4
    },
    "recommendation": "weak_accept",
    "commentsToAuthor": "The authors present a compelling study on Edge Foundation Models: Quantization and Zero-Latency Neural Inference on Embedded RISC-V. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-004_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-004.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-008",
    "paperId": "pap-004",
    "paperCode": "XM-AIAS-004",
    "paperTitle": "Edge Foundation Models: Quantization and Zero-Latency Neural Inference on Embedded RISC-V",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 4,
      "methodology": 4,
      "relevance": 5,
      "clarity": 4,
      "overallScore": 4
    },
    "recommendation": "weak_accept",
    "commentsToAuthor": "The authors present a compelling study on Edge Foundation Models: Quantization and Zero-Latency Neural Inference on Embedded RISC-V. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-004_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-004.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-009",
    "paperId": "pap-005",
    "paperCode": "XM-AIAS-005",
    "paperTitle": "Hierarchical Attention Mechanisms for Long-Horizon Spatial Reasoning in Robotics",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 3,
      "methodology": 3,
      "relevance": 5,
      "clarity": 3,
      "overallScore": 3
    },
    "recommendation": "borderline",
    "commentsToAuthor": "The authors present a compelling study on Hierarchical Attention Mechanisms for Long-Horizon Spatial Reasoning in Robotics. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-005_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-005.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-010",
    "paperId": "pap-005",
    "paperCode": "XM-AIAS-005",
    "paperTitle": "Hierarchical Attention Mechanisms for Long-Horizon Spatial Reasoning in Robotics",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 3,
      "methodology": 2,
      "relevance": 5,
      "clarity": 3,
      "overallScore": 3
    },
    "recommendation": "borderline",
    "commentsToAuthor": "The authors present a compelling study on Hierarchical Attention Mechanisms for Long-Horizon Spatial Reasoning in Robotics. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-005_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-005.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-011",
    "paperId": "pap-005",
    "paperCode": "XM-AIAS-005",
    "paperTitle": "Hierarchical Attention Mechanisms for Long-Horizon Spatial Reasoning in Robotics",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 3,
      "methodology": 3,
      "relevance": 5,
      "clarity": 3,
      "overallScore": 3
    },
    "recommendation": "borderline",
    "commentsToAuthor": "The authors present a compelling study on Hierarchical Attention Mechanisms for Long-Horizon Spatial Reasoning in Robotics. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-005_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-005.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-012",
    "paperId": "pap-006",
    "paperCode": "XM-AIAS-006",
    "paperTitle": "Explainable Multi-Modal Diagnosis via Counterfactual Causal Graph Generators",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Explainable Multi-Modal Diagnosis via Counterfactual Causal Graph Generators. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-006_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-006.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-013",
    "paperId": "pap-006",
    "paperCode": "XM-AIAS-006",
    "paperTitle": "Explainable Multi-Modal Diagnosis via Counterfactual Causal Graph Generators",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 4,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Explainable Multi-Modal Diagnosis via Counterfactual Causal Graph Generators. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-006_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-006.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-014",
    "paperId": "pap-006",
    "paperCode": "XM-AIAS-006",
    "paperTitle": "Explainable Multi-Modal Diagnosis via Counterfactual Causal Graph Generators",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Explainable Multi-Modal Diagnosis via Counterfactual Causal Graph Generators. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-006_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-006.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-015",
    "paperId": "pap-007",
    "paperCode": "XM-AIAS-007",
    "paperTitle": "Autonomous Threat Modeling in Large Language Model Agents: An Empirical Audit",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Autonomous Threat Modeling in Large Language Model Agents: An Empirical Audit. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-007_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-007.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-016",
    "paperId": "pap-007",
    "paperCode": "XM-AIAS-007",
    "paperTitle": "Autonomous Threat Modeling in Large Language Model Agents: An Empirical Audit",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 1,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Autonomous Threat Modeling in Large Language Model Agents: An Empirical Audit. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-007_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-007.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-017",
    "paperId": "pap-007",
    "paperCode": "XM-AIAS-007",
    "paperTitle": "Autonomous Threat Modeling in Large Language Model Agents: An Empirical Audit",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Autonomous Threat Modeling in Large Language Model Agents: An Empirical Audit. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-007_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-007.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-018",
    "paperId": "pap-008",
    "paperCode": "XM-AIAS-008",
    "paperTitle": "Self-Supervised Representation Learning for High-Resolution Earth Observation",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Self-Supervised Representation Learning for High-Resolution Earth Observation. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-008_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-008.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-019",
    "paperId": "pap-008",
    "paperCode": "XM-AIAS-008",
    "paperTitle": "Self-Supervised Representation Learning for High-Resolution Earth Observation",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 1,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Self-Supervised Representation Learning for High-Resolution Earth Observation. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-008_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-008.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-020",
    "paperId": "pap-008",
    "paperCode": "XM-AIAS-008",
    "paperTitle": "Self-Supervised Representation Learning for High-Resolution Earth Observation",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Self-Supervised Representation Learning for High-Resolution Earth Observation. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-AIAS-008_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-AIAS-008.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-021",
    "paperId": "pap-010",
    "paperCode": "XM-NDNC-010",
    "paperTitle": "Byzantine Fault Tolerant Consensus with Sub-Millisecond Finality in Asynchronous Networks",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Byzantine Fault Tolerant Consensus with Sub-Millisecond Finality in Asynchronous Networks. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-010_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-010.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-022",
    "paperId": "pap-011",
    "paperCode": "XM-NDNC-011",
    "paperTitle": "Zero-Trust Microsegmentation for Multi-Tenant Hybrid Cloud Enclaves",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Zero-Trust Microsegmentation for Multi-Tenant Hybrid Cloud Enclaves. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-011_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-011.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-023",
    "paperId": "pap-011",
    "paperCode": "XM-NDNC-011",
    "paperTitle": "Zero-Trust Microsegmentation for Multi-Tenant Hybrid Cloud Enclaves",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 4,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Zero-Trust Microsegmentation for Multi-Tenant Hybrid Cloud Enclaves. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-011_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-011.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-024",
    "paperId": "pap-011",
    "paperCode": "XM-NDNC-011",
    "paperTitle": "Zero-Trust Microsegmentation for Multi-Tenant Hybrid Cloud Enclaves",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Zero-Trust Microsegmentation for Multi-Tenant Hybrid Cloud Enclaves. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-011_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-011.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-025",
    "paperId": "pap-012",
    "paperCode": "XM-NDNC-012",
    "paperTitle": "Self-Healing Distributed Routing in Constrained Edge-Cloud Environments",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 3,
      "methodology": 3,
      "relevance": 5,
      "clarity": 3,
      "overallScore": 3
    },
    "recommendation": "borderline",
    "commentsToAuthor": "The authors present a compelling study on Self-Healing Distributed Routing in Constrained Edge-Cloud Environments. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-012_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-012.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-026",
    "paperId": "pap-012",
    "paperCode": "XM-NDNC-012",
    "paperTitle": "Self-Healing Distributed Routing in Constrained Edge-Cloud Environments",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 3,
      "methodology": 2,
      "relevance": 5,
      "clarity": 3,
      "overallScore": 3
    },
    "recommendation": "borderline",
    "commentsToAuthor": "The authors present a compelling study on Self-Healing Distributed Routing in Constrained Edge-Cloud Environments. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-012_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-012.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-027",
    "paperId": "pap-012",
    "paperCode": "XM-NDNC-012",
    "paperTitle": "Self-Healing Distributed Routing in Constrained Edge-Cloud Environments",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 3,
      "methodology": 3,
      "relevance": 5,
      "clarity": 3,
      "overallScore": 3
    },
    "recommendation": "borderline",
    "commentsToAuthor": "The authors present a compelling study on Self-Healing Distributed Routing in Constrained Edge-Cloud Environments. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-012_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-012.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-028",
    "paperId": "pap-013",
    "paperCode": "XM-NDNC-013",
    "paperTitle": "Software-Defined Resilient Inter-Datacenter Optical Topologies via Deep Reinforcement Control",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Software-Defined Resilient Inter-Datacenter Optical Topologies via Deep Reinforcement Control. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-013_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-013.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-029",
    "paperId": "pap-013",
    "paperCode": "XM-NDNC-013",
    "paperTitle": "Software-Defined Resilient Inter-Datacenter Optical Topologies via Deep Reinforcement Control",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 4,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Software-Defined Resilient Inter-Datacenter Optical Topologies via Deep Reinforcement Control. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-013_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-013.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-030",
    "paperId": "pap-013",
    "paperCode": "XM-NDNC-013",
    "paperTitle": "Software-Defined Resilient Inter-Datacenter Optical Topologies via Deep Reinforcement Control",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Software-Defined Resilient Inter-Datacenter Optical Topologies via Deep Reinforcement Control. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-013_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-013.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-031",
    "paperId": "pap-014",
    "paperCode": "XM-NDNC-014",
    "paperTitle": "Decentralized State-Machine Replication for Cross-Border Sovereign Data Trusts",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Decentralized State-Machine Replication for Cross-Border Sovereign Data Trusts. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-014_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-014.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-032",
    "paperId": "pap-014",
    "paperCode": "XM-NDNC-014",
    "paperTitle": "Decentralized State-Machine Replication for Cross-Border Sovereign Data Trusts",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 1,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Decentralized State-Machine Replication for Cross-Border Sovereign Data Trusts. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-014_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-014.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-033",
    "paperId": "pap-014",
    "paperCode": "XM-NDNC-014",
    "paperTitle": "Decentralized State-Machine Replication for Cross-Border Sovereign Data Trusts",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Decentralized State-Machine Replication for Cross-Border Sovereign Data Trusts. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-014_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-014.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-034",
    "paperId": "pap-015",
    "paperCode": "XM-NDNC-015",
    "paperTitle": "Congestion-Free RDMA Over Converged Ethernet for Hyper-Scale AI Training Clusters",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Congestion-Free RDMA Over Converged Ethernet for Hyper-Scale AI Training Clusters. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-015_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-015.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-035",
    "paperId": "pap-015",
    "paperCode": "XM-NDNC-015",
    "paperTitle": "Congestion-Free RDMA Over Converged Ethernet for Hyper-Scale AI Training Clusters",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 1,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Congestion-Free RDMA Over Converged Ethernet for Hyper-Scale AI Training Clusters. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-NDNC-015_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-NDNC-015.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-036",
    "paperId": "pap-017",
    "paperCode": "XM-ECPS-017",
    "paperTitle": "Hardware Enclaves Against Microarchitectural Speculative Execution Side-Channels",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Hardware Enclaves Against Microarchitectural Speculative Execution Side-Channels. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-017_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-017.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-037",
    "paperId": "pap-017",
    "paperCode": "XM-ECPS-017",
    "paperTitle": "Hardware Enclaves Against Microarchitectural Speculative Execution Side-Channels",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 1,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Hardware Enclaves Against Microarchitectural Speculative Execution Side-Channels. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-017_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-017.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-038",
    "paperId": "pap-018",
    "paperCode": "XM-ECPS-018",
    "paperTitle": "Differential Privacy in Federated Medical Learning Without Utility Degradation",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Differential Privacy in Federated Medical Learning Without Utility Degradation. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-018_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-018.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-039",
    "paperId": "pap-018",
    "paperCode": "XM-ECPS-018",
    "paperTitle": "Differential Privacy in Federated Medical Learning Without Utility Degradation",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 4,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Differential Privacy in Federated Medical Learning Without Utility Degradation. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-018_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-018.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-040",
    "paperId": "pap-018",
    "paperCode": "XM-ECPS-018",
    "paperTitle": "Differential Privacy in Federated Medical Learning Without Utility Degradation",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Differential Privacy in Federated Medical Learning Without Utility Degradation. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-018_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-018.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-041",
    "paperId": "pap-019",
    "paperCode": "XM-ECPS-019",
    "paperTitle": "Zero-Knowledge Proofs for Verifiable Credential Exchange in Sovereign Digital Identity",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 4,
      "methodology": 4,
      "relevance": 5,
      "clarity": 4,
      "overallScore": 4
    },
    "recommendation": "weak_accept",
    "commentsToAuthor": "The authors present a compelling study on Zero-Knowledge Proofs for Verifiable Credential Exchange in Sovereign Digital Identity. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-019_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-019.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-042",
    "paperId": "pap-019",
    "paperCode": "XM-ECPS-019",
    "paperTitle": "Zero-Knowledge Proofs for Verifiable Credential Exchange in Sovereign Digital Identity",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 4,
      "methodology": 3,
      "relevance": 5,
      "clarity": 4,
      "overallScore": 4
    },
    "recommendation": "weak_accept",
    "commentsToAuthor": "The authors present a compelling study on Zero-Knowledge Proofs for Verifiable Credential Exchange in Sovereign Digital Identity. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-019_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-019.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-043",
    "paperId": "pap-019",
    "paperCode": "XM-ECPS-019",
    "paperTitle": "Zero-Knowledge Proofs for Verifiable Credential Exchange in Sovereign Digital Identity",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 4,
      "methodology": 4,
      "relevance": 5,
      "clarity": 4,
      "overallScore": 4
    },
    "recommendation": "weak_accept",
    "commentsToAuthor": "The authors present a compelling study on Zero-Knowledge Proofs for Verifiable Credential Exchange in Sovereign Digital Identity. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-019_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-019.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-044",
    "paperId": "pap-020",
    "paperCode": "XM-ECPS-020",
    "paperTitle": "Autonomous Cyber Threat Hunting in SCADA Power Grids Using GNN Flow Representations",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Autonomous Cyber Threat Hunting in SCADA Power Grids Using GNN Flow Representations. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-020_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-020.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-045",
    "paperId": "pap-020",
    "paperCode": "XM-ECPS-020",
    "paperTitle": "Autonomous Cyber Threat Hunting in SCADA Power Grids Using GNN Flow Representations",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 4,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Autonomous Cyber Threat Hunting in SCADA Power Grids Using GNN Flow Representations. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-020_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-020.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-046",
    "paperId": "pap-020",
    "paperCode": "XM-ECPS-020",
    "paperTitle": "Autonomous Cyber Threat Hunting in SCADA Power Grids Using GNN Flow Representations",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Autonomous Cyber Threat Hunting in SCADA Power Grids Using GNN Flow Representations. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-020_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-020.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-047",
    "paperId": "pap-021",
    "paperCode": "XM-ECPS-021",
    "paperTitle": "Resilience Analysis of Critical Water Infrastructure Under Coordinated Cyber-Physical Exploits",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Resilience Analysis of Critical Water Infrastructure Under Coordinated Cyber-Physical Exploits. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-021_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-021.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-048",
    "paperId": "pap-021",
    "paperCode": "XM-ECPS-021",
    "paperTitle": "Resilience Analysis of Critical Water Infrastructure Under Coordinated Cyber-Physical Exploits",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 1,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Resilience Analysis of Critical Water Infrastructure Under Coordinated Cyber-Physical Exploits. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-021_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-021.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-049",
    "paperId": "pap-021",
    "paperCode": "XM-ECPS-021",
    "paperTitle": "Resilience Analysis of Critical Water Infrastructure Under Coordinated Cyber-Physical Exploits",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Resilience Analysis of Critical Water Infrastructure Under Coordinated Cyber-Physical Exploits. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-021_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-021.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-050",
    "paperId": "pap-022",
    "paperCode": "XM-ECPS-022",
    "paperTitle": "Provably Secure Memory Tagging Extensions for Bare-Metal Cloud Virtualization",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Provably Secure Memory Tagging Extensions for Bare-Metal Cloud Virtualization. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-022_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-022.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-051",
    "paperId": "pap-023",
    "paperCode": "XM-ECPS-023",
    "paperTitle": "Formal Verification of Smart Contract Financial Primitives Under Adversarial Flash-Loans",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Formal Verification of Smart Contract Financial Primitives Under Adversarial Flash-Loans. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-023_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-023.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-052",
    "paperId": "pap-023",
    "paperCode": "XM-ECPS-023",
    "paperTitle": "Formal Verification of Smart Contract Financial Primitives Under Adversarial Flash-Loans",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 1,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Formal Verification of Smart Contract Financial Primitives Under Adversarial Flash-Loans. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-023_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-023.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-053",
    "paperId": "pap-023",
    "paperCode": "XM-ECPS-023",
    "paperTitle": "Formal Verification of Smart Contract Financial Primitives Under Adversarial Flash-Loans",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Formal Verification of Smart Contract Financial Primitives Under Adversarial Flash-Loans. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-ECPS-023_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-ECPS-023.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-054",
    "paperId": "pap-025",
    "paperCode": "XM-CESC-025",
    "paperTitle": "Thermodynamic Optimization of Immersion-Cooled High-Density Compute Clusters",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Thermodynamic Optimization of Immersion-Cooled High-Density Compute Clusters. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-025_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-025.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-055",
    "paperId": "pap-025",
    "paperCode": "XM-CESC-025",
    "paperTitle": "Thermodynamic Optimization of Immersion-Cooled High-Density Compute Clusters",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 1,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "reject",
    "commentsToAuthor": "The authors present a compelling study on Thermodynamic Optimization of Immersion-Cooled High-Density Compute Clusters. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-025_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-025.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-056",
    "paperId": "pap-026",
    "paperCode": "XM-CESC-026",
    "paperTitle": "Low-Power Neuromorphic Silicon for Real-Time Sensor Processing at the Edge",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Low-Power Neuromorphic Silicon for Real-Time Sensor Processing at the Edge. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-026_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-026.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-057",
    "paperId": "pap-026",
    "paperCode": "XM-CESC-026",
    "paperTitle": "Low-Power Neuromorphic Silicon for Real-Time Sensor Processing at the Edge",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 4,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Low-Power Neuromorphic Silicon for Real-Time Sensor Processing at the Edge. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-026_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-026.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-058",
    "paperId": "pap-026",
    "paperCode": "XM-CESC-026",
    "paperTitle": "Low-Power Neuromorphic Silicon for Real-Time Sensor Processing at the Edge",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Low-Power Neuromorphic Silicon for Real-Time Sensor Processing at the Edge. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-026_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-026.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-059",
    "paperId": "pap-027",
    "paperCode": "XM-CESC-027",
    "paperTitle": "Life-Cycle Carbon Footprint Auditing in Sovereign Cloud Data Centers",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 4,
      "methodology": 4,
      "relevance": 5,
      "clarity": 4,
      "overallScore": 4
    },
    "recommendation": "weak_accept",
    "commentsToAuthor": "The authors present a compelling study on Life-Cycle Carbon Footprint Auditing in Sovereign Cloud Data Centers. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-027_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-027.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-060",
    "paperId": "pap-027",
    "paperCode": "XM-CESC-027",
    "paperTitle": "Life-Cycle Carbon Footprint Auditing in Sovereign Cloud Data Centers",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 4,
      "methodology": 3,
      "relevance": 5,
      "clarity": 4,
      "overallScore": 4
    },
    "recommendation": "weak_accept",
    "commentsToAuthor": "The authors present a compelling study on Life-Cycle Carbon Footprint Auditing in Sovereign Cloud Data Centers. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-027_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-027.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-061",
    "paperId": "pap-027",
    "paperCode": "XM-CESC-027",
    "paperTitle": "Life-Cycle Carbon Footprint Auditing in Sovereign Cloud Data Centers",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 4,
      "methodology": 4,
      "relevance": 5,
      "clarity": 4,
      "overallScore": 4
    },
    "recommendation": "weak_accept",
    "commentsToAuthor": "The authors present a compelling study on Life-Cycle Carbon Footprint Auditing in Sovereign Cloud Data Centers. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-027_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-027.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-062",
    "paperId": "pap-028",
    "paperCode": "XM-CESC-028",
    "paperTitle": "Circular Electronics: Automated Rare-Earth Recovery Modeling via Deep Vision Inspection",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Circular Electronics: Automated Rare-Earth Recovery Modeling via Deep Vision Inspection. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-028_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-028.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-063",
    "paperId": "pap-028",
    "paperCode": "XM-CESC-028",
    "paperTitle": "Circular Electronics: Automated Rare-Earth Recovery Modeling via Deep Vision Inspection",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 4,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Circular Electronics: Automated Rare-Earth Recovery Modeling via Deep Vision Inspection. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-028_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-028.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-064",
    "paperId": "pap-028",
    "paperCode": "XM-CESC-028",
    "paperTitle": "Circular Electronics: Automated Rare-Earth Recovery Modeling via Deep Vision Inspection",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 5,
      "methodology": 5,
      "relevance": 5,
      "clarity": 5,
      "overallScore": 5
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Circular Electronics: Automated Rare-Earth Recovery Modeling via Deep Vision Inspection. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-028_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-028.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-065",
    "paperId": "pap-029",
    "paperCode": "XM-CESC-029",
    "paperTitle": "Grid-Interactive Data Centers as Flexible Virtual Power Plants in Smart Grids",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Grid-Interactive Data Centers as Flexible Virtual Power Plants in Smart Grids. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-029_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-029.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-066",
    "paperId": "pap-029",
    "paperCode": "XM-CESC-029",
    "paperTitle": "Grid-Interactive Data Centers as Flexible Virtual Power Plants in Smart Grids",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 1,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Grid-Interactive Data Centers as Flexible Virtual Power Plants in Smart Grids. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-029_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-029.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-067",
    "paperId": "pap-029",
    "paperCode": "XM-CESC-029",
    "paperTitle": "Grid-Interactive Data Centers as Flexible Virtual Power Plants in Smart Grids",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 2,
      "methodology": 2,
      "relevance": 5,
      "clarity": 2,
      "overallScore": 2
    },
    "recommendation": "strong_accept",
    "commentsToAuthor": "The authors present a compelling study on Grid-Interactive Data Centers as Flexible Virtual Power Plants in Smart Grids. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-029_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-029.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-068",
    "paperId": "pap-030",
    "paperCode": "XM-CESC-030",
    "paperTitle": "Energy-Proportional Optical Interconnects for Exascale Computing Fabrics",
    "reviewerId": "usr-002",
    "reviewerName": "Prof. Tariq Al-Husseini",
    "reviewerEmail": "reviewer@demo.com",
    "scores": {
      "originality": 3,
      "methodology": 3,
      "relevance": 5,
      "clarity": 3,
      "overallScore": 3
    },
    "recommendation": "borderline",
    "commentsToAuthor": "The authors present a compelling study on Energy-Proportional Optical Interconnects for Exascale Computing Fabrics. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-030_usr-002.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-030.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-069",
    "paperId": "pap-030",
    "paperCode": "XM-CESC-030",
    "paperTitle": "Energy-Proportional Optical Interconnects for Exascale Computing Fabrics",
    "reviewerId": "usr-007",
    "reviewerName": "Dr. Elena Rostova",
    "reviewerEmail": "reviewer.rostova@demo.com",
    "scores": {
      "originality": 3,
      "methodology": 2,
      "relevance": 5,
      "clarity": 3,
      "overallScore": 3
    },
    "recommendation": "borderline",
    "commentsToAuthor": "The authors present a compelling study on Energy-Proportional Optical Interconnects for Exascale Computing Fabrics. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-030_usr-007.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-030.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  },
  {
    "id": "rev-070",
    "paperId": "pap-030",
    "paperCode": "XM-CESC-030",
    "paperTitle": "Energy-Proportional Optical Interconnects for Exascale Computing Fabrics",
    "reviewerId": "usr-008",
    "reviewerName": "Dr. Kareem Mansour",
    "reviewerEmail": "reviewer.mansour@demo.com",
    "scores": {
      "originality": 3,
      "methodology": 3,
      "relevance": 5,
      "clarity": 3,
      "overallScore": 3
    },
    "recommendation": "borderline",
    "commentsToAuthor": "The authors present a compelling study on Energy-Proportional Optical Interconnects for Exascale Computing Fabrics. The experimental methodology is well-founded. However, please ensure that Section IV explicitly elaborates on the computational scalability and provides comparative benchmarks against recent literature.",
    "confidentialCommentsToChair": "Strong technical submission with clear academic novelty. Recommended for oral presentation in the main track program.",
    "feedbackFileUrl": "/mock-reviews/evaluation_XM-CESC-030_usr-008.pdf",
    "feedbackFileName": "Review_Evaluation_XM-CESC-030.pdf",
    "isCompleted": true,
    "assignedAt": "2026-04-18T10:00:00Z",
    "submittedAt": "2026-05-02T16:45:00Z"
  }
];

export const MOCK_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "aud-001",
    action: "user_registered",
    actorId: "usr-003",
    actorName: "Dr. Reem Al-Khatib",
    actorRole: "author",
    ipAddress: "192.168.1.45",
    timestamp: "2026-03-03T10:14:00Z",
    details: { email: "author@demo.com", institution: "Levant Technology University" }
  },
  {
    id: "aud-002",
    action: "id_document_viewed",
    actorId: "usr-001",
    actorName: "Dr. Zaid Al-Qadi",
    actorRole: "admin",
    targetId: "usr-003",
    targetName: "Dr. Reem Al-Khatib",
    targetType: "user",
    ipAddress: "192.168.1.10",
    timestamp: "2026-03-03T11:20:00Z",
    details: { documentType: "national_id", docNumber: "ID-962-100146" }
  },
  {
    id: "aud-003",
    action: "user_verified_approved",
    actorId: "usr-001",
    actorName: "Dr. Zaid Al-Qadi",
    actorRole: "admin",
    targetId: "usr-003",
    targetName: "Dr. Reem Al-Khatib",
    targetType: "user",
    ipAddress: "192.168.1.10",
    timestamp: "2026-03-03T11:22:00Z",
    details: { status: "approved", note: "Identity verified against official civil register." }
  },
  {
    id: "aud-004",
    action: "paper_submitted",
    actorId: "usr-003",
    actorName: "Dr. Reem Al-Khatib",
    actorRole: "author",
    targetId: "pap-003",
    targetName: "XM-AIAS-003",
    targetType: "paper",
    ipAddress: "192.168.1.45",
    timestamp: "2026-04-12T11:00:00Z",
    details: { title: "Provable Safety Guarantees in Dynamic Reinforcement Learning", track: "aias" }
  },
  {
    id: "aud-005",
    action: "reviewer_assigned",
    actorId: "usr-001",
    actorName: "Dr. Zaid Al-Qadi",
    actorRole: "admin",
    targetId: "pap-003",
    targetName: "XM-AIAS-003",
    targetType: "paper",
    ipAddress: "192.168.1.10",
    timestamp: "2026-04-18T09:15:00Z",
    details: { reviewerIds: ["usr-002", "usr-007", "usr-008"] }
  },
  {
    id: "aud-006",
    action: "review_submitted",
    actorId: "usr-002",
    actorName: "Prof. Tariq Al-Husseini",
    actorRole: "reviewer",
    targetId: "pap-003",
    targetName: "XM-AIAS-003",
    targetType: "paper",
    ipAddress: "192.168.1.88",
    timestamp: "2026-05-02T16:45:00Z",
    details: { recommendation: "strong_accept", overallScore: 5 }
  },
  {
    id: "aud-007",
    action: "feedback_published",
    actorId: "usr-001",
    actorName: "Dr. Zaid Al-Qadi",
    actorRole: "admin",
    targetId: "pap-003",
    targetName: "XM-AIAS-003",
    targetType: "paper",
    ipAddress: "192.168.1.10",
    timestamp: "2026-05-10T14:00:00Z",
    details: { newStatus: "accepted", feedbackPublished: true }
  }
];

export const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-001",
    userId: "usr-003",
    titleEn: "Identity Verification Approved",
    titleAr: "تم اعتماد التحقق من هويتك بنجاح",
    messageEn: "Your government ID has been authenticated. You can now submit research manuscripts to Xmerg 2026.",
    messageAr: "تم توثيق وثيقة إثبات هويتك الرسمية بنجاح. يمكنك الآن تقديم الأوراق البحثية لمؤتمر إكسميرج 2026.",
    type: "success",
    isRead: false,
    createdAt: "2026-03-03T11:22:00Z",
    actionLink: "/portal/submissions/new"
  },
  {
    id: "notif-002",
    userId: "usr-003",
    titleEn: "Paper Accepted for Presentation (XM-AIAS-003)",
    titleAr: "قبول الورقة البحثية للعرض (XM-AIAS-003)",
    messageEn: "Congratulations! Your paper 'Provable Safety Guarantees' has been accepted following peer-review. Reviewer feedback is now available.",
    messageAr: "تهانينا! تم قبول ورقتكم البحثية بعد استكمال التحكيم العلمي. تقرير وملاحظات المحكمين متاحة الآن في بوابتك.",
    type: "success",
    isRead: false,
    createdAt: "2026-05-10T14:00:00Z",
    actionLink: "/portal/submissions/pap-003"
  },
  {
    id: "notif-003",
    userId: "usr-004",
    titleEn: "Registration Under Review",
    titleAr: "طلب التسجيل قيد التدقيق الإداري",
    messageEn: "Your national ID document is currently being reviewed by the credentials desk.",
    messageAr: "وثيقة هويتك قيد المراجعة حالياً من قِبل لجنة الاعتماد الإداري.",
    type: "info",
    isRead: true,
    createdAt: "2026-03-12T10:30:00Z"
  },
  {
    id: "notif-004",
    userId: "usr-005",
    titleEn: "Correction Required on ID Document",
    titleAr: "مطلوب تصحيح وثيقة الهوية المرفوعة",
    messageEn: "Action needed: Please re-upload a sharp scan of your ID card. The expiry date was illegible.",
    messageAr: "إجراء مطلوب: يرجى إعادة رفع صورة واضحة لبطاقة الهوية نظراً لعدم وضوح تاريخ الانتهاء.",
    type: "warning",
    isRead: false,
    createdAt: "2026-03-15T15:20:00Z",
    actionLink: "/portal/profile"
  }
];
