import { AtlasStore } from './data';
import { nodeName, t } from './i18n';
import type { AtlasNode, Language, MajorGroupId } from './types';

interface AtlasGridOptions {
  store: AtlasStore;
  container: HTMLElement;
  onFamilySelect: (family: AtlasNode) => void;
}

export class AtlasGrid {
  private readonly options: AtlasGridOptions;
  private language: Language = 'zh';
  private group: MajorGroupId | 'all' = 'all';
  private visibleCount = 60;
  private renderedColumns = 1;
  private readonly resizeObserver: ResizeObserver;

  constructor(options: AtlasGridOptions) {
    this.options = options;
    this.resizeObserver = new ResizeObserver(() => {
      const grid = this.options.container.querySelector<HTMLElement>('.family-grid');
      if (!grid || this.options.container.clientWidth === 0) return;
      const columns = this.columnCount(grid);
      if (columns === this.renderedColumns) return;
      this.renderedColumns = columns;
      this.render();
    });
    this.resizeObserver.observe(options.container);
  }

  setLanguage(language: Language): void {
    this.language = language;
    this.render();
  }

  setGroup(group: MajorGroupId | 'all'): void {
    this.group = group;
    this.visibleCount = 60;
    this.render();
  }

  showFamily(family: AtlasNode): void {
    this.setGroup(family.majorGroup);
  }

  render(): void {
    const { store, container } = this.options;
    const families = store.byGroup(this.group);
    container.innerHTML = `
      <div class="atlas-heading">
        <div>
          <p>${t(this.language, 'atlas')}</p>
          <h2>${this.group === 'all'
            ? t(this.language, 'allGroups')
            : this.groupName(this.group)}</h2>
        </div>
        <p class="atlas-count"></p>
      </div>
      <div class="group-filters" role="toolbar" aria-label="${t(this.language, 'allGroups')}"></div>
      <div class="family-grid"></div>
    `;
    const filters = container.querySelector<HTMLElement>('.group-filters');
    const allButton = this.filterButton('all', t(this.language, 'allGroups'), store.data.meta.totalFamilies);
    filters?.append(allButton);
    store.data.groups.forEach(group => filters?.append(this.filterButton(group.id, this.language === 'zh' ? group.nameZh : group.nameEn, group.familyCount)));

    const grid = container.querySelector<HTMLElement>('.family-grid');
    if (!grid) return;
    const columnCount = container.clientWidth > 0 ? this.columnCount(grid) : this.renderedColumns;
    this.renderedColumns = columnCount;
    const alignedCount = Math.ceil(this.visibleCount / columnCount) * columnCount;
    const visible = families.slice(0, alignedCount);
    const count = container.querySelector<HTMLElement>('.atlas-count');
    if (count) {
      count.textContent = `${t(this.language, 'showing')} ${visible.length.toLocaleString()} ${t(this.language, 'of')} ${families.length.toLocaleString()}`;
    }
    visible.forEach((family, index) => grid?.append(this.card(family, index)));
    if (visible.length < families.length) {
      const loadMore = document.createElement('button');
      loadMore.type = 'button';
      loadMore.className = 'load-more';
      loadMore.textContent = `${t(this.language, 'more')} · ${families.length - visible.length}`;
      loadMore.addEventListener('click', () => {
        this.appendMore(families, grid, loadMore);
      });
      container.append(loadMore);
    }
  }

  private appendMore(families: AtlasNode[], grid: HTMLElement, loadMore: HTMLButtonElement): void {
    const { container } = this.options;
    const scroller = container.closest<HTMLElement>('.atlas-view');
    const scrollTop = scroller?.scrollTop;
    const currentCount = grid.childElementCount;
    const columnCount = this.columnCount(grid);

    this.visibleCount = currentCount + 60;
    this.renderedColumns = columnCount;
    const alignedCount = Math.ceil(this.visibleCount / columnCount) * columnCount;
    const nextFamilies = families.slice(currentCount, alignedCount);
    nextFamilies.forEach((family, index) => grid.append(this.card(family, currentCount + index)));

    const visibleCount = currentCount + nextFamilies.length;
    const count = container.querySelector<HTMLElement>('.atlas-count');
    if (count) {
      count.textContent = `${t(this.language, 'showing')} ${visibleCount.toLocaleString()} ${t(this.language, 'of')} ${families.length.toLocaleString()}`;
    }
    if (visibleCount >= families.length) {
      loadMore.remove();
    } else {
      loadMore.textContent = `${t(this.language, 'more')} · ${families.length - visibleCount}`;
    }

    if (scroller && scrollTop !== undefined) {
      scroller.scrollTop = scrollTop;
      window.requestAnimationFrame(() => {
        if (scroller.isConnected) scroller.scrollTop = scrollTop;
      });
    }
  }

  private columnCount(grid: HTMLElement): number {
    const tracks = getComputedStyle(grid).gridTemplateColumns
      .split(/\s+/)
      .filter(Boolean);
    return Math.max(1, tracks.length);
  }

  private filterButton(id: MajorGroupId | 'all', label: string, count: number): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `group-filter${this.group === id ? ' is-active' : ''}`;
    button.setAttribute('aria-pressed', String(this.group === id));
    button.innerHTML = `<span>${label}</span><small>${count}</small>`;
    if (id !== 'all') {
      const color = this.options.store.data.groups.find(group => group.id === id)?.color;
      if (color) button.style.setProperty('--group-color', color);
    }
    button.addEventListener('click', () => this.setGroup(id));
    return button;
  }

  private card(family: AtlasNode, index: number): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'family-card';
    const group = this.options.store.data.groups.find(item => item.id === family.majorGroup);
    button.style.setProperty('--group-color', group?.color || '#5f7772');
    button.innerHTML = `
      <span class="family-card-image"><img src="${family.imagePath}" alt="" loading="${index < 32 ? 'eager' : 'lazy'}" decoding="async" /></span>
      <span class="family-card-copy">
        <small>${this.language === 'zh' ? group?.nameZh : group?.nameEn}</small>
        <strong>${nodeName(family, this.language)}</strong>
        <em>${family.scientificName}</em>
      </span>
    `;
    button.addEventListener('click', () => this.options.onFamilySelect(family));
    return button;
  }

  private groupName(id: MajorGroupId): string {
    const group = this.options.store.data.groups.find(item => item.id === id);
    return this.language === 'zh' ? group?.nameZh || id : group?.nameEn || id;
  }
}
