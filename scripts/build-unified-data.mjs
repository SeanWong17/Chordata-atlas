#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = path.join(projectRoot, 'data', 'sources');
const outputPath = path.join(projectRoot, 'public', 'data', 'chordata-atlas.json');
const checkOnly = process.argv.includes('--check');

const sourceConfigs = [
  {
    id: 'chordata',
    files: ['actinopterygii_family_expansion.js', 'data.js'],
    expression: 'chordataData',
    rootParents: {}
  },
  {
    id: 'amphibia',
    files: ['data.js'],
    expression: 'amphibiaData',
    rootParents: { Amphibia: 'Tetrapoda' }
  },
  {
    id: 'mammalia',
    files: ['data.js'],
    expression: 'mammalsData',
    rootParents: { Mammalia: 'Amniota' }
  },
  {
    id: 'sauropsida',
    files: ['bird_families.js', 'data.js'],
    expression: 'sauropsidaData',
    rootParents: { Sauropsida: 'Amniota' }
  }
];

const groupDefinitions = [
  { id: 'protochordata', nameZh: '头索与尾索动物', nameEn: 'Lancelets & tunicates', color: '#4f8a83' },
  { id: 'cyclostomata', nameZh: '圆口类', nameEn: 'Jawless fishes', color: '#7a6a9b' },
  { id: 'chondrichthyes', nameZh: '软骨鱼类', nameEn: 'Cartilaginous fishes', color: '#397ca4' },
  { id: 'actinopterygii', nameZh: '辐鳍鱼类', nameEn: 'Ray-finned fishes', color: '#2f7184' },
  { id: 'sarcopterygii', nameZh: '非四足肉鳍鱼类', nameEn: 'Non-tetrapod lobe-fins', color: '#8d7651' },
  { id: 'amphibia', nameZh: '两栖类', nameEn: 'Amphibians', color: '#4f8a5b' },
  { id: 'sauropsida', nameZh: '非鸟蜥形类', nameEn: 'Non-avian sauropsids', color: '#9a7440' },
  { id: 'aves', nameZh: '鸟类', nameEn: 'Birds', color: '#b04f63' },
  { id: 'mammalia', nameZh: '哺乳类', nameEn: 'Mammals', color: '#9a5b58' }
];

function readJsValue(directory, files, expression) {
  const context = {};
  vm.createContext(context);
  const source = files
    .map(file => fs.readFileSync(path.join(directory, file), 'utf8'))
    .join('\n');
  vm.runInContext(`${source}\n;this.__result=${expression};`, context, {
    filename: `${directory}/${files.join('+')}`
  });
  return context.__result;
}

function finite(value, fallback = null) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function normalizeAge(record, source) {
  const crown = record.crown_age || {};
  const estimate = finite(crown.estimate_mya, finite(record.divergence_time_mya));
  const visual = finite(record.visual_time_mya, estimate ?? 0);
  let status = crown.status || 'approximate';
  if (record.divergence_age_basis === 'stem_proxy') status = 'proxy';
  if (source === 'mammalia' || source === 'sauropsida') status = 'approximate';
  return {
    estimateMya: estimate,
    visualMya: Math.max(0, visual ?? 0),
    lowerMya: finite(crown.lower_mya),
    upperMya: finite(crown.upper_mya),
    status,
    basis: crown.basis || record.divergence_age_basis || 'visualization_estimate',
    sourceKey: crown.source_key || record.divergence_age_source_key || '',
    noteZh: record.time_note || crown.note || '',
    noteEn: record.time_note_en || crown.note || ''
  };
}

function loadSource(config) {
  const directory = path.join(sourceRoot, config.id);
  const data = readJsValue(directory, config.files, config.expression);
  const manifest = readJsValue(directory, ['images_manifest.js'], 'IMAGE_MANIFEST');
  return { ...config, directory, data, manifest };
}

const sources = sourceConfigs.map(loadSource);
const nodes = new Map();
const rawById = new Map();

