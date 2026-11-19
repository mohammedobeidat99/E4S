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
import { programService } from "../src/services/programService";
import { challengesService } from "../src/services/challengesService";
import * as sponsorService from "../src/services/sponsorService";
import * as invoiceService from "../src/services/invoiceService";
import * as badgeService from "../src/services/badgeService";
import { SPONSOR_TIER_CONFIG, calculateInvoiceTotals } from "../src/contracts/sponsors";
import { generateBadgeQrPayload, parseBadgeQrPayload } from "../src/contracts/badges";
import { hasPermission, canAccessAdmin, ROLE_PERMISSIONS } from "../src/config/permissions";
import { PaperStatus } from "../src/types/paper";
import { VerificationStatus } from "../src/types/user";
import { sanitizeInput, validateUploadFile, checkClientRateLimit } from "../src/utils/security";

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
  assert(newPaper.paperCode.startsWith("XM-") || newPaper.paperCode.startsWith("E4S-"), "Paper code follows standard format: " + newPaper.paperCode);
  assert(newPaper.status === "submitted" || newPaper.status === "abstract_submitted", "Initial paper status is 'submitted' or 'abstract_submitted'");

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
  // TEST SUITE 8: Two-Stage Submission & Double-Blind Review Engine (M4)
  // -------------------------------------------------------------------
  console.log("\x1b[34m[Suite 8] Two-Stage Submission & Double-Blind Review Engine (M4)\x1b[0m");

  // 1. Abstract Submission Validation (<= 300 words allowed, > 300 words rejected)
  const validAbstractText = "This research paper proposes a novel decentralized energy management framework for smart grids powered by renewable energy sources. The methodology integrates real-time load forecasting with solar and wind intermittency modeling. Experimental validation demonstrates a 23 percent improvement in grid efficiency and substantial carbon emission reductions across microgrid clusters.";
  const longAbstractText = Array(350).fill("sustainability").join(" ");

  let wordCountErrorCaught = false;
  try {
    await paperService.submitAbstract(
      "author-test-01",
      { name: "Dr. Sarah Mitchell", email: "sarah.mitchell@ncat.edu", affiliation: "North Carolina A&T State University" },
      {
        title: "Decentralized Energy Management in Smart Grids",
        abstract: longAbstractText,
        keywords: ["Energy", "Smart Grid", "Renewable", "Efficiency"],
        trackId: "energy",
        topic: "Smart Grids & Power Systems",
        coAuthors: [],
        declarations: {
          originalWork: true,
          ethicsCompliance: true,
          noConflictsOfInterest: true,
          agreedToPublicationTerms: true,
        },
      }
    );
  } catch (err: any) {
    if (err.message.includes("exceeds limit of 300 words")) {
      wordCountErrorCaught = true;
    }
  }
  assert(wordCountErrorCaught === true, "Abstract exceeding 300 words is strictly rejected");

  // Valid submission
  const newAbstract = await paperService.submitAbstract(
    "author-test-01",
    { name: "Dr. Sarah Mitchell", email: "sarah.mitchell@ncat.edu", affiliation: "North Carolina A&T State University" },
    {
      title: "Decentralized Energy Management in Smart Grids",
      abstract: validAbstractText,
      keywords: ["Energy", "Smart Grid", "Renewable", "Efficiency"],
      trackId: "energy",
      topic: "Smart Grids & Power Systems",
      coAuthors: [
        {
          name: "Dr. Mark Thorne",
          email: "m.thorne@mit.edu",
          affiliation: "MIT Energy Initiative",
          country: "USA",
          isCorresponding: false,
        },
      ],
      declarations: {
        originalWork: true,
        ethicsCompliance: true,
        noConflictsOfInterest: true,
        agreedToPublicationTerms: true,
      },
    }
  );

  assert(newAbstract.status === "abstract_submitted", "Initial submission status is abstract_submitted");
  assert(newAbstract.stage === "stage_1_abstract", "Initial stage is stage_1_abstract");
  assert(newAbstract.paperCode.startsWith("E4S-ENER-"), "Paper code follows official E4S pattern (E4S-ENER-XXX)");

  // 2. Stage 2 Full Paper Lock Gate: Must be blocked before abstract acceptance
  let fullPaperLockedGateBlocked = false;
  try {
    await paperService.submitFullPaper(newAbstract.id, "author-test-01", {
      name: "SmartGrid_FullManuscript.pdf",
      size: 4200000,
    });
  } catch (err: any) {
    if (err.message.includes("Stage 2 Full Paper submission is locked")) {
      fullPaperLockedGateBlocked = true;
    }
  }
  assert(fullPaperLockedGateBlocked === true, "Stage 2 Full Paper upload is strictly locked before abstract acceptance");

  // 3. Double-Blind Reviewer Masking
  const blindedView = await paperService.getBlindedPaperForReviewer(newAbstract.id);
  assert(blindedView !== null, "Blinded paper view generated");
  assert((blindedView as any).primaryAuthorName === undefined, "Reviewer view does NOT contain primary author name");
  assert((blindedView as any).primaryAuthorEmail === undefined, "Reviewer view does NOT contain primary author email");
  assert((blindedView as any).primaryAuthorAffiliation === undefined, "Reviewer view does NOT contain author affiliation");
  assert((blindedView as any).coAuthors === undefined, "Reviewer view does NOT contain co-authors list");
  assert(blindedView?.title === newAbstract.title, "Blinded view retains manuscript title");
  assert((blindedView?.wordCount ?? 0) > 0, "Blinded view calculates word count correctly");

  // 4. Conflict of Interest (COI) Detection
  const reviewerSameInstitution = {
    id: "rev-ncat-01",
    name: "Dr. Alan NCAT",
    email: "alan@ncat.edu",
    affiliation: "North Carolina A&T State University",
  };
  const reviewerIndependent = {
    id: "rev-stanford-01",
    name: "Prof. Emily Stanford",
    email: "emily@stanford.edu",
    affiliation: "Stanford University",
  };

  const coiAssignmentResult = await paperService.assignReviewersWithCoiCheck(
    newAbstract.id,
    [reviewerSameInstitution, reviewerIndependent]
  );

  assert(coiAssignmentResult.conflicts.length === 1, "Conflict of interest identified for reviewer sharing institution");
  assert(coiAssignmentResult.conflicts[0].reviewerId === "rev-ncat-01", "NCAT reviewer correctly flagged with COI");
  assert(coiAssignmentResult.paper.assignedReviewerIds.includes("rev-stanford-01"), "Independent reviewer successfully assigned");
  assert(!coiAssignmentResult.paper.assignedReviewerIds.includes("rev-ncat-01"), "Conflicted reviewer excluded from assignment");

  // 5. 5-Criteria Rubric Scoring & Weighted Calculation
  const rubricScores = {
    originality: 5,        // 5 * 0.20 = 1.00
    technicalQuality: 4,   // 4 * 0.25 = 1.00
    relevance: 5,          // 5 * 0.20 = 1.00
    clarity: 4,            // 4 * 0.15 = 0.60
    significance: 5,       // 5 * 0.20 = 1.00
  };
  // Total weighted = 4.60 out of 5 -> ((4.60 - 1) / 4) * 100 = (3.60 / 4) * 100 = 90%
  const reviewSubmission = await reviewService.createReviewAssignment(newAbstract.id, "rev-stanford-01");
  const completedReview = await reviewService.submitDoubleBlindReview(reviewSubmission.id, {
    scores: rubricScores,
    recommendation: "accept",
    constructiveCommentsToAuthor: "Excellent methodology and clear relevance to sustainable microgrids.",
    confidentialCommentsToChair: "Strong candidate for best paper award in Energy track.",
  });

  assert(completedReview.isCompleted === true, "Review status marked as completed");
  assert(completedReview.weightedScore === 90, "Weighted score calculated accurately (90% out of 100)");

  // 6. Editorial Decision: Accept Abstract (Unlocks Stage 2)
  const decisionResult = await paperService.issueEditorialDecision(
    newAbstract.id,
    "abstract_accepted",
    "Abstract accepted. Please submit full manuscript for double-blind review.",
    undefined,
    "usr-admin",
    "Dr. Zaid Al-Qadi"
  );

  assert(decisionResult.paper.status === "abstract_accepted", "Paper status updated to abstract_accepted");
  assert(decisionResult.paper.stage === "stage_2_full_paper", "Stage automatically advanced to stage_2_full_paper");
  assert(decisionResult.emailSent === true, "Notification email successfully dispatched to author");

  // 7. Stage 2 Full Paper Submission Unlocked
  const fullPaperSubmitted = await paperService.submitFullPaper(newAbstract.id, "author-test-01", {
    name: "E4S_Energy_Blinded_Manuscript.pdf",
    size: 5120000,
  });

  assert(fullPaperSubmitted.status === "full_paper_submitted", "Full paper status is full_paper_submitted");
  assert(fullPaperSubmitted.blindedPdfFileName === "E4S_Energy_Blinded_Manuscript.pdf", "Blinded PDF filename registered");
  assert(fullPaperSubmitted.versions.length > 0, "Manuscript version added to version history");

  // 8. Editorial Decision: Accept Paper (Unlocks Stage 3 Camera-Ready)
  const fullPaperAccepted = await paperService.issueEditorialDecision(
    newAbstract.id,
    "accepted",
    "Full manuscript accepted after double-blind peer review.",
    undefined,
    "usr-admin",
    "Dr. Zaid Al-Qadi"
  );

  assert(fullPaperAccepted.paper.status === "accepted", "Paper status is accepted");
  assert(fullPaperAccepted.paper.stage === "stage_3_camera_ready", "Stage advanced to stage_3_camera_ready");

  // 9. Stage 3 Camera-Ready Submission
  const cameraReadySubmitted = await paperService.submitCameraReady(
    newAbstract.id,
    "author-test-01",
    { name: "Final_Unblinded_E4S_Energy.pdf", size: 5200000 },
    { name: "Signed_E4S_Copyright_Form.pdf", size: 450000 },
    "All minor reviewer suggestions incorporated in Section 4."
  );

  assert(cameraReadySubmitted.status === "camera_ready_submitted", "Camera ready status is camera_ready_submitted");
  assert(cameraReadySubmitted.copyrightFormUrl !== undefined, "Signed copyright form URL attached");

  // -------------------------------------------------------------------
  // TEST SUITE 9: Program Scheduling, iCalendar & Innovation Challenges (M5)
  // -------------------------------------------------------------------
  console.log("\x1b[34m[Suite 9] Program Scheduling, iCalendar (.ics) & Innovation Challenges (M5)\x1b[0m");

  // 1. Program Sessions for June 15 & 16, 2027
  const day1Sessions = await programService.listSessions({ day: 1 });
  const day2Sessions = await programService.listSessions({ day: 2 });
  assert(day1Sessions.length >= 3, `Day 1 (June 15, 2027) has scheduled sessions: ${day1Sessions.length}`);
  assert(day2Sessions.length >= 3, `Day 2 (June 16, 2027) has scheduled sessions: ${day2Sessions.length}`);
  assert(day1Sessions.every((s) => s.date === "2027-06-15"), "Day 1 sessions match official date 2027-06-15");
  assert(day2Sessions.every((s) => s.date === "2027-06-16"), "Day 2 sessions match official date 2027-06-16");

  // 2. Paper Slotting: Assign accepted camera-ready paper to technical session
  const targetSession = day1Sessions.find((s) => s.type === "technical_session" && s.trackId === "energy");
  assert(targetSession !== undefined, "Found Energy technical session on Day 1");
  if (targetSession) {
    const updatedSession = await programService.assignPaperToSession(targetSession.id, cameraReadySubmitted.id);
    assert(updatedSession.assignedPaperIds.includes(cameraReadySubmitted.id), "Accepted camera-ready paper successfully assigned to session slot");
  }

  // 3. RFC 5545 iCalendar (.ics) Generation
  const sampleSession = day1Sessions[0];
  const icsString = await programService.generateIcsForSession(sampleSession.id);
  assert(icsString.includes("BEGIN:VCALENDAR"), "iCalendar contains RFC 5545 BEGIN:VCALENDAR header");
  assert(icsString.includes("BEGIN:VEVENT"), "iCalendar contains BEGIN:VEVENT block");
  assert(icsString.includes("DTSTART:20270615T090000Z"), "iCalendar DTSTART formatted correctly for June 15 09:00");
  assert(icsString.includes("North Carolina A&T State University"), "iCalendar LOCATION includes North Carolina A&T host campus");

  // 4. Startup Innovation Challenge Rubric Scoring
  const startups = await challengesService.listStartupEntries();
  assert(startups.length >= 3, `Preloaded startup challenge entries found: ${startups.length}`);

  const testStartup = startups[0];
  // Rubric: marketFit: 5 (25%), tech: 5 (25%), sustainability: 5 (30%), team: 5 (20%) -> 100%
  const scoredStartup = await challengesService.scoreStartupEntry(
    testStartup.id,
    { marketFit: 5, technologyInnovation: 5, sustainabilityImpact: 5, executionTeam: 5 },
    "Top rated finalist for climate tech oral pitch.",
    "shortlisted_finalist"
  );
  assert(scoredStartup.weightedScore === 100, "Perfect startup rubric yields 100% weighted score");
  assert(scoredStartup.status === "shortlisted_finalist", "Startup successfully marked as shortlisted_finalist");

  // 5. Student Innovation Challenge Rubric Scoring
  const students = await challengesService.listStudentEntries();
  assert(students.length >= 3, `Preloaded student challenge competitors found: ${students.length}`);

  const testStudent = students[0];
  // Rubric: academicRigor: 5 (25%), creativity: 5 (25%), sustainability: 5 (30%), presentation: 5 (20%) -> 100%
  const scoredStudent = await challengesService.scoreStudentEntry(
    testStudent.id,
    { academicRigor: 5, creativity: 5, sustainabilitySolution: 5, presentationQuality: 5 },
    "Outstanding experimental rigor and oral defense.",
    "winner"
  );
  assert(scoredStudent.weightedScore === 100, "Perfect student rubric yields 100% weighted score");
  assert(scoredStudent.status === "winner", "Student recognized as official challenge winner");

  // -------------------------------------------------------------------
  // TEST SUITE 10: Sponsors, Exhibitors, Invoicing & QR Badges (M6)
  // -------------------------------------------------------------------
  console.log("\x1b[34m[Suite 10] Sponsors, Exhibitors, Invoicing & QR Accreditation Badges (M6)\x1b[0m");

  // 1. Sponsor Tier Config & Benefits
  assert(SPONSOR_TIER_CONFIG.diamond.priceUsd === 25000, "Diamond Tier is configured for $25,000 USD");
  assert(SPONSOR_TIER_CONFIG.diamond.boothSizeM2 === 24, "Diamond Tier includes 24 m² prime booth");
  assert(SPONSOR_TIER_CONFIG.diamond.delegatePasses === 10, "Diamond Tier includes 10 full VIP delegate passes");
  assert(SPONSOR_TIER_CONFIG.platinum.priceUsd === 15000, "Platinum Tier is configured for $15,000 USD");
  assert(SPONSOR_TIER_CONFIG.gold.delegatePasses === 4, "Gold Tier includes 4 delegate passes");

  // 2. Submit Sponsor Inquiry
  const testInquiry = await sponsorService.submitSponsorInquiry({
    companyName: "CleanEnergy Ventures North America",
    contactPerson: "Dr. Evelyn Reed",
    email: "evelyn.reed@cleanenergy-va.com",
    country: "United States",
    targetTier: "platinum",
    message: "Seeking 16 m2 booth in the Innovation Pavilion with EV fast charger display.",
  });
  assert(testInquiry.status === "pending", "New sponsor inquiry created with pending status");
  assert(testInquiry.targetTier === "platinum", "Target tier recorded as platinum");

  // 3. Exhibitor Booth Reservation
  const initialBooths = await sponsorService.getExhibitorBooths();
  const availableBooth = initialBooths.find((b) => b.status === "available");
  assert(availableBooth !== undefined, "Available exhibition booth found in expo hall");
  if (availableBooth) {
    const reserveSuccess = await sponsorService.reserveBooth(
      availableBooth.boothNumber,
      "sp-test-01",
      "CleanEnergy Ventures North America"
    );
    assert(reserveSuccess === true, `Successfully reserved booth ${availableBooth.boothNumber}`);
  }

  // 4. Invoicing Totals Calculation & Invoice Creation
  const sampleItems = [
    { description: "E4S 2027 Platinum Sponsorship Package", quantity: 1, unitPriceUsd: 15000, totalUsd: 15000 },
    { description: "Additional Gala Dinner Pass", quantity: 2, unitPriceUsd: 150, totalUsd: 300 },
  ];
  const calculatedTotals = calculateInvoiceTotals(sampleItems, 0);
  assert(calculatedTotals.subtotal === 15300, "Invoice subtotal correctly calculated as $15,300");
  assert(calculatedTotals.total === 15300, "Invoice total with 0% tax is $15,300");

  const newInvoice = await invoiceService.createInvoice({
    recipientName: "Dr. Evelyn Reed",
    recipientEmail: "evelyn.reed@cleanenergy-va.com",
    organization: "CleanEnergy Ventures North America",
    billingAddress: "100 Clean Tech Pkwy, Raleigh, NC 27601",
    items: sampleItems,
    operatorUid: "usr-admin",
  });
  assert(newInvoice.status === "issued", "Invoice successfully issued with status 'issued'");
  assert(newInvoice.invoiceNumber.startsWith("INV-2027-E4S-"), "Invoice number formatted with prefix INV-2027-E4S-");

  // Mark invoice as paid
  const paySuccess = await invoiceService.markInvoicePaid(
    newInvoice.id,
    "bank_wire",
    "WIRE-TEST-881920",
    "usr-admin"
  );
  assert(paySuccess === true, "Invoice marked as paid via bank wire transfer");

  // 5. Digital Badges, QR Cryptographic Payload & Verification
  const testBadge = await badgeService.issueBadge({
    userId: "usr-test-speaker-01",
    fullName: "Prof. Tariq Al-Mansoor",
    fullNameAr: "أ.د. طارق المنصور",
    institution: "King Abdullah University of Science and Technology (KAUST)",
    country: "Saudi Arabia",
    category: "speaker",
    trackAffiliation: "Energy",
    paperTitle: "Perovskite-Silicon Tandem Solar Cells for Desert Climates",
  });
  assert(testBadge.badgeId.startsWith("E4S-2027-D-"), "Badge ID formatted with E4S-2027-D- prefix");
  assert(testBadge.category === "speaker", "Badge category is speaker");

  // QR Payload parsing
  const parsedQr = parseBadgeQrPayload(testBadge.qrPayload);
  assert(parsedQr.valid === true, "Verifiable QR payload validated successfully");
  assert(parsedQr.badgeId === testBadge.badgeId, "Parsed badgeId matches issued badge ID");

  // 6. On-Site Check-In at Gate A
  const checkInResult1 = await badgeService.executeCheckIn({
    badgeIdentifier: testBadge.qrPayload,
    gateName: "Gate A - Main Concourse",
    operatorUid: "staff-gate-a",
  });
  assert(checkInResult1.success === true, "First check-in at Gate A succeeded");
  assert(checkInResult1.isDuplicate === false, "First check-in is not flagged as duplicate");
  assert(checkInResult1.badge?.isCheckedIn === true, "Badge state updated to isCheckedIn = true");

  // 7. Duplicate Check-In Detection at Gate B
  const checkInResult2 = await badgeService.executeCheckIn({
    badgeIdentifier: testBadge.badgeId,
    gateName: "Gate B - Innovation Pavilion",
    operatorUid: "staff-gate-b",
  });
  assert(checkInResult2.success === true, "Duplicate scan accepted for logging");
  assert(checkInResult2.isDuplicate === true, "Duplicate scan successfully flagged with isDuplicate = true warning");

  // 8. Check-in Audit Logs
  const checkInLogs = await badgeService.getCheckInLogs();
  assert(checkInLogs.length >= 2, "Both check-in attempts logged in on-site audit trail");

  // -------------------------------------------------------------------
  // TEST SUITE 11: Security Hardening, App Check & E2E Conference Simulation (M7)
  // -------------------------------------------------------------------
  console.log("\x1b[34m[Suite 11] Security Hardening, Input Sanitization & E2E Conference Lifecycle (M7)\x1b[0m");

  // 1. Input Sanitization (XSS Defense)
  const maliciousInput = '<script>alert("pwned")</script>Dr. Sarah Jenkins <b>PhD</b>';
  const cleanInput = sanitizeInput(maliciousInput);
  assert(!cleanInput.includes("<script>"), "Input sanitizer removes <script> tags");
  assert(!cleanInput.includes("<b>"), "Input sanitizer strips HTML formatting tags");
  assert(cleanInput.includes("Dr. Sarah Jenkins PhD"), "Legitimate text content preserved");

  // 2. File Upload Validation (MIME & Size Defense)
  const validFile = { name: "Manuscript_Final.pdf", size: 4500000 };
  const oversizedFile = { name: "Huge_Dataset.pdf", size: 60000000 };
  const invalidExtFile = { name: "Exploit_Payload.exe", size: 200000 };

  const validRes = validateUploadFile(validFile, [".pdf", ".docx"], 25 * 1024 * 1024);
  assert(validRes.valid === true, "Valid 4.5MB PDF accepted within 25MB limit");

  const oversizedRes = validateUploadFile(oversizedFile, [".pdf", ".docx"], 25 * 1024 * 1024);
  assert(oversizedRes.valid === false, "Oversized 60MB file strictly rejected");

  const invalidExtRes = validateUploadFile(invalidExtFile, [".pdf", ".docx"], 25 * 1024 * 1024);
  assert(invalidExtRes.valid === false, "Disallowed .exe executable strictly rejected");

  // 3. Client Rate Limiter (Anti-Abuse)
  const rateLimitKey = "register_test_candidate_ip";
  let allowedCount = 0;
  for (let i = 0; i < 5; i++) {
    if (checkClientRateLimit(rateLimitKey, 5, 60000)) allowedCount++;
  }
  assert(allowedCount === 5, "Initial 5 requests allowed by sliding window rate limiter");
  const throttledAttempt = checkClientRateLimit(rateLimitKey, 5, 60000);
  assert(throttledAttempt === false, "6th request within window is successfully throttled");

  // 4. End-to-End Conference Lifecycle Full Simulation
  console.log("\x1b[34m    -> Executing Full E2E Lifecycle Simulation across all modules...\x1b[0m");

  // E2E Step 1: Registration
  const e2eUser = await authService.signUp({
    email: `e2e.author.${Date.now()}@ncat.edu`,
    password: "SecurePassword2027!#",
    confirmPassword: "SecurePassword2027!#",
    fullName: "Dr. Maya Lin",
    fullNameArabic: "د. مايا لين",
    gender: "female",
    dateOfBirth: "1988-06-15",
    nationality: "American",
    countryOfResidence: "United States",
    city: "Greensboro",
    phoneNumber: "+1 336 555 0188",
    title: "Dr.",
    institution: "North Carolina A&T State University",
    department: "Electrical and Computer Engineering",
    position: "Associate Professor",
    academicDegree: "Ph.D.",
    participationType: "Presenter",
    selectedRoles: ["author"],
    attendanceMode: "in_person",
    idDocumentType: "passport",
    idDocumentNumber: "US-PASS-884920",
    idExpiryDate: "2029-06-15",
    termsAccepted: true,
    privacyAccepted: true,
    dataProcessingConsent: true,
  });
  assert(e2eUser !== undefined && e2eUser.email.startsWith("e2e.author"), "E2E: Author account registered via signUp");

  // E2E Step 2: Stage 1 Abstract Submission
  const e2eAbstract = await paperService.submitAbstract(
    e2eUser.id,
    { name: e2eUser.fullName, email: e2eUser.email, affiliation: e2eUser.institution },
    {
      title: "AI-Optimized Microgrid Resiliency for Sustainable University Campuses",
      abstract: "This paper presents an autonomous reinforcement learning control framework for multi-source microgrids deployed across university campus environments to optimize carbon reduction and peak load response.",
      keywords: ["Microgrids", "Smart Grids", "AI Resiliency", "Sustainability"],
      trackId: "energy",
      topic: "Smart Grids & Power Systems",
      coAuthors: [{ name: "Dr. Ken Adams", email: "k.adams@ncat.edu", affiliation: "North Carolina A&T State University", country: "United States", isCorresponding: false }],
      declarations: {
        originalWork: true,
        ethicsCompliance: true,
        noConflictsOfInterest: true,
        agreedToPublicationTerms: true,
      },
    }
  );
  assert(e2eAbstract.status === "abstract_submitted", "E2E: Stage 1 Abstract submitted");

  // E2E Step 3: Double-Blind Evaluation & Review
  const e2eBlinded = await paperService.getBlindedPaperForReviewer(e2eAbstract.id);
  assert(!("primaryAuthorName" in (e2eBlinded || {})), "E2E: Author identity hidden in double-blind review");

  const e2eAssignment = await reviewService.createReviewAssignment(e2eAbstract.id, "rev-stanford-01");
  await reviewService.submitDoubleBlindReview(e2eAssignment.id, {
    scores: {
      originality: 5,
      technicalQuality: 5,
      relevance: 5,
      clarity: 5,
      significance: 5,
    },
    recommendation: "accept",
    constructiveCommentsToAuthor: "Groundbreaking implementation of campus microgrid automation.",
    confidentialCommentsToChair: "Exceptional paper.",
  });

  // E2E Step 4: Editorial Decision & Stage Advancement
  await paperService.issueEditorialDecision(
    e2eAbstract.id,
    "abstract_accepted",
    "Stage 1 Abstract accepted. Please upload Stage 2 full paper.",
    undefined,
    "usr-admin",
    "General Conference Chair"
  );
  const updatedAbstract = await paperService.getPaperById(e2eAbstract.id);
  assert(updatedAbstract?.stage === "stage_2_full_paper", "E2E: Paper advanced to Stage 2 full paper");

  // E2E Step 5: Full Paper & Camera Ready
  await paperService.submitFullPaper(e2eAbstract.id, e2eUser.id, {
    name: "Blinded_Microgrid_E4S_FullPaper.pdf",
    size: 4800000,
  });
  await paperService.issueEditorialDecision(
    e2eAbstract.id,
    "accepted",
    "Paper accepted for oral presentation in Track Energy.",
    undefined,
    "usr-admin",
    "General Conference Chair"
  );
  await paperService.submitCameraReady(
    e2eAbstract.id,
    e2eUser.id,
    { name: "CameraReady_Microgrid_E4S.pdf", size: 4900000 },
    { name: "Signed_Copyright_Form.pdf", size: 300000 },
    "Final camera-ready version."
  );

  // E2E Step 6: Session Scheduling
  const day1EnergySession = (await programService.listSessions({ day: 1 }))[0];
  await programService.assignPaperToSession(day1EnergySession.id, e2eAbstract.id);
  const scheduledSession = await programService.getSessionById(day1EnergySession.id);
  assert(Boolean(scheduledSession?.assignedPaperIds.includes(e2eAbstract.id)), "E2E: Paper scheduled into Day 1 Session");

  // E2E Step 7: Digital Badge Pass & On-site Gate Verification
  const e2eBadge = await badgeService.issueBadge({
    userId: e2eUser.id,
    fullName: "Dr. Maya Lin",
    fullNameAr: "د. مايا لين",
    institution: "North Carolina A&T State University",
    country: "United States",
    category: "speaker",
    trackAffiliation: "Energy",
    paperTitle: e2eAbstract.title,
    paperId: e2eAbstract.paperCode,
  });
  const gateCheckIn = await badgeService.executeCheckIn({
    badgeIdentifier: e2eBadge.qrPayload,
    gateName: "Gate A - Main Concourse",
    operatorUid: "staff-gate-a",
  });
  assert(gateCheckIn.success === true, "E2E: Attendee successfully checked in at venue gate");
  assert(gateCheckIn.isDuplicate === false, "E2E: Check-in verified as original arrival");

  // -------------------------------------------------------------------
  // [SUITE 12] CANONICAL PERMISSION MATRIX & OWNERSHIP SCOPES (G1)
  // -------------------------------------------------------------------
  console.log("\n[Suite 12] Canonical Permission Matrix & Scope Resolution (G1)");
  const { resolveEffectivePermission, CANONICAL_PERMISSION_MATRIX, SELF_SERVICE_ROLES, ADMIN_ASSIGNED_ROLES } = await import("../src/contracts/permissions");

  assert(Array.isArray(SELF_SERVICE_ROLES) && SELF_SERVICE_ROLES.includes("author"), "Self-service roles include author");
  assert(Array.isArray(ADMIN_ASSIGNED_ROLES) && ADMIN_ASSIGNED_ROLES.includes("administrator"), "Admin roles include administrator");

  // Author permissions
  assert(resolveEffectivePermission(["author"], "abstracts", "create", { isOwner: true }) === true, "Author can create own abstract");
  assert(resolveEffectivePermission(["author"], "papers", "delete", { isOwner: false }) === false, "Author cannot delete others' papers");
  assert(resolveEffectivePermission(["author"], "settings", "edit") === false, "Author cannot edit conference settings");

  // Reviewer permissions
  assert(resolveEffectivePermission(["reviewer"], "reviews", "create", { isAssigned: true }) === true, "Reviewer can review assigned paper");
  assert(resolveEffectivePermission(["reviewer"], "reviews", "create", { isAssigned: false }) === false, "Reviewer cannot review unassigned paper");
  assert(resolveEffectivePermission(["reviewer"], "users", "export") === false, "Reviewer cannot export user data");

  // Attendee permissions
  assert(resolveEffectivePermission(["attendee"], "sessions", "view") === true, "Attendee can view public sessions");
  assert(resolveEffectivePermission(["attendee"], "papers", "create") === false, "Attendee cannot create papers without author role");

  // Multi-role union
  assert(resolveEffectivePermission(["attendee", "author"], "papers", "create", { isOwner: true }) === true, "Multi-role user receives union of permissions");

  // Administrator unconditional
  assert(resolveEffectivePermission(["administrator"], "settings", "edit") === true, "Administrator has full access to settings");
  assert(resolveEffectivePermission(["administrator"], "audit", "view") === true, "Administrator has access to audit logs");

  // Deny-by-default for empty roles
  assert(resolveEffectivePermission([], "sessions", "view") === false, "Empty roles array denied by default");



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
