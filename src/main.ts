import './noto-serif-sc.css';
import './styles.css';
import {
  ArrowLeft,
  BookOpen,
  createIcons,
  GitBranch,
  Info,
  Languages,
  Search,
  X
} from 'lucide';
import { AtlasGrid } from './atlas';
import { AtlasStore, loadAtlasData } from './data';
import { ageStatus, formatAge, nodeName, rankName, t, type CopyKey } from './i18n';
import { IntroScene } from './intro';
import { TreeExplorer } from './tree';
import type { AtlasNode, Language, ViewMode } from './types';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Missing application root.');

app.innerHTML = `
  <div class="loading-screen" data-loading aria-live="polite">
    <div class="loading-mark"><span></span><span></span><span></span></div>
    <p>正在整理生命长卷</p>
  </div>

  <section class="intro" data-intro aria-label="DeepTime Chordata"></section>

  <div class="workspace" data-workspace aria-hidden="true">
    <header class="topbar">
      <button class="brand" type="button" data-home aria-label="DeepTime Chordata">
        <strong>CHORDATA</strong>
        <span data-copy="subtitle">脊索生命全景</span>
      </button>

      <div class="view-switch" role="group" aria-label="View">
        <button type="button" class="view-switch-button is-active" data-view="tree" aria-pressed="true">
          <i data-lucide="git-branch"></i><span data-copy="tree">演化图</span>
        </button>
        <button type="button" class="view-switch-button" data-view="atlas" aria-pressed="false">
          <i data-lucide="book-open"></i><span data-copy="atlas">科级图鉴</span>
        </button>
      </div>

      <div class="top-actions">
        <button class="icon-button search-button" type="button" data-search-toggle title="搜索" aria-label="搜索" aria-expanded="false">
          <i data-lucide="search"></i>
        </button>
        <button class="language-button" type="button" data-language title="切换语言" aria-label="切换语言">EN</button>
        <button class="icon-button" type="button" data-info title="项目说明" aria-label="项目说明">
          <i data-lucide="info"></i>
        </button>
      </div>
    </header>

    <section class="search-panel" data-search-panel hidden>
      <div class="search-field">
        <i data-lucide="search"></i>
        <input type="search" data-search-input autocomplete="off" spellcheck="false" placeholder="搜索中文名、科名或代表物种" />
        <button class="icon-button" type="button" data-search-close aria-label="关闭"><i data-lucide="x"></i></button>
      </div>
      <p class="search-hint" data-search-hint></p>
      <div class="search-results" data-search-results></div>
    </section>

    <main class="main-content">
      <section class="tree-view is-active" data-panel="tree">
        <header class="tree-context-bar">
          <button class="icon-button tree-back" type="button" data-tree-back aria-label="返回上一级">
            <i data-lucide="arrow-left"></i>
          </button>
          <div class="tree-context-copy">
            <nav class="breadcrumbs" data-breadcrumbs aria-label="Taxonomic path"></nav>
            <div class="tree-title-row">
              <h1 data-tree-title>脊索动物门</h1>
              <p data-tree-context></p>
            </div>
            <p class="tree-description" data-tree-description></p>
          </div>
        </header>
        <div class="tree-scroller" data-tree-scroller>
          <svg class="tree-svg" data-tree-svg role="tree"></svg>
        </div>
      </section>

      <section class="atlas-view" data-panel="atlas" hidden>
        <div class="atlas-content" data-atlas></div>
      </section>
    </main>
  </div>

  <button class="drawer-backdrop" type="button" data-drawer-backdrop aria-label="关闭" hidden></button>
  <aside class="detail-drawer" data-detail aria-hidden="true" aria-labelledby="detail-title">
    <button class="icon-button detail-close" type="button" data-detail-close aria-label="关闭"><i data-lucide="x"></i></button>
    <div data-detail-content></div>
  </aside>

  <dialog class="info-dialog" data-info-dialog>
    <button class="icon-button dialog-close" type="button" data-info-close aria-label="关闭"><i data-lucide="x"></i></button>
    <p class="dialog-kicker">DEEPTIME CHORDATA</p>
    <h2 data-copy="infoTitle">关于这张图谱</h2>
    <p data-copy="infoBody"></p>
    <dl class="source-stats" data-source-stats></dl>
    <p class="image-note" data-copy="imageNote"></p>
  </dialog>
`;

