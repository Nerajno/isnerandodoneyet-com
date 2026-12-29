import { expect, test, type Page } from '@playwright/test';
import { initialYears } from '../../src/data/years';

/** The page is prerendered, so wait for Vue to take over before clicking anything. */
const hydrated = (page: Page) =>
  page.waitForFunction(() => '__vue_app__' in (document.querySelector('#app') ?? {}));

const latest = [...initialYears].sort((a, b) => b.year - a.year)[0];
// A finished year, so these tests don't change meaning on January 1.
const PAST_YEAR = 2025;

const routes = {
  '/': 'Is Nerando done yet?',
  '/archives': 'Archives',
  '/history': /\S/,
  '/privacy': 'Privacy',
  [`/year/${PAST_YEAR}`]: `${PAST_YEAR}`,
};

for (const [path, heading] of Object.entries(routes)) {
  test(`${path} loads with its heading and no script errors`, async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', (e) => errors.push(e));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await hydrated(page);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
    expect(errors).toEqual([]);
  });
}

test('home shows the raw count for every goal', async ({ page }) => {
  await page.goto('/');
  const verdict = page.getByRole('region', { name: /Is Nerando done yet/ });
  for (const goal of latest.items) {
    await expect(verdict.getByRole('listitem').filter({ hasText: goal.title })).toContainText(
      `${goal.completed} of ${goal.total}`,
    );
  }
});

test('the board switches to the log by click and back by keyboard, and the link remembers it', async ({ page }) => {
  await page.goto(`/year/${PAST_YEAR}`);
  await hydrated(page);
  const log = page.getByRole('tab', { name: /^Log/ });
  const board = page.getByRole('tab', { name: /^Board/ });

  await log.click();
  await expect(page).toHaveURL(/\?view=log$/);
  await page.reload();
  await expect(log).toHaveAttribute('aria-selected', 'true');

  await hydrated(page);
  await log.press('ArrowLeft');
  await expect(board).toBeFocused();
  await expect(board).toHaveAttribute('aria-selected', 'true');
  await expect(page).not.toHaveURL(/view=log/);
});

test('the chosen theme survives a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await hydrated(page);
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('a mistyped address gets the 404 page and a link to the year it meant', async ({ page }) => {
  await page.goto(`/years/${PAST_YEAR}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nothing here.');
  await page.getByRole('link', { name: `See the ${PAST_YEAR} record` }).click();
  await expect(page).toHaveURL(new RegExp(`/year/${PAST_YEAR}$`));
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the record is still there to read', async ({ page }) => {
    await page.goto('/archives');
    await expect(page.locator('#app')).toContainText('Nerando Johnson tracked');
    await page.goto(`/year/${PAST_YEAR}`);
    await expect(page.getByRole('tabpanel')).toBeVisible();
  });
});
