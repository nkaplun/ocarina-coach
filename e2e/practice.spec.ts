import { expect, test } from "@playwright/test";

// #35 AC1: real user paths through a production build. Signed out, so no
// database is needed; the fake mic plays a C5 tone (see playwright.config.ts).

test("fingering chart: pick a note, see its holes and target pitch", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: /fingering chart/i }).click();
  await expect(
    page.getByRole("heading", { name: "Fingering chart" }),
  ).toBeVisible();

  await page
    .getByRole("navigation", { name: "Pick a note" })
    .getByRole("link", { name: "D6", exact: true })
    .click();

  await expect(page).toHaveURL(/note=D6/);
  await expect(page.getByText("1174.7 Hz")).toBeVisible();
  await expect(page.getByRole("img", { name: /D6/ })).toBeVisible();
});

test("live practice: play C5 into the mic and get a hit", async ({ page }) => {
  await page.goto("/practice");
  await expect(page.getByLabel("Target note")).toHaveValue("C5");

  await page.getByRole("button", { name: "Start listening" }).click();

  const detected = page.getByRole("definition").filter({ hasText: "C5" });
  await expect(detected.first()).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText("Right note")).toBeVisible();
  await expect(
    page.getByText("Hit! You held C5 in tune for half a second."),
  ).toBeVisible({ timeout: 10_000 });

  // Signed out: the hit is not saved, and the page says so (S1-8 AC5).
  await expect(page.getByText("Sign in to save your progress.")).toBeVisible();

  await page.getByRole("button", { name: /stop/i }).click();
  await expect(
    page.getByRole("button", { name: "Start listening" }),
  ).toBeVisible();
});
