/**
 * @file verify-no-mocks.ts
 * CI Verification Guard: Ensures production code does not import mock files or leak mock demo data.
 * Enforces the Zero-Mock policy across the platform.
 */

import fs from "fs";
import path from "path";

const CHECK_DIRECTORIES = [
  path.join(process.cwd(), "src/app"),
  path.join(process.cwd(), "src/components"),
  path.join(process.cwd(), "src/contracts"),
];

const FORBIDDEN_CONTENT_PATTERNS = [
  /from\s+["'].*mockData["']/i,
  /from\s+["'].*\/mock\/["']/i,
  /admin@demo\.com/i,
  /reviewer@demo\.com/i,
  /author@demo\.com/i,
  /lorem\s+ipsum/i,
];

let totalFilesChecked = 0;
let errorsFound = 0;

console.log("\n=======================================================");
console.log("  E4S PLATFORM — ZERO-MOCK CI GUARD");
console.log("=======================================================\n");

function scanDirectory(dir: string) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDirectory(fullPath);
    } else if (/\.(tsx?|jsx?)$/.test(entry.name)) {
      totalFilesChecked++;
      const content = fs.readFileSync(fullPath, "utf-8");
      const relPath = path.relative(process.cwd(), fullPath);

      FORBIDDEN_CONTENT_PATTERNS.forEach((pattern) => {
        if (pattern.test(content)) {
          console.error(`❌ Mock Violation in ${relPath}: matches forbidden pattern [${pattern}]`);
          errorsFound++;
        }
      });
    }
  }
}

CHECK_DIRECTORIES.forEach(scanDirectory);

console.log(`Checked ${totalFilesChecked} production source files.`);

if (errorsFound > 0) {
  console.error(`\n❌ CI FAILURE: ${errorsFound} mock violation(s) detected!`);
  process.exit(1);
} else {
  console.log("\n✔ SUCCESS: Zero mock references detected in production code!");
  process.exit(0);
}
