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

test('the Chordata overview stops non-avian lineages at orders and birds at major clades', async ({ page }) => {
  await page.goto('/?skipIntro=1');
  const expectedOrderCount = await page.evaluate(async () => {
    const response = await fetch('./data/chordata-atlas.json');
    const data = await response.json() as {
      nodes: Array<{ rank: string; majorGroup: string; lineageIds: string[] }>;
    };
    return data.nodes.filter(node => (
      node.rank === 'order'
      && node.majorGroup !== 'aves'
      && !node.lineageIds.includes('Percomorpha')
    )).length;
  });

  await expect(page.locator('.tree-node[data-rank="order"]')).toHaveCount(expectedOrderCount);
  await expect(page.locator('.tree-node[data-rank="family"]')).toHaveCount(0);
  await expect(page.locator('.tree-node[data-node-id="Percomorpha"]')).toHaveCount(1);
  await expect(page.locator('.tree-node[data-node-id="Ophidiaria"]')).toHaveCount(1);
  await expect(page.locator('.tree-node[data-node-id="order-Ophidiiformes"]')).toHaveCount(0);
  await expect(page.locator('.tree-node[data-node-id="Palaeognathae"]')).toHaveCount(1);
  await expect(page.locator('.tree-node[data-node-id="Galloanserae"]')).toHaveCount(1);
  await expect(page.locator('.tree-node[data-node-id="Neoaves"]')).toHaveCount(1);
  await expect(page.locator('.tree-node[data-node-id="Struthioniformes"]')).toHaveCount(0);
  await expect(page.locator('.period-bands [data-period="Paleogene"]')).toHaveCount(1);
  await expect(page.locator('.period-bands [data-period="Neogene"]')).toHaveCount(1);
  await expect(page.locator('.period-bands [data-period="Quaternary"]')).toHaveCount(1);

  const orderedNodes = [
    'Cephalochordata',
    'Tunicata',
    'Myxini',
    'Chondrichthyes',
    'Actinopterygii',
    'Amphibia',
    'Aves',
    'Mammalia'
  ];
  const verticalPositions = await page.locator('.tree-node').evaluateAll((nodes, ids) => ids.map(id => {
    const node = nodes.find(item => item.getAttribute('data-node-id') === id) as SVGGElement | undefined;
    return node?.getCTM()?.f ?? -1;
  }), orderedNodes);
  expect(verticalPositions.every((position, index) => index === 0 || position > verticalPositions[index - 1])).toBe(true);

  await page.locator('.tree-node[data-node-id="Ophidiaria"]').click();
  await expect(page.locator('[data-tree-title]')).toContainText('鼬鱼系');
  await expect(page.locator('.tree-node[data-node-id="order-Ophidiiformes"]')).toHaveCount(1);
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

test('loading more families preserves the atlas scroll position', async ({ page }) => {
  await page.goto('/?skipIntro=1');
  await page.locator('[data-view="atlas"]').click();

  const scroller = page.locator('.atlas-view');
  const loadMore = page.locator('.load-more');
  await loadMore.scrollIntoViewIfNeeded();
  const initialScrollTop = await scroller.evaluate(element => element.scrollTop);
  const initialCardCount = await page.locator('.family-card').count();
  expect(initialScrollTop).toBeGreaterThan(0);

  await loadMore.click();
  await expect.poll(() => page.locator('.family-card').count()).toBeGreaterThan(initialCardCount);
  await scroller.evaluate(element => new Promise<void>(resolve => {
    requestAnimationFrame(() => resolve());
  }));

  const updatedScrollTop = await scroller.evaluate(element => element.scrollTop);
  expect(Math.abs(updatedScrollTop - initialScrollTop)).toBeLessThanOrEqual(1);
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