function addNode(node, raw) {
  if (!node.id) throw new Error('Encountered a node without an id.');
  if (nodes.has(node.id)) throw new Error(`Duplicate unified node id: ${node.id}`);
  nodes.set(node.id, node);
  rawById.set(node.id, raw);
}

for (const source of sources) {
  for (const [key, record] of Object.entries(source.data.clades || {})) {
    const id = record.id || key;
    const parentId = record.parent || source.rootParents[id] || null;
    addNode({
      id,
      kind: 'clade',
      source: source.id,
      parentId,
      rank: record.rank || 'clade',
      nameZh: record.cn_name || id,
      nameEn: record.en_name || id,
      scientificName: id,
      descriptionZh: record.description || '',
      descriptionEn: record.en_description || record.description || '',
      representativeSpecies: '',
      representativeCommonName: '',
      imagePath: '',
      age: normalizeAge(record, source.id),
      lineageIds: [],
      familyCount: 0,
      majorGroup: 'protochordata',
      taxonomy: record.taxonomy || null
    }, record);
  }
}

addNode({
  id: 'Amniota',
  kind: 'clade',
  source: 'atlas',
  parentId: 'Tetrapoda',
  rank: 'clade',
  nameZh: '羊膜动物',
  nameEn: 'Amniotes',
  scientificName: 'Amniota',
  descriptionZh: '以羊膜及其相关胚胎结构为关键创新的四足动物支系，包含哺乳类与蜥形类。',
  descriptionEn: 'The tetrapod lineage united by the amniotic egg and related embryonic membranes, including mammals and sauropsids.',
  representativeSpecies: '',
  representativeCommonName: '',
  imagePath: '',
  age: {
    estimateMya: 318,
    visualMya: 318,
    lowerMya: null,
    upperMya: null,
    status: 'approximate',
    basis: 'backbone_estimate',
    sourceKey: 'timetree_backbone',
    noteZh: '用于统一总图主干的近似冠群时间。',
    noteEn: 'Approximate crown age used for the unified atlas backbone.'
  },
  lineageIds: [],
  familyCount: 0,
  majorGroup: 'sauropsida',
  taxonomy: null
}, null);

for (const source of sources) {
  for (const record of source.data.families || []) {
    const id = record.family_en;
    const manifestPath = source.manifest[id];
    if (!manifestPath) throw new Error(`Missing image manifest entry for ${source.id}:${id}`);
    const basename = path.basename(manifestPath);
    const imageFile = path.join(projectRoot, 'public', 'assets', 'images', source.id, basename);
    if (!fs.existsSync(imageFile)) throw new Error(`Missing copied image for ${source.id}:${id}`);
    addNode({
      id,
      kind: 'family',
      source: source.id,
      parentId: record.parent_clade,
      rank: record.terminal_rank || 'family',
      nameZh: record.family_cn || id,
      nameEn: record.family_common_en || record.en_name || id,
      scientificName: id,
      descriptionZh: record.description || '',
      descriptionEn: record.en_description || record.description || '',
      representativeSpecies: record.representative_species || '',
      representativeCommonName: record.representative_species_cn
        || record.representative_species_en
        || record.representative_common_name
        || '',
      imagePath: `/assets/images/${source.id}/${basename}`,
      age: normalizeAge(record, source.id),
      lineageIds: [],
      familyCount: 1,
      majorGroup: 'protochordata',
      taxonomy: record.taxonomy_path || record.taxonomy || null
    }, record);
  }
}

for (const node of nodes.values()) {
  if (node.parentId && !nodes.has(node.parentId)) {
    throw new Error(`Missing parent ${node.parentId} for ${node.id}`);
  }
}

const children = new Map();
for (const node of nodes.values()) {
  if (!node.parentId) continue;
  const list = children.get(node.parentId) || [];
  list.push(node.id);
  children.set(node.parentId, list);
}

