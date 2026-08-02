import { expect, test } from '@playwright/test';

async function waitForInitialImages(page: import('@playwright/test').Page, selector = 'img') {
  await page.waitForFunction((imageSelector) => {
    const images = [...document.querySelectorAll<HTMLImageElement>(imageSelector)].slice(0, 4);
    return images.length > 0 && images.every(image => image.complete && image.naturalWidth > 0);
  }, selector);
}

test('desktop layouts remain framed and visible', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await waitForInitialImages(page, '.intro-card img');
  await expect(page.locator('.loading-screen')).toHaveCount(0);
  const title = await page.locator('.intro-brand').boundingBox();
  expect(title).not.toBeNull();
  expect(title!.x).toBeGreaterThanOrEqual(0);
  expect(title!.x + title!.width).toBeLessThanOrEqual(1440);
  await page.screenshot({ path: '/tmp/chordata-intro-desktop.png' });

  await page.locator('[data-intro-enter]').click();
  await expect(page.locator('[data-workspace]')).toHaveClass(/workspace--active/);
  await expect(page.locator('[data-intro]')).toHaveClass(/intro--hidden/);
  await page.screenshot({ path: '/tmp/chordata-tree-desktop.png' });

  await page.locator('[data-view="atlas"]').click();
  await waitForInitialImages(page, '.family-card img');
  const atlas = await page.locator('[data-panel="atlas"]').boundingBox();
  expect(atlas?.y).toBe(64);
  expect(atlas?.height).toBe(836);
  await page.screenshot({ path: '/tmp/chordata-atlas-desktop.png' });
});

test('2K layout uses the available canvas without scaling controls', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1440 });
  await page.goto('/');
  await expect(page.locator('.loading-screen')).toHaveCount(0);
  expect(await page.locator('.intro-lane').count()).toBe(10);
  const loadedPerLane = await page.locator('.intro-lane').evaluateAll(lanes => lanes.map(lane => {
    const cards = [...lane.querySelectorAll<HTMLElement>('.intro-card')];
    return {
      loaded: cards.filter(card => card.classList.contains('is-loaded')).length,
      uniqueBatch: Math.ceil(cards.length / 2)
    };
  }));
  expect(loadedPerLane.every(lane => lane.loaded >= lane.uniqueBatch)).toBe(true);
  const firstCard = await page.locator('.intro-card').first().boundingBox();
  expect(firstCard?.width).toBeGreaterThanOrEqual(165);
  await page.screenshot({ path: '/tmp/chordata-intro-2k.png' });

  await page.locator('[data-intro-enter]').click();
  await expect(page.locator('[data-workspace]')).toHaveClass(/workspace--active/);
  await expect(page.locator('[data-intro]')).toHaveClass(/intro--hidden/);
  await page.screenshot({ path: '/tmp/chordata-tree-2k.png' });
  const treeScroller = page.locator('.tree-scroller');
  const treeScrollRange = await treeScroller.evaluate(element => element.scrollHeight - element.clientHeight);
  expect(treeScrollRange).toBeGreaterThan(3000);
  await treeScroller.evaluate(element => { element.scrollTop = (element.scrollHeight - element.clientHeight) / 2; });
  await page.screenshot({ path: '/tmp/chordata-tree-middle-2k.png' });
  await treeScroller.evaluate(element => { element.scrollTop = element.scrollHeight; });
  await page.screenshot({ path: '/tmp/chordata-tree-bottom-2k.png' });
  await page.locator('[data-view="atlas"]').click();
  await waitForInitialImages(page, '.family-card img');
  const content = await page.locator('.atlas-content').boundingBox();
  expect(content?.width).toBeGreaterThanOrEqual(2100);
  const grid = await page.locator('.family-grid').evaluate(element => ({
    cards: element.children.length,
    columns: getComputedStyle(element).gridTemplateColumns.split(/\s+/).filter(Boolean).length
  }));
  expect(grid.cards).toBe(64);
  expect(grid.cards % grid.columns).toBe(0);
  await page.screenshot({ path: '/tmp/chordata-atlas-2k.png' });
});

test('mobile intro, atlas, and detail sheet fit the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await waitForInitialImages(page, '.intro-card img');
  await expect(page.locator('.loading-screen')).toHaveCount(0);
  await page.screenshot({ path: '/tmp/chordata-intro-mobile.png' });
  await page.locator('[data-intro-enter]').click();
  await expect(page.locator('[data-workspace]')).toHaveClass(/workspace--active/);
  await expect(page.locator('[data-intro]')).toHaveClass(/intro--hidden/);
  await page.locator('[data-view="atlas"]').click();
  await waitForInitialImages(page, '.family-card img');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: '/tmp/chordata-atlas-mobile.png' });

  await page.locator('.family-card').first().click();
  await page.waitForTimeout(320);
  const drawer = await page.locator('[data-detail]').boundingBox();
  expect(drawer).not.toBeNull();
  expect(drawer!.x).toBeGreaterThanOrEqual(0);
  expect(drawer!.x + drawer!.width).toBeLessThanOrEqual(390);
  expect(drawer!.y + drawer!.height).toBeLessThanOrEqual(845);
  await page.screenshot({ path: '/tmp/chordata-detail-mobile.png' });
});
