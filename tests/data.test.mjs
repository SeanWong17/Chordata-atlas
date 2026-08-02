import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(projectRoot, 'public/data/chordata-atlas.json'), 'utf8'));
const byId = new Map(data.nodes.map(node => [node.id, node]));

test('unified atlas contains every expected family', () => {
  assert.equal(data.meta.totalFamilies, 1236);
  assert.deepEqual(data.meta.sourceCounts, {
    chordata: 656,
    amphibia: 77,
    mammalia: 167,
    sauropsida: 336
  });
  assert.equal(data.nodes.filter(node => node.kind === 'family').length, 1236);
  assert.equal(new Set(data.nodes.map(node => node.id)).size, data.nodes.length);
});

test('the combined topology has one root and joins all tetrapod lineages', () => {
  const roots = data.nodes.filter(node => !node.parentId);
  assert.deepEqual(roots.map(node => node.id), ['Chordata']);
  assert.equal(byId.get('Amphibia').parentId, 'Tetrapoda');
  assert.equal(byId.get('Amniota').parentId, 'Tetrapoda');
  assert.equal(byId.get('Mammalia').parentId, 'Amniota');
  assert.equal(byId.get('Sauropsida').parentId, 'Amniota');
  assert.equal(byId.get('Chordata').familyCount, 1236);
  data.nodes.forEach(node => {
    if (node.parentId) assert.ok(byId.has(node.parentId), `${node.id} has a missing parent`);
    assert.equal(node.lineageIds[0], 'Chordata');
    assert.equal(node.lineageIds.at(-1), node.id);
  });
});

test('every family is family-ranked and has a copied WebP image', () => {
  const families = data.nodes.filter(node => node.kind === 'family');
  families.forEach(family => {
    assert.equal(family.rank, 'family', `${family.id} is not family-ranked`);
    assert.match(family.imagePath, /^\/assets\/images\/(chordata|amphibia|mammalia|sauropsida)\/.+\.webp$/);
    const imagePath = path.join(projectRoot, 'public', family.imagePath);
    assert.ok(fs.existsSync(imagePath), `missing image for ${family.id}`);
  });
});

test('major-group counts partition the full atlas', () => {
  const total = data.groups.reduce((sum, group) => sum + group.familyCount, 0);
  assert.equal(total, data.meta.totalFamilies);
  assert.ok(data.groups.find(group => group.id === 'actinopterygii').familyCount >= 545);
  assert.ok(data.groups.find(group => group.id === 'aves').familyCount >= 240);
});

test('major groups follow the requested tetrapod sequence', () => {
  assert.deepEqual(data.groups.slice(-4).map(group => group.id), [
    'amphibia', 'sauropsida', 'aves', 'mammalia'
  ]);
});

test('every family has a dedicated bilingual description', () => {
  const families = data.nodes.filter(node => node.kind === 'family');
  families.forEach(family => {
    assert.ok(family.descriptionZh.trim(), `${family.id} is missing its Chinese description`);
    assert.ok(family.descriptionEn.trim(), `${family.id} is missing its English description`);
    assert.notEqual(family.descriptionZh.trim(), family.descriptionEn.trim(), `${family.id} repeats one language`);
  });
  assert.equal(new Set(families.map(family => family.descriptionZh.trim())).size, families.length);
  assert.equal(new Set(families.map(family => family.descriptionEn.trim())).size, families.length);
});

test('Chordata families and clades contain no generated placeholder descriptions', () => {
  const chordataNodes = data.nodes.filter(node => node.source === 'chordata');
  const placeholders = /在本数据中作为|科级末端类群|科级展开节点|is shown here as|represented visually by|family-level expansion/i;
  assert.equal(chordataNodes.filter(node => placeholders.test(`${node.descriptionZh}\n${node.descriptionEn}`)).length, 0);
  assert.equal(chordataNodes.filter(node => !node.descriptionZh.trim() || !node.descriptionEn.trim()).length, 0);
  assert.equal(chordataNodes.filter(node => node.descriptionZh.trim() === node.descriptionEn.trim()).length, 0);
});
