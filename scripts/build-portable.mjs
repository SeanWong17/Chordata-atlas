#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distAssets = path.join(projectRoot, 'dist', 'assets');
const dataPath = path.join(projectRoot, 'public', 'data', 'chordata-atlas.json');
const outputPath = path.join(projectRoot, 'Chordata-atlas.html');
const checkOnly = process.argv.includes('--check');

function oneAsset(extension) {
  const matches = fs.readdirSync(distAssets)
    .filter(file => file.startsWith('index-') && file.endsWith(extension));
  if (matches.length !== 1) {
    throw new Error(`Expected one ${extension} application asset, found ${matches.length}`);
  }
  return fs.readFileSync(path.join(distAssets, matches[0]), 'utf8');
}

const css = oneAsset('.css')
  .replaceAll('url(../assets/', 'url(./public/assets/')
  .replaceAll('url(./assets/', 'url(./public/assets/')
  .replaceAll('url(/assets/', 'url(./public/assets/')
  .replace(/<\/style/gi, '<\\/style');
const javascript = oneAsset('.js').replace(/<\/script/gi, '<\\/script');
const atlasData = fs.readFileSync(dataPath, 'utf8').trim().replaceAll('<', '\\u003c');

const html = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#101316" />
    <meta name="description" content="DeepTime Chordata - 脊索动物门现生科级演化图谱" />
    <title>DeepTime Chordata | 脊索生命全景</title>
    <style>${css}</style>
  </head>
  <body>
    <div id="app"></div>
    <script id="chordata-atlas-data" type="application/json">${atlasData}</script>
    <script type="module">${javascript}</script>
  </body>
</html>
`;

if (checkOnly) {
  if (!fs.existsSync(outputPath) || fs.readFileSync(outputPath, 'utf8') !== html) {
    throw new Error('Chordata-atlas.html is stale; run npm run portable.');
  }
  console.log('Checked portable Chordata-atlas.html.');
} else {
  fs.writeFileSync(outputPath, html);
  console.log(`Generated ${path.basename(outputPath)} (${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MiB).`);
}
