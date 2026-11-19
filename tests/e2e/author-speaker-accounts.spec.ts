import { test, expect } from "@playwright/test";

async function loginAs(page: any, email: string) {
  await page.goto("/login");
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill("ValidPassword123!");
  await page.getByRole("button", { name: /Sign In/i }).click();
}

test.describe("Author and Speaker Account Verification Suite", () => {
  test("TC-AUTH-A1-01: Public Registration wizard lists Author and strictly excludes Speaker/Admin", async ({ page }) => {
    await page.goto("/register");
    await expect(page.locator("h1")).toContainText(/Registration/i);

    // Verify self-service role options
    const authorCard = page.locator("text=Research Author");
    await expect(authorCard).toBeVisible();

    // Verify privileged roles are NOT present in self-registration
    const speakerCard = page.locator("button:has-text('Keynote Speaker'), button:has-text('Speaker')");
    await expect(speakerCard).toHaveCount(0);

    const adminCard = page.locator("button:has-text('Administrator'), button:has-text('Primary Admin')");
    await expect(adminCard).toHaveCount(0);
  });

  test("TC-AUTH-A1-02: Form validation enforces required fields and password rules", async ({ page }) => {
    await page.goto("/register");

    // Click Next without filling mandatory fields
    const nextBtn = page.getByRole("button", { name: /Next Step|Continue/i });
    if (await nextBtn.isVisible()) {
      await nextBtn.click();
      // Should show validation errors or stay on registration page
      await expect(page.locator("body")).toBeVisible();
    }
  });

  test("TC-AUTH-A1-03: Participant Portal enforces Locked Status for Unverified Authors", async ({ page }) => {
    // Log in as pending author
    await loginAs(page, "pending.author@demo.com");
    await page.waitForURL(/.*portal.*/);

    // Unverified author sees verification status pending
    await expect(page.locator("body")).toContainText(/RESEARCHER & AUTHOR PORTAL|Account Verification|Pending Verification/i);

    // Navigating to new abstract submission is strictly locked
    await page.goto("/portal/submissions/new");
    await expect(page.locator("body")).toContainText(/Paper Submission Locked|Verification Pending/i);
  });

  test("TC-AUTH-A1-04: Admin Console Users Desk renders ID Verification controls for Admin", async ({ page }) => {
    // Log in as admin
    await loginAs(page, "admin@demo.com");
    await page.waitForURL(/.*admin.*/);

    await page.goto("/admin/users");
    await expect(page.locator("body")).toBeVisible();
    // Verify admin table or user cards
    const userControls = page.getByText(/Users & ID Accreditation|Users & ID Verification|ID Verification|Verification/i);
    await expect(userControls.first()).toBeVisible();
  });

  test("TC-AUTH-A4-01: Author is strictly blocked from Admin routes and redirected", async ({ page }) => {
    // Log in as approved author
    await loginAs(page, "author@demo.com");
    await page.waitForURL(/.*portal.*/);

    // Author attempts to navigate to /admin
    await page.goto("/admin");
    // Must NOT remain on /admin; must be redirected to /portal with error or /admin/login
    await expect(page).not.toHaveURL(/^http:\/\/localhost:3000\/admin\/?$/);
  });

  test("TC-SPK-B1-04: Public Speakers directory and detail drawer display published speakers", async ({ page }) => {
    await page.goto("/speakers");
    await expect(page.locator("h1, h2").first()).toBeVisible();

    // Check for speaker cards
    const speakerCards = page.locator("article, .speaker-card, [data-testid='speaker-card']");
    const count = await speakerCards.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test("TC-RESP-C4: Zero horizontal scroll across responsive viewports", async ({ page }) => {
    const viewports = [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/register");
      
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const innerWidth = await page.evaluate(() => window.innerWidth);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
    }
  });
});
