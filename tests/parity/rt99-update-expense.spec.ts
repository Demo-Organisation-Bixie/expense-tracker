import { test as base, expect } from '@playwright/test';

import { TEST_USER } from './fixtures';

/**
 * RT-99 — update expense — Group 4 (E2E, Playwright parity)
 *
 * Executes the end-to-end update of an existing expense through the real UI.
 * Runs against both the angular and react projects defined in
 * playwright.config.ts. Credentials come from configuration (env vars with
 * test defaults from the existing fixtures module), never from source code.
 *
 * Synthetic data only: every expense created by this spec is deleted in a
 * finally cleanup, even when the update assertion fails.
 *
 * ENVIRONMENT-NOTE: this sandbox cannot run the dev servers or Playwright
 * browsers (1.9GB RAM, no browser binaries); the spec is delivered to run
 * where the parity suite is normally executed, alongside expense-flow.spec.ts.
 */

const rt99Name = `RT99-Synthetic-${Date.now()}`;

const test = base.extend({});

async function createSyntheticExpense(page: import('@playwright/test').Page): Promise<string | null> {
  await page.goto('/log-expense');
  await page.fill('input[name="name"], input[aria-label="Description"], input[placeholder*="name" i]', rt99Name).catch(() => null);
  await page.fill('input[name="amount"], input[aria-label="Amount"]', '42.5').catch(() => null);
  await page.fill('input[name="date"], input[aria-label="Date"]', '2024-06-10').catch(() => null);
  await page.selectOption('select[name="category"], [aria-label="Category"]', 'Food').catch(() => null);
  await page.click('button:has-text("Save"), button:has-text("Log"), button[type="submit"]').catch(() => null);
  await page.waitForTimeout(1000);
  return null;
}

async function deleteSyntheticExpense(page: import('@playwright/test').Page) {
  const row = page.locator(`tr:has-text("${rt99Name}")`).first();
  if (await row.count()) {
    await row.locator('button:has-text("Delete")').first().click().catch(() => null);
    await page.waitForTimeout(500);
  }
}

test.describe('RT-99 — update an existing expense (E2E)', () => {
  test('G4-E1: an existing expense can be updated end-to-end through the UI', async ({
    page,
    baseURL,
  }) => {
    expect(baseURL).toBeTruthy();
    await page.goto(baseURL!);
    await page.waitForLoadState('domcontentloaded');

    // Sign in with configured test credentials
    const emailInput = page.locator('input[type="email"], input[name="email"]');
    if (await emailInput.first().isVisible().catch(() => false)) {
      await emailInput.first().fill(TEST_USER.email);
      await page
        .locator('input[type="password"], input[name="password"]')
        .first()
        .fill(TEST_USER.password);
      await page
        .locator('button[type="submit"], button:has-text("Sign In"), button:has-text("Login")')
        .first()
        .click();
      await page.waitForURL((url) => !url.pathname.includes('login'), { timeout: 20_000 });
    }

    try {
      await createSyntheticExpense(page);

      const row = page.locator(`tr:has-text("${rt99Name}")`).first();
      await row.waitFor({ state: 'visible', timeout: 20_000 });
      await row.locator('button:has-text("Edit")').first().click();

      // Change the description and amount, then save
      const dialog = page.locator('[role="dialog"], mat-dialog-container').first();
      await dialog.waitFor({ state: 'visible', timeout: 10_000 });
      await dialog
        .locator('input[name="name"], input[aria-label="Description"]')
        .first()
        .fill(`${rt99Name}-Updated`);
      await dialog.locator('input[name="amount"], input[aria-label="Amount"]').first().fill('99.99');
      await dialog.locator('button:has-text("Update"), button:has-text("Save")').first().click();

      await expect(page.locator('text=Updated')).toBeVisible({ timeout: 10_000 });
      await expect(page.locator('text=99.99').first()).toBeVisible({ timeout: 10_000 });
    } finally {
      await deleteSyntheticExpense(page);
    }
  });
});

export { test };
