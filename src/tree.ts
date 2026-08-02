import * as d3 from 'd3';
import { AtlasStore } from './data';
import { nodeName, rankName, t } from './i18n';
import type { AtlasNode, Language } from './types';

interface VisibleDatum {
  node: AtlasNode;
  children?: VisibleDatum[];
  collapsed: boolean;
}

interface TreeOptions {
  store: AtlasStore;
  svg: SVGSVGElement;
  scroller: HTMLElement;
  title: HTMLElement;
  context: HTMLElement;
  description: HTMLElement;
  breadcrumbs: HTMLElement;
  backButton: HTMLButtonElement;
  onFamilySelect: (node: AtlasNode) => void;
  onFocusChange?: (node: AtlasNode) => void;
}

const periods = [
  { older: 635, younger: 538.8, zh: '埃迪卡拉纪', en: 'Ediacaran', color: '#d8d0c0' },
  { older: 538.8, younger: 485.4, zh: '寒武纪', en: 'Cambrian', color: '#c6d8ca' },
  { older: 485.4, younger: 443.8, zh: '奥陶纪', en: 'Ordovician', color: '#bed4d8' },
  { older: 443.8, younger: 419.2, zh: '志留纪', en: 'Silurian', color: '#cbdcb8' },
  { older: 419.2, younger: 358.9, zh: '泥盆纪', en: 'Devonian', color: '#d8c4ad' },
  { older: 358.9, younger: 298.9, zh: '石炭纪', en: 'Carboniferous', color: '#bed1c3' },
  { older: 298.9, younger: 251.9, zh: '二叠纪', en: 'Permian', color: '#d9b7ae' },
  { older: 251.9, younger: 201.4, zh: '三叠纪', en: 'Triassic', color: '#d3bdcb' },
  { older: 201.4, younger: 145, zh: '侏罗纪', en: 'Jurassic', color: '#bad5dc' },
  { older: 145, younger: 66, zh: '白垩纪', en: 'Cretaceous', color: '#dce0a8' },
  { older: 66, younger: 23.03, zh: '古近纪', en: 'Paleogene', color: '#ead9a3' },
  { older: 23.03, younger: 2.58, zh: '新近纪', en: 'Neogene', color: '#d8dfb3' },
  { older: 2.58, younger: 0, zh: '第四纪', en: 'Quaternary', color: '#c7ddd6' }
];

export class TreeExplorer {
  private readonly options: TreeOptions;
  private language: Language = 'zh';
  private focusId = 'Chordata';
  private resizeObserver: ResizeObserver;

  constructor(options: TreeOptions) {
    this.options = options;
    this.resizeObserver = new ResizeObserver(() => this.render());
    this.resizeObserver.observe(options.scroller);
    options.backButton.addEventListener('click', () => this.back());
  }

  setLanguage(language: Language): void {
    this.language = language;
    this.render();
  }

  getFocusId(): string {
    return this.focusId;
  }

  focus(id: string, scrollTop = true): void {
    const node = this.options.store.get(id);
    if (!node) return;
    this.focusId = node.kind === 'family' ? node.parentId || 'Chordata' : node.id;
    this.render();
    if (scrollTop) this.options.scroller.scrollTo({ top: 0, behavior: 'smooth' });
    const focusNode = this.options.store.get(this.focusId);
    if (focusNode) this.options.onFocusChange?.(focusNode);
  }

  focusFamily(family: AtlasNode): void {
    this.focus(family.parentId || 'Chordata');
    this.options.onFamilySelect(family);
  }

  back(): void {
    const current = this.options.store.get(this.focusId);
    if (current?.parentId) this.focus(current.parentId);
  }

  destroy(): void {
    this.resizeObserver.disconnect();
  }

