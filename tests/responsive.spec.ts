import { expect, test } from "@playwright/test";

const password = "NamiConnect2026!";
const widths = [375, 390, 430, 768, 1280];

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page) {
  await expect
    .poll(async () =>
      page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
    )
    .toBeTruthy();
}

async function login(page: import("@playwright/test").Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

test("key public and portal layouts fit mobile, tablet, and desktop widths", async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  test.skip(testInfo.project.name !== "desktop", "Responsive matrix runs once and controls its own viewport widths.");

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/opportunities");
    await expectNoHorizontalOverflow(page);

    await page.context().clearCookies();
    await login(page, "seeker@namiconnect.local");
    await expect(page).toHaveURL(/\/seeker\/dashboard/);
    await expectNoHorizontalOverflow(page);

    await page.context().clearCookies();
    await login(page, "employer@namiconnect.local");
    await expect(page).toHaveURL(/\/employer\/dashboard/);
    await expectNoHorizontalOverflow(page);

    await page.context().clearCookies();
    await login(page, "admin@namiconnect.local");
    await expect(page).toHaveURL(/\/admin\/overview/);
    await expectNoHorizontalOverflow(page);
  }
});