const icons = { ArrowLeft, BookOpen, GitBranch, Info, Languages, Search, X };
function renderIcons(): void {
  createIcons({ icons, attrs: { 'stroke-width': 1.7 } });
}
renderIcons();

let language: Language = 'zh';
let viewMode: ViewMode = 'tree';
let store: AtlasStore;
let tree: TreeExplorer;
let atlas: AtlasGrid;
let intro: IntroScene | null = null;
let selectedNode: AtlasNode | null = null;

const workspace = required<HTMLElement>('[data-workspace]');
const introRoot = required<HTMLElement>('[data-intro]');
const loading = required<HTMLElement>('[data-loading]');
const searchPanel = required<HTMLElement>('[data-search-panel]');
const searchInput = required<HTMLInputElement>('[data-search-input]');
const searchResults = required<HTMLElement>('[data-search-results]');
const searchHint = required<HTMLElement>('[data-search-hint]');
const detailDrawer = required<HTMLElement>('[data-detail]');
const detailContent = required<HTMLElement>('[data-detail-content]');
const drawerBackdrop = required<HTMLButtonElement>('[data-drawer-backdrop]');
const infoDialog = required<HTMLDialogElement>('[data-info-dialog]');

function required<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}

async function initialize(): Promise<void> {
  try {
    const data = await loadAtlasData();
    store = new AtlasStore(data);
    tree = new TreeExplorer({
      store,
      svg: required<SVGSVGElement>('[data-tree-svg]'),
      scroller: required<HTMLElement>('[data-tree-scroller]'),
      title: required<HTMLElement>('[data-tree-title]'),
      context: required<HTMLElement>('[data-tree-context]'),
      description: required<HTMLElement>('[data-tree-description]'),
      breadcrumbs: required<HTMLElement>('[data-breadcrumbs]'),
      backButton: required<HTMLButtonElement>('[data-tree-back]'),
      onFamilySelect: openDetail,
      onFocusChange: node => updateUrl(node.id)
    });
    atlas = new AtlasGrid({
      store,
      container: required<HTMLElement>('[data-atlas]'),
      onFamilySelect: openDetail
    });
    updateCopy();
    tree.render();
    atlas.render();
    renderSourceStats();
    bindEvents();

    const directId = new URLSearchParams(window.location.search).get('taxon');
    const skipIntro = new URLSearchParams(window.location.search).get('skipIntro') === '1'
      || hasSeenIntro()
      || Boolean(directId);
    if (skipIntro) {
      enterWorkspace(directId || undefined, false);
    } else {
      intro = new IntroScene({ store, language, onEnter: enterWorkspace });
      intro.mount(introRoot);
      await settleInitialIntroImages();
    }
    loading.classList.add('loading-screen--done');
    window.setTimeout(() => loading.remove(), 500);
  } catch (error) {
    console.error(error);
    loading.innerHTML = `<p>数据加载失败</p><button type="button">重新加载</button>`;
    loading.querySelector('button')?.addEventListener('click', () => window.location.reload());
  }
}

async function settleInitialIntroImages(): Promise<void> {
  const firstImages = [...introRoot.querySelectorAll<HTMLImageElement>('.intro-lane')]
    .flatMap(lane => {
      const images = [...lane.querySelectorAll<HTMLImageElement>('img')];
      return images.slice(0, Math.ceil(images.length / 2));
    });
  const decoded = Promise.allSettled(firstImages.map(image => image.decode()));
  await Promise.race([decoded, new Promise(resolve => window.setTimeout(resolve, 2800))]);
}

function bindEvents(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(button => {
    button.addEventListener('click', () => setView(button.dataset.view as ViewMode));
  });
  required<HTMLButtonElement>('[data-home]').addEventListener('click', () => {
    setView('tree');
    tree.focus('Chordata');
    closeDetail();
  });
  required<HTMLButtonElement>('[data-search-toggle]').addEventListener('click', openSearch);
  required<HTMLButtonElement>('[data-search-close]').addEventListener('click', closeSearch);
  searchInput.addEventListener('input', renderSearchResults);
  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeSearch();
  });
  required<HTMLButtonElement>('[data-language]').addEventListener('click', () => {
    language = language === 'zh' ? 'en' : 'zh';
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    updateCopy();
    tree.setLanguage(language);
    atlas.setLanguage(language);
    if (selectedNode) renderDetail(selectedNode);
    renderSearchResults();
    renderSourceStats();
  });
  required<HTMLButtonElement>('[data-info]').addEventListener('click', () => infoDialog.showModal());
  required<HTMLButtonElement>('[data-info-close]').addEventListener('click', () => infoDialog.close());
  infoDialog.addEventListener('click', event => {
    if (event.target === infoDialog) infoDialog.close();
  });
  required<HTMLButtonElement>('[data-detail-close]').addEventListener('click', closeDetail);
  drawerBackdrop.addEventListener('click', closeDetail);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeDetail();
      closeSearch();
    }
  });
}

