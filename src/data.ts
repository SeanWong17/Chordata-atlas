import type { AtlasData, AtlasNode, Language, MajorGroupId } from './types';
import { nodeName } from './i18n';

export class AtlasStore {
  readonly data: AtlasData;
  readonly nodesById = new Map<string, AtlasNode>();
  readonly childrenById = new Map<string, AtlasNode[]>();
  readonly families: AtlasNode[];
  private readonly searchIndex = new Map<string, string>();

  constructor(data: AtlasData) {
    this.data = data;
    data.nodes.forEach(node => this.nodesById.set(node.id, node));
    data.nodes.forEach(node => {
      if (!node.parentId) return;
      const children = this.childrenById.get(node.parentId) || [];
      children.push(node);
      this.childrenById.set(node.parentId, children);
    });
    this.childrenById.forEach(children => children.sort((left, right) => {
      if (left.kind !== right.kind) return left.kind === 'clade' ? -1 : 1;
      return right.familyCount - left.familyCount || left.scientificName.localeCompare(right.scientificName);
    }));
    const groupOrder = new Map(data.groups.map((group, index) => [group.id, index]));
    this.families = data.nodes
      .filter(node => node.kind === 'family')
      .sort((left, right) => (groupOrder.get(left.majorGroup) ?? Number.MAX_SAFE_INTEGER)
        - (groupOrder.get(right.majorGroup) ?? Number.MAX_SAFE_INTEGER));
    data.nodes.forEach(node => {
      const lineage = node.lineageIds
        .map(id => this.nodesById.get(id))
        .filter((item): item is AtlasNode => Boolean(item))
        .flatMap(item => [item.nameZh, item.nameEn, item.scientificName]);
      this.searchIndex.set(node.id, [
        node.nameZh,
        node.nameEn,
        node.scientificName,
        node.representativeSpecies,
        node.representativeCommonName,
        ...lineage
      ].join(' ').toLocaleLowerCase());
    });
  }

  get(id: string): AtlasNode | undefined {
    return this.nodesById.get(id);
  }

  children(id: string): AtlasNode[] {
    return this.childrenById.get(id) || [];
  }

  lineage(id: string): AtlasNode[] {
    const node = this.get(id);
    if (!node) return [];
    return node.lineageIds
      .map(lineageId => this.get(lineageId))
      .filter((item): item is AtlasNode => Boolean(item));
  }

  firstFamily(id: string): AtlasNode | undefined {
    const start = this.get(id);
    if (!start) return undefined;
    if (start.kind === 'family') return start;
    const queue = [...this.children(id)];
    while (queue.length) {
      const node = queue.shift();
      if (!node) break;
      if (node.kind === 'family') return node;
      queue.push(...this.children(node.id));
    }
    return undefined;
  }

  familyDescendants(id: string): AtlasNode[] {
    const start = this.get(id);
    if (!start) return [];
    if (start.kind === 'family') return [start];
    const result: AtlasNode[] = [];
    const queue = [...this.children(id)];
    while (queue.length) {
      const node = queue.shift();
      if (!node) break;
      if (node.kind === 'family') result.push(node);
      else queue.push(...this.children(node.id));
    }
    return result;
  }

  byGroup(groupId: MajorGroupId | 'all'): AtlasNode[] {
    return groupId === 'all'
      ? this.families
      : this.families.filter(family => family.majorGroup === groupId);
  }

  search(query: string, language: Language, limit = 18): AtlasNode[] {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return [];
    return this.data.nodes
      .filter(node => this.searchIndex.get(node.id)?.includes(normalized))
      .sort((left, right) => {
        const leftName = nodeName(left, language).toLocaleLowerCase();
        const rightName = nodeName(right, language).toLocaleLowerCase();
        const leftExact = leftName === normalized || left.scientificName.toLocaleLowerCase() === normalized;
        const rightExact = rightName === normalized || right.scientificName.toLocaleLowerCase() === normalized;
        if (leftExact !== rightExact) return leftExact ? -1 : 1;
        const leftStarts = leftName.startsWith(normalized);
        const rightStarts = rightName.startsWith(normalized);
        if (leftStarts !== rightStarts) return leftStarts ? -1 : 1;
        if (left.kind !== right.kind) return left.kind === 'family' ? -1 : 1;
        return leftName.localeCompare(rightName);
      })
      .slice(0, limit);
  }
}

export async function loadAtlasData(): Promise<AtlasData> {
  const embedded = document.querySelector<HTMLScriptElement>('#chordata-atlas-data');
  if (embedded?.textContent) {
    return resolveAssetPaths(JSON.parse(embedded.textContent) as AtlasData);
  }
  const response = await fetch('./data/chordata-atlas.json');
  if (!response.ok) throw new Error(`Failed to load atlas data (${response.status})`);
  return resolveAssetPaths(await response.json() as AtlasData);
}

function resolveAssetPaths(data: AtlasData): AtlasData {
  const assetRoot = window.location.protocol === 'file:' ? './public' : '.';
  return {
    ...data,
    nodes: data.nodes.map(node => ({
      ...node,
      imagePath: node.imagePath ? `${assetRoot}${node.imagePath}` : ''
    }))
  };
}
