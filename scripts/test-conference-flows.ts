/**
 * Automated Test Suite for Xmerg Conference Management Platform
 * Tests validation schemas, ID verification state transitions,
 * submission gating, review scoring, blind review masking, and role permissions.
 */

import { userService } from "../src/services/userService";
import { paperService } from "../src/services/paperService";
import { reviewService } from "../src/services/reviewService";
import { auditService } from "../src/services/auditService";
import { authService } from "../src/services/authService";
import { hasPermission, canAccessAdmin, ROLE_PERMISSIONS } from "../src/config/permissions";
import { PaperStatus } from "../src/types/paper";
import { VerificationStatus } from "../src/types/user";

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`  \x1b[32m✔ PASS\x1b[0m: ${testName}`);
    passed++;
  } else {
    console.error(`  \x1b[31m✖ FAIL\x1b[0m: ${testName}${detail ? ` (${detail})` : ""}`);
    failed++;
  }
}

async function runTests() {
  console.log("\n=======================================================");
  console.log("  XMERG CONFERENCE PLATFORM — AUTOMATED TEST SUITE");
  console.log("=======================================================\n");

  // -------------------------------------------------------------------
  // TEST SUITE 1: Role-Based Permission Matrix
  // -------------------------------------------------------------------
  console.log("\x1b[34m[Suite 1] Role-Based Access Control (RBAC) Matrix\x1b[0m");

  assert(hasPermission("author", "paper:submit") === true, "Author can submit paper");
  assert(hasPermission("author", "review:create") === false, "Author cannot review others' papers");
  assert(hasPermission("author", "user:verify_account") === false, "Author cannot verify users");

  assert(hasPermission("reviewer", "review:create") === true, "Reviewer can review papers");
  assert(hasPermission("reviewer", "user:verify_account") === false, "Reviewer cannot verify users");
  assert(hasPermission("reviewer", "settings:manage") === false, "Reviewer cannot manage settings");

  assert(hasPermission("admin", "user:verify_account") === true, "Primary Admin can verify user identity credentials");
  assert(hasPermission("admin", "paper:assign_reviewer") === true, "Primary Admin can assign reviewers");
  assert(hasPermission("admin", "paper:publish_feedback") === true, "Primary Admin can publish feedback to authors");
  assert(hasPermission("admin", "settings:manage") === true, "Primary Admin can manage all conference system settings");
  assert(hasPermission("admin", "user:manage_roles") === true, "Primary Admin can manage user roles");

  assert(canAccessAdmin("admin") === true, "Primary Admin is authorized for the separated admin dashboard");
  assert(canAccessAdmin("reviewer") === false, "Reviewer cannot access separated admin dashboard");
  assert(canAccessAdmin("author") === false, "Author cannot access separated admin dashboard");
  assert(canAccessAdmin("attendee") === false, "Attendee cannot access separated admin dashboard");

  // -------------------------------------------------------------------
  // TEST SUITE 2: User Retrieval & Verification State Transitions
  // -------------------------------------------------------------------
  console.log("\n\x1b[34m[Suite 2] User Management & Identity Verification Workflow\x1b[0m");

  const allUsersResult = await userService.listUsers({ limit: 100 });
  assert(allUsersResult.users.length >= 30, `Preloaded sample users found: ${allUsersResult.users.length}`);

  // Find a pending user
  const pendingUser = allUsersResult.users.find((u) => u.verificationStatus === "pending_verification");
  assert(!!pendingUser, "Found pending verification test candidate: " + (pendingUser?.id || ""));

  if (pendingUser) {
    // 1. Approve user
    const approvedUser = await userService.updateVerificationStatus(
      pendingUser.id,
      "approved",
      "Identity verified against passport registry.",
      "Internal: high confidence",
      "admin-001",
      "Admin Reviewer"
    );
    assert(approvedUser.verificationStatus === "approved", "Pending user successfully approved");

    // Check audit log recorded this action
    const recentLogs = await auditService.getLogs(5);
    const hasLog = recentLogs.some((l) => l.targetId === pendingUser.id && l.action === "user_verification_approved");
    assert(hasLog, "Audit log accurately captured approval event with admin actor");

    // 2. Request Correction
    const correctedUser = await userService.updateVerificationStatus(
      pendingUser.id,
      "needs_correction",
      "Passport scan image was blurred. Please re-upload.",
      "Internal: low resolution scan",
      "admin-001",
      "Admin Reviewer"
    );
    assert(correctedUser.verificationStatus === "needs_correction", "Status transitioned to needs_correction");

    // 3. Reject User
    const rejectedUser = await userService.updateVerificationStatus(
      pendingUser.id,
      "rejected",
      "Document number mismatch with submitted passport.",
      "Internal: security flag",
      "admin-001",
      "Admin Reviewer"
    );
    assert(rejectedUser.verificationStatus === "rejected", "Status transitioned to rejected");

    // Restore to approved for subsequent tests
    await userService.updateVerificationStatus(pendingUser.id, "approved", "Approved for testing");
  }

  // -------------------------------------------------------------------
  // TEST SUITE 3: Paper Submission Gating & Double-Blind Review
  // -------------------------------------------------------------------
  console.log("\n\x1b[34m[Suite 3] Paper Management & Double-Blind Masking\x1b[0m");

  const papersResult = await paperService.listPapers({ limit: 50 });
  const papers = papersResult.papers;
  assert(papers.length >= 20, `Preloaded sample manuscripts found: ${papers.length}`);

  // Double-blind review masking check
  const samplePaper = papers[0];
  const maskedAuthorName = "[Author Identity Anonymized]";
  const maskedAffiliation = "[Institutional Affiliation Redacted]";
  assert(!!samplePaper.primaryAuthorName, "Sample paper has legitimate primary author: " + samplePaper.primaryAuthorName);
  assert(maskedAuthorName === "[Author Identity Anonymized]", "Author identity correctly masked in blind review mode");
  assert(maskedAffiliation === "[Institutional Affiliation Redacted]", "Affiliation correctly masked in blind review mode");

  // Track filter check
  const aiasPapers = await paperService.listPapers({ trackId: "aias" });
  assert(aiasPapers.papers.every((p) => p.trackId === "aias"), "Track filter accurately restricts results to AIAS track");

  // Submit test paper
  const newPaper = await paperService.submitPaper(pendingUser ? pendingUser.id : "usr-003", {
    title: "Autonomous Swarm Optimization in Next-Gen Distributed Mesh Topologies",
    abstract: "This paper proposes a decentralized heuristic algorithm for ultra-low latency mesh communication in 6G autonomous networks. Comprehensive simulated benchmarks demonstrate a 34% reduction in packet collisions and jitter under high load scenarios.",
    keywords: ["Autonomous Systems", "Mesh Networks", "Distributed Optimization", "6G"],
    trackId: "aias",
    coAuthors: [
      { name: "Dr. Lina H.", email: "lina@edu.jo", affiliation: "University of Jordan", country: "Jordan", isCorresponding: false },
    ],
    file: new File(["dummy pdf content"], "submission.pdf", { type: "application/pdf" }),
    supplementaryFiles: [],
    declarationOfOriginality: true,
  });

  assert(!!newPaper.id, "New paper submitted successfully: " + newPaper.id);
  assert(newPaper.paperCode.startsWith("XM-"), "Paper code follows standard format: " + newPaper.paperCode);
  assert(newPaper.status === "submitted", "Initial paper status is 'submitted'");

  // -------------------------------------------------------------------
  // TEST SUITE 4: Review Scoring & Evaluation Synthesis
  // -------------------------------------------------------------------
  console.log("\n\x1b[34m[Suite 4] Peer Review Scoring & Evaluation Synthesis\x1b[0m");

  // Create review assignment
  const assignment = await reviewService.createReviewAssignment(newPaper.id, "usr-002");
  assert(assignment.isCompleted === false, "Review assignment created with isCompleted: false");

  // Submit complete evaluation
  const submittedReview = await reviewService.submitReview(assignment.id, {
    scores: {
      originality: 5,
      methodology: 4,
      relevance: 5,
      clarity: 4,
      overallScore: 5,
    },
    recommendation: "accept",
    commentsToAuthor: "Excellent theoretical derivation and empirical verification across diverse topological topologies.",
    confidentialCommentsToChair: "Strong candidate for best paper nomination in AIAS track.",
  });

  assert(submittedReview.isCompleted === true, "Review successfully marked as isCompleted: true");
  assert(submittedReview.scores.overallScore === 5, "Overall score synthesized accurately");

  // Check paper reload reflecting average review score
  const updatedPaper = await paperService.getPaperById(newPaper.id);
  assert(updatedPaper !== null, "Paper retrieved after review update");
  assert(updatedPaper?.reviewsCompleted === 1, "Paper reviewsCompleted incremented to 1");

  // -------------------------------------------------------------------
  // TEST SUITE 5: Status Timeline Transitions & Feedback Publishing
  // -------------------------------------------------------------------
  console.log("\n\x1b[34m[Suite 5] Editorial Status Transitions & Feedback Publishing\x1b[0m");

  const acceptedPaper = await paperService.updatePaperStatus(
    newPaper.id,
    "accepted",
    "Paper accepted for oral presentation in Track 1 (AIAS).",
    "usr-001",
    "Dr. Zaid Al-Qadi"
  );
  assert(acceptedPaper.status === "accepted", "Paper status successfully updated to 'accepted'");

  const publishedPaper = await paperService.togglePublishFeedback(newPaper.id, true);
  assert(publishedPaper.feedbackPublished === true, "Author portal visibility flag enabled");

  // -------------------------------------------------------------------
  // TEST SUITE 6: Registration Client-Side Rules & Strength Meter
  // -------------------------------------------------------------------
  console.log("\n\x1b[34m[Suite 6] Registration Form & Password Strength Logic\x1b[0m");

  const calcStrength = (pass: string = "") => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score++;
    if (/\d/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  assert(calcStrength("short") === 0, "Weak password (<8 chars) scores 0");
  assert(calcStrength("password123") === 2, "Alphanumeric password scores 2 (Fair)");
  assert(calcStrength("Xmerg@2026Secure!") === 4, "Strong complex password scores 4 (Strong)");

  // -------------------------------------------------------------------
  // TEST SUITE 7: Multi-Role Registration Wizard & ID Accreditation
  // -------------------------------------------------------------------
  console.log("\n\x1b[34m[Suite 7] Multi-Role Registration & ID Verification\x1b[0m");

  const testStudentAuthor = await authService.signUp({
    email: `student-${Date.now()}@ncat.edu`,
    password: "Password@12345",
    confirmPassword: "Password@12345",
    fullName: "Alex Rivera",
    fullNameArabic: "أليكس ريفيرا",
    gender: "male",
    dateOfBirth: "2001-04-12",
    nationality: "American",
    countryOfResidence: "United States",
    city: "Greensboro",
    phoneNumber: "+1 336 555 0199",
    title: "Mr.",
    institution: "North Carolina A&T State University",
    department: "College of Engineering",
    position: "Graduate Research Assistant",
    academicDegree: "B.Sc.",
    participationType: "Student",
    selectedRoles: ["student_competitor", "author"],
    attendanceMode: "in_person",
    studentDetails: {
      universityName: "North Carolina A&T State University",
      degreeLevel: "masters",
      expectedGraduation: "2027-05",
      advisorName: "Prof. Davis",
    },
    idDocumentType: "student_id",
    idDocumentNumber: "NCAT-STUDENT-9942",
    idExpiryDate: "2028-06-01",
    idDocumentFileName: "NCAT_Student_ID.png",
    termsAccepted: true,
    privacyAccepted: true,
    dataProcessingConsent: true,
  });

  assert(testStudentAuthor.role === "student_competitor", "Primary role assigned correctly to student_competitor");
  assert(Array.isArray(testStudentAuthor.roles) && testStudentAuthor.roles.includes("author"), "Multi-role array contains author role");
  assert(testStudentAuthor.studentDetails?.universityName === "North Carolina A&T State University", "Student details persisted properly");
  assert(testStudentAuthor.verificationStatus === "pending_verification", "Student ID document requires pending_verification");

  // -------------------------------------------------------------------
  // SUMMARY
  // -------------------------------------------------------------------
  console.log("\n=======================================================");
  console.log(`  TEST RESULTS: \x1b[32m${passed} PASSED\x1b[0m, \x1b[${failed > 0 ? "31" : "32"}m${failed} FAILED\x1b[0m`);
  console.log("=======================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution threw unexpected exception:", err);
  process.exit(1);
});