function enterWorkspace(taxonId?: string, animate = true): void {
  markIntroSeen();
  workspace.classList.add('workspace--active');
  workspace.setAttribute('aria-hidden', 'false');
  if (!animate) introRoot.classList.add('intro--hidden');
  window.setTimeout(() => {
    intro?.destroy();
    intro = null;
    introRoot.classList.add('intro--hidden');
  }, animate ? 840 : 0);
  if (taxonId) {
    const node = store.get(taxonId);
    if (node?.kind === 'family') tree.focusFamily(node);
    else if (node) tree.focus(node.id, false);
  }
}

function setView(mode: ViewMode): void {
  viewMode = mode;
  document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(button => {
    const active = button.dataset.view === mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll<HTMLElement>('[data-panel]').forEach(panel => {
    const active = panel.dataset.panel === mode;
    panel.classList.toggle('is-active', active);
    panel.hidden = !active;
  });
  if (mode === 'tree') tree.render();
}

function openSearch(): void {
  searchPanel.hidden = false;
  required<HTMLButtonElement>('[data-search-toggle]').setAttribute('aria-expanded', 'true');
  window.requestAnimationFrame(() => {
    searchPanel.classList.add('search-panel--open');
    searchInput.focus();
  });
}

function closeSearch(): void {
  searchPanel.classList.remove('search-panel--open');
  required<HTMLButtonElement>('[data-search-toggle]').setAttribute('aria-expanded', 'false');
  window.setTimeout(() => { searchPanel.hidden = true; }, 160);
}

function renderSearchResults(): void {
  if (!store) return;
  const query = searchInput.value;
  const results = store.search(query, language);
  searchResults.replaceChildren();
  searchInput.placeholder = t(language, 'searchPlaceholder');
  if (!query.trim()) {
    searchHint.textContent = `${store.data.meta.totalFamilies.toLocaleString()} ${t(language, 'families')}`;
    return;
  }
  searchHint.textContent = results.length
    ? `${results.length} ${t(language, 'resultCount')}`
    : t(language, 'noResults');
  results.forEach(node => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'search-result';
    const preview = node.kind === 'family' ? node : store.firstFamily(node.id);
    button.innerHTML = `
      ${preview?.imagePath ? `<img src="${preview.imagePath}" alt="" />` : '<span class="search-result-placeholder"></span>'}
      <span>
        <strong>${nodeName(node, language)}</strong>
        <em>${node.scientificName}</em>
      </span>
      <small>${node.kind === 'family' ? rankName(node.rank, language) : `${node.familyCount} ${t(language, 'families')}`}</small>
    `;
    button.addEventListener('click', () => {
      closeSearch();
      if (node.kind === 'family') {
        setView('tree');
        tree.focusFamily(node);
      } else {
        setView('tree');
        tree.focus(node.id);
      }
    });
    searchResults.append(button);
  });
}

function openDetail(node: AtlasNode): void {
  selectedNode = node;
  renderDetail(node);
  detailDrawer.classList.add('detail-drawer--open');
  detailDrawer.setAttribute('aria-hidden', 'false');
  drawerBackdrop.hidden = false;
  window.requestAnimationFrame(() => drawerBackdrop.classList.add('drawer-backdrop--visible'));
  updateUrl(node.id);
}

function closeDetail(): void {
  selectedNode = null;
  detailDrawer.classList.remove('detail-drawer--open');
  detailDrawer.setAttribute('aria-hidden', 'true');
  drawerBackdrop.classList.remove('drawer-backdrop--visible');
  window.setTimeout(() => { drawerBackdrop.hidden = true; }, 180);
}

function renderDetail(node: AtlasNode): void {
  const group = store.data.groups.find(item => item.id === node.majorGroup);
  const lineage = store.lineage(node.id);
  const description = language === 'zh' ? node.descriptionZh : node.descriptionEn;
  const sourceName = {
    chordata: 'Chordata', amphibia: 'DeepTime Amphibia', mammalia: 'DeepTime Mammalia',
    sauropsida: 'DeepTime Sauropsida', atlas: 'DeepTime Chordata'
  }[node.source];
  detailContent.innerHTML = `
    <figure class="detail-image" style="--group-color:${group?.color || '#667b76'}">
      <img src="${node.imagePath}" alt="${nodeName(node, language)}" />
    </figure>
    <div class="detail-body">
      <p class="detail-group">${language === 'zh' ? group?.nameZh : group?.nameEn}</p>
      <h2 id="detail-title">${nodeName(node, language)}</h2>
      <p class="detail-scientific">${node.scientificName}</p>
      <dl class="detail-facts">
        ${node.representativeSpecies ? `<div><dt>${t(language, 'representedBy')}</dt><dd><i>${node.representativeSpecies}</i>${node.representativeCommonName ? `<span>${node.representativeCommonName}</span>` : ''}</dd></div>` : ''}
        <div><dt>${t(language, 'crownAge')}</dt><dd>${formatAge(node.age, language)}<span>${ageStatus(node.age, language)}</span></dd></div>
        <div><dt>${t(language, 'source')}</dt><dd>${sourceName}${node.age.sourceKey ? `<span>${node.age.sourceKey.replaceAll('_', ' ')}</span>` : ''}</dd></div>
      </dl>
      <div class="detail-lineage">
        <h3>${t(language, 'lineage')}</h3>
        <nav data-detail-lineage></nav>
      </div>
      ${description ? `<p class="detail-description">${description}</p>` : ''}
      <p class="detail-note">${t(language, 'imageNote')}</p>
    </div>
  `;
  const lineageContainer = detailContent.querySelector<HTMLElement>('[data-detail-lineage]');
  lineage.forEach((lineageNode, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = nodeName(lineageNode, language);
    button.disabled = lineageNode.kind === 'family';
    if (lineageNode.kind === 'clade') {
      button.addEventListener('click', () => {
        closeDetail();
        setView('tree');
        tree.focus(lineageNode.id);
      });
    }
    lineageContainer?.append(button);
    if (index < lineage.length - 1) lineageContainer?.append(document.createTextNode('/'));
  });
}

function updateCopy(): void {
  document.querySelectorAll<HTMLElement>('[data-copy]').forEach(element => {
    const key = element.dataset.copy as CopyKey;
    element.textContent = t(language, key);
  });
  const languageButton = required<HTMLButtonElement>('[data-language]');
  languageButton.textContent = language === 'zh' ? 'EN' : '中';
  languageButton.title = language === 'zh' ? 'Switch to English' : '切换到中文';
  required<HTMLButtonElement>('[data-search-toggle]').title = t(language, 'search');
  required<HTMLButtonElement>('[data-search-toggle]').setAttribute('aria-label', t(language, 'search'));
  required<HTMLButtonElement>('[data-info]').title = t(language, 'info');
  required<HTMLButtonElement>('[data-info]').setAttribute('aria-label', t(language, 'info'));
  searchInput.placeholder = t(language, 'searchPlaceholder');
}

function renderSourceStats(): void {
  if (!store) return;
  const labels: Record<string, { zh: string; en: string }> = {
    chordata: { zh: '鱼类及其他基础脊索动物', en: 'Fishes and other non-tetrapod chordates' },
    amphibia: { zh: '两栖类', en: 'Amphibians' },
    mammalia: { zh: '哺乳类', en: 'Mammals' },
    sauropsida: { zh: '蜥形类及鸟类', en: 'Sauropsids and birds' }
  };
  const container = required<HTMLElement>('[data-source-stats]');
  container.innerHTML = Object.entries(store.data.meta.sourceCounts).map(([source, count]) => `
    <div><dt>${labels[source]?.[language] || source}</dt><dd>${count}</dd></div>
  `).join('');
}

function updateUrl(id: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set('taxon', id);
  url.searchParams.delete('skipIntro');
  try {
    history.replaceState(null, '', url);
  } catch {
    // Some browsers restrict history updates for local file URLs.
  }
}

function hasSeenIntro(): boolean {
  try {
    return sessionStorage.getItem('chordata-intro-seen') === '1';
  } catch {
    return false;
  }
}

function markIntroSeen(): void {
  try {
    sessionStorage.setItem('chordata-intro-seen', '1');
  } catch {
    // The atlas remains usable when storage is unavailable under file://.
  }
}

void initialize();