function lineageFor(id) {
  const lineage = [];
  const seen = new Set();
  let current = nodes.get(id);
  while (current) {
    if (seen.has(current.id)) throw new Error(`Cycle detected at ${current.id}`);
    seen.add(current.id);
    lineage.unshift(current.id);
    current = current.parentId ? nodes.get(current.parentId) : undefined;
  }
  return lineage;
}

function groupFor(lineage) {
  if (lineage.includes('Aves')) return 'aves';
  if (lineage.includes('Sauropsida')) return 'sauropsida';
  if (lineage.includes('Mammalia')) return 'mammalia';
  if (lineage.includes('Amphibia')) return 'amphibia';
  if (lineage.includes('Actinopterygii')) return 'actinopterygii';
  if (lineage.includes('Chondrichthyes')) return 'chondrichthyes';
  if (lineage.includes('Sarcopterygii')) return 'sarcopterygii';
  if (lineage.includes('Myxini') || lineage.includes('Petromyzontida')) return 'cyclostomata';
  return 'protochordata';
}

const familyCountMemo = new Map();
function countFamilies(id, active = new Set()) {
  if (familyCountMemo.has(id)) return familyCountMemo.get(id);
  if (active.has(id)) throw new Error(`Cycle detected while counting ${id}`);
  active.add(id);
  const node = nodes.get(id);
  const count = node.kind === 'family'
    ? 1
    : (children.get(id) || []).reduce((sum, childId) => sum + countFamilies(childId, active), 0);
  active.delete(id);
  familyCountMemo.set(id, count);
  return count;
}

for (const node of nodes.values()) {
  node.lineageIds = lineageFor(node.id);
  node.majorGroup = groupFor(node.lineageIds);
  node.familyCount = countFamilies(node.id);
}

const groupCounts = new Map(groupDefinitions.map(group => [group.id, 0]));
for (const node of nodes.values()) {
  if (node.kind === 'family') groupCounts.set(node.majorGroup, groupCounts.get(node.majorGroup) + 1);
}

const sourceCounts = Object.fromEntries(
  sourceConfigs.map(source => [
    source.id,
    [...nodes.values()].filter(node => node.kind === 'family' && node.source === source.id).length
  ])
);

const output = {
  meta: {
    project: 'DeepTime Chordata',
    version: '0.1.0',
    totalFamilies: [...nodes.values()].filter(node => node.kind === 'family').length,
    totalClades: [...nodes.values()].filter(node => node.kind === 'clade').length,
    oldestVisualAgeMya: Math.max(...[...nodes.values()].map(node => node.age.visualMya)),
    sourceCounts
  },
  groups: groupDefinitions.map(group => ({ ...group, familyCount: groupCounts.get(group.id) || 0 })),
  overviewIds: [
    'Chordata', 'Cephalochordata', 'Tunicata', 'Vertebrata', 'Myxini', 'Petromyzontida',
    'Chondrichthyes', 'Actinopterygii', 'Sarcopterygii', 'Tetrapoda', 'Amphibia',
    'Amniota', 'Mammalia', 'Sauropsida', 'Aves'
  ].filter(id => nodes.has(id)),
  nodes: [...nodes.values()]
};

if (output.meta.totalFamilies !== 1236) {
  throw new Error(`Expected 1236 families, found ${output.meta.totalFamilies}`);
}
if (nodes.get('Chordata').familyCount !== output.meta.totalFamilies) {
  throw new Error('Chordata root does not contain every family.');
}

const serialized = `${JSON.stringify(output)}\n`;
if (checkOnly) {
  if (!fs.existsSync(outputPath)) throw new Error('Generated data is missing; run npm run data:build.');
  const current = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
  if (current.meta.totalFamilies !== output.meta.totalFamilies
    || current.meta.totalClades !== output.meta.totalClades
    || current.nodes.length !== output.nodes.length) {
    throw new Error('Generated data is stale; run npm run data:build.');
  }
} else {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, serialized);
}

console.log(
  `${checkOnly ? 'Checked' : 'Generated'} ${output.meta.totalFamilies} families, `
  + `${output.meta.totalClades} clades, ${output.nodes.length} total nodes.`
);
