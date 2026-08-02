import { expect, test } from '@playwright/test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

test('intro panorama enters the unified tree', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.intro-brand h1')).toHaveText('CHORDATA');
  expect(await page.locator('.intro-lane').count()).toBeGreaterThanOrEqual(6);
  await expect(page.locator('.intro-card').first()).toBeVisible();
  await page.locator('[data-intro-enter]').click();
  await expect(page.locator('[data-workspace]')).toHaveClass(/workspace--active/);
  await expect(page.locator('[data-tree-title]')).toContainText('脊索动物门');
});

test('atlas, search, language, and detail drawer work together', async ({ page }) => {
  await page.goto('/?skipIntro=1');
  await page.locator('[data-view="atlas"]').click();
  const initialGrid = await page.locator('.family-grid').evaluate(grid => ({
    cards: grid.children.length,
    columns: getComputedStyle(grid).gridTemplateColumns.split(/\s+/).filter(Boolean).length
  }));
  expect(initialGrid.cards % initialGrid.columns).toBe(0);
  await page.locator('.family-card').first().click();
  await expect(page.locator('[data-detail]')).toHaveClass(/detail-drawer--open/);
  await expect(page.locator('.detail-image img')).toBeVisible();
  await page.locator('[data-detail-close]').click();

  await page.locator('[data-search-toggle]').click();
  await page.locator('[data-search-input]').fill('Hominidae');
  await expect(page.locator('.search-result')).toHaveCount(1);
  await page.locator('.search-result').click();
  await expect(page.locator('#detail-title')).toContainText('人科');
  await page.locator('[data-detail-close]').click();

  await page.locator('[data-language]').click();
  await expect(page.locator('[data-copy="tree"]')).toHaveText('Phylogeny');
});

test('focused tree nodes expose their dedicated description', async ({ page }) => {
  await page.goto('/?skipIntro=1&taxon=Cephalochordata');
  await expect(page.locator('[data-tree-title]')).toContainText('头索动物亚门');
  await expect(page.locator('[data-tree-description]')).not.toBeEmpty();
  const chinese = await page.locator('[data-tree-description]').textContent();
  await page.locator('[data-language]').click();
  await expect(page.locator('[data-tree-description]')).not.toHaveText(chinese || '');
});

test('portable HTML opens directly from the filesystem', async ({ page }) => {
  await page.goto(pathToFileURL(path.resolve('Chordata-atlas.html')).href);
  await expect(page.locator('.intro-brand h1')).toHaveText('CHORDATA');
  await page.waitForFunction(() => {
    const image = document.querySelector<HTMLImageElement>('.intro-card img');
    return Boolean(image?.complete && image.naturalWidth > 0);
  });
  await expect(page.locator('.intro-card img').first()).toHaveAttribute('src', /public\/assets\/images/);
  await page.locator('[data-intro-enter]').click();
  await expect(page.locator('[data-workspace]')).toHaveClass(/workspace--active/);
  await expect(page.locator('[data-tree-title]')).toContainText('脊索动物门');
});