  render(): void {
    const { store, svg, title, context, description, breadcrumbs, backButton } = this.options;
    const focus = store.get(this.focusId);
    if (!focus) return;
    title.textContent = nodeName(focus, this.language);
    context.textContent = `${rankName(focus.rank, this.language)} · ${focus.familyCount.toLocaleString()} ${t(this.language, 'families')}`;
    const descriptionText = this.language === 'zh' ? focus.descriptionZh : focus.descriptionEn;
    description.textContent = descriptionText;
    description.hidden = !descriptionText;
    backButton.disabled = !focus.parentId;
    backButton.title = focus.parentId ? t(this.language, 'back') : t(this.language, 'home');
    this.renderBreadcrumbs(breadcrumbs, focus);

    const visible = this.buildVisibleTree(focus.id);
    const root = d3.hierarchy<VisibleDatum>(visible, datum => datum.children);
    const width = Math.max(920, this.options.scroller.clientWidth || 920);
    const leafCount = Math.max(1, root.leaves().length);
    const maximumHeight = focus.id === 'Chordata'
      ? Number.POSITIVE_INFINITY
      : window.innerWidth >= 1900 ? 2400 : 1900;
    const contentHeight = Math.max(leafCount * 34, root.descendants().length * 22);
    const height = Math.max(600, Math.min(maximumHeight, contentHeight + 116));
    const margin = { top: 82, right: 190, bottom: 26, left: 82 };
    const oldestVisibleAge = d3.max(root.descendants(), item => item.data.node.age.visualMya) ?? 100;
    const maxAge = Math.max(100, Math.ceil(oldestVisibleAge / 50) * 50);
    const timeScale = d3.scaleLinear().domain([maxAge, 0]).range([margin.left, width - margin.right]);
    d3.cluster<VisibleDatum>().size([height - margin.top - margin.bottom, 1])(root);

    const layoutAge = new Map<string, number>();
    root.eachBefore(item => {
      const parentAge = item.parent ? layoutAge.get(item.parent.data.node.id) ?? maxAge : maxAge;
      const rawAge = item.data.node.age.visualMya;
      const age = item.parent ? Math.min(rawAge, Math.max(0, parentAge - 0.25)) : Math.min(rawAge, maxAge);
      layoutAge.set(item.data.node.id, age);
    });

    const selection = d3.select(svg);
    selection.selectAll('*').remove();
    selection.attr('viewBox', `0 0 ${width} ${height}`).attr('height', height);
    this.drawPeriods(selection, timeScale, maxAge, height, margin);

    const axis = d3.axisTop(timeScale)
      .ticks(width < 1100 ? 7 : 11)
      .tickFormat(value => `${value} Ma`)
      .tickSizeOuter(0);
    selection.append('g')
      .attr('class', 'time-axis')
      .attr('transform', `translate(0,${margin.top - 20})`)
      .call(axis);

    const links = root.links();
    selection.append('g')
      .attr('class', 'tree-links')
      .selectAll('path')
      .data(links)
      .join('path')
      .attr('stroke', link => this.groupColor(link.target.data.node))
      .attr('d', link => {
        const sourceX = timeScale(layoutAge.get(link.source.data.node.id) || 0);
        const targetX = timeScale(layoutAge.get(link.target.data.node.id) || 0);
        const sourceY = (link.source.x || 0) + margin.top;
        const targetY = (link.target.x || 0) + margin.top;
        const middle = sourceX + (targetX - sourceX) * 0.54;
        return `M${sourceX},${sourceY}C${middle},${sourceY} ${middle},${targetY} ${targetX},${targetY}`;
      });

    const nodeGroups = selection.append('g')
      .attr('class', 'tree-nodes')
      .selectAll<SVGGElement, d3.HierarchyPointNode<VisibleDatum>>('g')
      .data(root.descendants())
      .join('g')
      .attr('class', item => `tree-node tree-node--${item.data.node.kind}${item.data.collapsed ? ' tree-node--collapsed' : ''}`)
      .attr('transform', item => {
        const x = timeScale(layoutAge.get(item.data.node.id) || 0);
        return `translate(${x},${(item.x || 0) + margin.top})`;
      })
      .attr('role', 'button')
      .attr('tabindex', 0)
      .attr('data-node-id', item => item.data.node.id)
      .attr('data-rank', item => item.data.node.rank)
      .attr('aria-label', item => `${nodeName(item.data.node, this.language)}, ${item.data.node.familyCount} ${t(this.language, 'families')}`)
      .on('click', (_, item) => this.activate(item.data.node))
      .on('keydown', (event, item) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.activate(item.data.node);
        }
      });

    nodeGroups.append('circle')
      .attr('r', item => item.data.node.kind === 'family' ? 4.2 : item.depth === 0 ? 6.5 : 5.2)
      .attr('fill', item => item.data.node.kind === 'family' ? this.groupColor(item.data.node) : '#fbfaf6')
      .attr('stroke', item => this.groupColor(item.data.node));

    nodeGroups.append('text')
      .attr('class', 'tree-node-name')
      .attr('x', 9)
      .attr('y', item => item.data.collapsed ? -2 : 4)
      .text(item => nodeName(item.data.node, this.language));

    nodeGroups.filter(item => item.data.collapsed)
      .append('text')
      .attr('class', 'tree-node-count')
      .attr('x', 9)
      .attr('y', 12)
      .text(item => `${item.data.node.familyCount} ${t(this.language, 'families')}`);
  }

  private buildVisibleTree(rootId: string): VisibleDatum {
    const store = this.options.store;
    const rootNode = store.get(rootId);
    if (!rootNode) throw new Error(`Unknown tree root: ${rootId}`);
    const included = new Set([rootId]);
    const expanded = new Set<string>();
    if (rootId === 'Chordata') {
      const overviewStops = new Set(['Palaeognathae', 'Galloanserae', 'Neoaves']);
      const queue = [rootId];
      while (queue.length) {
        const currentId = queue.shift();
        if (!currentId) continue;
        const current = store.get(currentId);
        if (
          !current
          || current.rank === 'order'
          || current.parentId === 'Percomorpha'
          || overviewStops.has(current.id)
        ) continue;
        const children = store.children(currentId);
        if (!children.length) continue;
        expanded.add(currentId);
        children.forEach(child => {
          included.add(child.id);
          if (child.kind === 'clade') queue.push(child.id);
        });
      }
    } else {
      const maxNodes = window.innerWidth < 720 ? 34 : window.innerWidth >= 1900 ? 96 : 68;
      const maxDepth = 3;
      const queue: Array<{ id: string; depth: number }> = [{ id: rootId, depth: 0 }];
      while (queue.length) {
        const current = queue.shift();
        if (!current || current.depth >= maxDepth) continue;
        const children = store.children(current.id);
        if (!children.length || included.size + children.length > maxNodes) continue;
        expanded.add(current.id);
        children.forEach(child => {
          included.add(child.id);
          if (child.kind === 'clade') queue.push({ id: child.id, depth: current.depth + 1 });
        });
      }
    }
    const groupOrder = new Map(store.data.groups.map((group, index) => [group.id, index]));
    const branchOrderCache = new Map<string, number>();
    const branchOrder = (id: string): number => {
      const cached = branchOrderCache.get(id);
      if (cached !== undefined) return cached;
      const node = store.get(id);
      const ownOrder = node ? groupOrder.get(node.majorGroup) ?? -1 : -1;
      const order = store.children(id).reduce(
        (maximum, child) => Math.max(maximum, branchOrder(child.id)),
        ownOrder
      );
      branchOrderCache.set(id, order);
      return order;
    };
    const compose = (id: string): VisibleDatum => {
      const node = store.get(id);
      if (!node) throw new Error(`Missing visible node: ${id}`);
      const allChildren = store.children(id);
      let visibleChildren = expanded.has(id)
        ? allChildren.filter(child => included.has(child.id)).map(child => compose(child.id))
        : undefined;
      if (rootId === 'Chordata' && visibleChildren) {
        visibleChildren = visibleChildren.sort((left, right) => (
          branchOrder(left.node.id) - branchOrder(right.node.id)
          || right.node.age.visualMya - left.node.age.visualMya
          || left.node.scientificName.localeCompare(right.node.scientificName)
        ));
      }
      return {
        node,
        children: visibleChildren?.length ? visibleChildren : undefined,
        collapsed: allChildren.length > 0 && !expanded.has(id)
      };
    };
    return compose(rootId);
  }

  private drawPeriods(
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    scale: d3.ScaleLinear<number, number>,
    maxAge: number,
    height: number,
    margin: { top: number; right: number; bottom: number; left: number }
  ): void {
    const visible = periods.filter(period => period.younger < maxAge && period.older > 0);
    const group = svg.append('g').attr('class', 'period-bands');
    visible.forEach(period => {
      const older = Math.min(period.older, maxAge);
      const x = scale(older);
      const right = scale(Math.max(0, period.younger));
      const width = Math.max(0, right - x);
      const band = group.append('rect')
        .attr('x', x)
        .attr('y', margin.top - 12)
        .attr('width', width)
        .attr('height', height - margin.top - margin.bottom + 12)
        .attr('fill', period.color)
        .attr('data-period', period.en);
      band.append('title').text(`${this.language === 'zh' ? period.zh : period.en} · ${period.older}-${period.younger} Ma`);
      const labelThreshold = this.language === 'zh' ? 38 : 52;
      if (width > labelThreshold) {
        group.append('text')
          .attr('class', 'period-label')
          .attr('x', x + width / 2)
          .attr('y', 24)
          .text(this.language === 'zh' ? period.zh : period.en);
      }
    });
  }

  private renderBreadcrumbs(container: HTMLElement, focus: AtlasNode): void {
    const lineage = this.options.store.lineage(focus.id).filter(node => node.kind === 'clade');
    container.replaceChildren(...lineage.map((node, index) => {
      const fragment = document.createDocumentFragment();
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = nodeName(node, this.language);
      button.disabled = node.id === focus.id;
      button.addEventListener('click', () => this.focus(node.id));
      fragment.append(button);
      if (index < lineage.length - 1) fragment.append(document.createTextNode('/'));
      return fragment;
    }));
  }

  private activate(node: AtlasNode): void {
    if (node.kind === 'family') this.options.onFamilySelect(node);
    else if (node.id !== this.focusId) this.focus(node.id);
  }

  private groupColor(node: AtlasNode): string {
    return this.options.store.data.groups.find(group => group.id === node.majorGroup)?.color || '#596b68';
  }
}
