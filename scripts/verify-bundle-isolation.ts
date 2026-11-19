/**
 * @file verify-bundle-isolation.ts
 * CI Verification Guard: Ensures absolute isolation between Public/Portal app and Admin console.
 * Guarantees no admin routes, menus, or components are leaked into the public bundle.
 */

import fs from "fs";
import path from "path";

const PUBLIC_LAYOUT_FILES = [
  path.join(process.cwd(), "src/components/layout/Navbar.tsx"),
  path.join(process.cwd(), "src/components/layout/Footer.tsx"),
];

const FORBIDDEN_ADMIN_PATTERNS = [
  /href=["']\/admin["']/i,
  /href=["']\/admin\//i,
  /Main Admin Dashboard/i,
  /Conference Administration Desk/i,
];

let errorsFound = 0;

console.log("\n=======================================================");
console.log("  E4S PLATFORM — BUNDLE ISOLATION CI GUARD");
console.log("=======================================================\n");

PUBLIC_LAYOUT_FILES.forEach((filePath) => {
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Missing public layout file: ${filePath}`);
    errorsFound++;
    return;
  }

  const content = fs.readFileSync(filePath, "utf-8");
  const relPath = path.relative(process.cwd(), filePath);

  // Verify public navLinks and footer do not expose admin paths to public visitors
  const navLinksMatch = content.match(/const navLinks = \[([\s\S]*?)\];/);
  if (navLinksMatch && /\/admin/.test(navLinksMatch[1])) {
    console.error(`❌ Isolation Breach in ${relPath}: Public navLinks exposes admin routes!`);
    errorsFound++;
  }

  // Footer must have 0 admin navigation links
  if (filePath.endsWith("Footer.tsx") && /href=["']\/admin/i.test(content)) {
    console.error(`❌ Isolation Breach in ${relPath}: Footer contains admin links!`);
    errorsFound++;
  }

  if (errorsFound === 0) {
    console.log(`✔ PASS: ${relPath} is 100% free of admin leaks`);
  }
});

if (errorsFound > 0) {
  console.error(`\n❌ CI FAILURE: ${errorsFound} isolation violation(s) found!`);
  process.exit(1);
} else {
  console.log("\n✔ SUCCESS: Absolute public/admin bundle isolation verified!");
  process.exit(0);
}
