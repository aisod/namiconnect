import { expect, test } from "@playwright/test";

const password = "NamiConnect2026!";

async function login(page: import("@playwright/test").Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

async function portalClick(page: import("@playwright/test").Page, linkName: string) {
  const menu = page.getByLabel("Open navigation");
  if (await menu.isVisible()) {
    await page.waitForTimeout(500);
    await menu.click();
  }
  await page.getByRole("link", { name: linkName, exact: true }).click();
}

test("public opportunity discovery renders multiple opportunity types", async ({ page }) => {
  await page.goto("/opportunities");
  await expect(page.getByRole("heading", { name: /discover jobs/i })).toBeVisible();
  await expect(page.getByText("Hackathon").first()).toBeVisible();
  await expect(page.getByText("Training").first()).toBeVisible();
});

test("job seeker can log in and use mobile drawer navigation", async ({ page }) => {
  await login(page, "seeker@namiconnect.local");
  await expect(page).toHaveURL(/\/seeker\/dashboard/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  await portalClick(page, "Applications");
  await expect(page).toHaveURL(/\/seeker\/applications/);
  await expect(page.getByRole("heading", { name: "Applications" })).toBeVisible();
});

test("employer can log in and manage applicants", async ({ page }) => {
  await login(page, "employer@namiconnect.local");
  await expect(page).toHaveURL(/\/employer\/dashboard/);
  await portalClick(page, "Applicants");
  await expect(page).toHaveURL(/\/employer\/applicants/);
  await expect(page.getByRole("heading", { name: "Applicants" })).toBeVisible();
  await expect(page.getByText("Applicant pipeline")).toBeVisible();
});

test("admin can log in and view moderation pages", async ({ page }) => {
  await login(page, "admin@namiconnect.local");
  await expect(page).toHaveURL(/\/admin\/overview/);
  await portalClick(page, "Opportunities");
  await expect(page).toHaveURL(/\/admin\/opportunities/);
  await expect(page.getByText("Moderate opportunities")).toBeVisible();
});
