import type { AtlasNode, Language, MajorGroupId } from './types';
import { AtlasStore } from './data';
import { nodeName, t } from './i18n';

interface IntroOptions {
  store: AtlasStore;
  language: Language;
  onEnter: (familyId?: string) => void;
}

interface LaneSpec {
  groups: MajorGroupId[];
  direction: 'left' | 'right';
}

function stableHash(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function laneSpecs(height: number, width: number): LaneSpec[] {
  const compact = width < 720;
  const target = compact ? 6 : Math.max(7, Math.min(10, Math.floor(height / 112)));
  const base: MajorGroupId[][] = target >= 10
    ? [
        ['protochordata', 'cyclostomata'], ['chondrichthyes'],
        ['actinopterygii'], ['actinopterygii'], ['actinopterygii'],
        ['sarcopterygii', 'amphibia'], ['sauropsida'], ['aves'], ['aves'], ['mammalia']
      ]
    : target >= 8
      ? [
          ['protochordata', 'cyclostomata', 'chondrichthyes'],
          ['actinopterygii'], ['actinopterygii'], ['actinopterygii'],
          ['sarcopterygii', 'amphibia'], ['sauropsida'], ['aves'], ['mammalia']
        ]
      : [
          ['protochordata', 'cyclostomata', 'chondrichthyes'],
          ['actinopterygii'], ['actinopterygii'],
          ['sarcopterygii', 'amphibia'], ['sauropsida', 'aves'], ['mammalia']
        ];
  return base.map((groups, index) => ({ groups, direction: index % 2 ? 'right' : 'left' }));
}

export class IntroScene {
  private readonly options: IntroOptions;
  private container: HTMLElement | null = null;
  private cleanups: Array<() => void> = [];

  constructor(options: IntroOptions) {
    this.options = options;
  }

  mount(container: HTMLElement): void {
    this.container = container;
    const { store, language } = this.options;
    const specs = laneSpecs(window.innerHeight, window.innerWidth);
    const occurrences = new Map<MajorGroupId, number>();
    specs.forEach(spec => spec.groups.forEach(group => {
      occurrences.set(group, (occurrences.get(group) || 0) + 1);
    }));
    const seenOccurrence = new Map<MajorGroupId, number>();

    container.innerHTML = `
      <div class="intro-lanes" aria-hidden="true"></div>
      <div class="intro-veil"></div>
      <div class="intro-brand">
        <p class="intro-kicker">${t(language, 'introKicker')}</p>
        <h1>CHORDATA</h1>
        <p class="intro-subtitle">${language === 'zh' ? '脊索动物门 · ' : ''}${t(language, 'subtitle')}</p>
        <button class="intro-enter" type="button" data-intro-enter>
          <span>${t(language, 'enter')}</span><span aria-hidden="true">→</span>
        </button>
      </div>
      <button class="intro-skip" type="button" data-intro-skip>${t(language, 'skip')}</button>
      <p class="intro-total">${store.data.meta.totalFamilies.toLocaleString()} ${t(language, 'families')}</p>
    `;

    const lanesRoot = container.querySelector<HTMLElement>('.intro-lanes');
    if (!lanesRoot) return;
    specs.forEach((spec, laneIndex) => {
      const families: AtlasNode[] = [];
      spec.groups.forEach(group => {
        const all = store.byGroup(group).sort((left, right) => stableHash(left.id) - stableHash(right.id));
        const totalSlots = occurrences.get(group) || 1;
        const slot = seenOccurrence.get(group) || 0;
        seenOccurrence.set(group, slot + 1);
        families.push(...all.filter((_, index) => index % totalSlots === slot));
      });
      families.sort((left, right) => stableHash(`${left.id}:${laneIndex}`) - stableHash(`${right.id}:${laneIndex}`));
      this.createLane(lanesRoot, families, spec, laneIndex);
    });

    const enter = container.querySelector<HTMLElement>('[data-intro-enter]');
    const skip = container.querySelector<HTMLElement>('[data-intro-skip]');
    const enterHandler = () => this.leave();
    enter?.addEventListener('click', enterHandler);
    skip?.addEventListener('click', enterHandler);
    this.cleanups.push(() => enter?.removeEventListener('click', enterHandler));
    this.cleanups.push(() => skip?.removeEventListener('click', enterHandler));
  }

  private createLane(root: HTMLElement, families: AtlasNode[], spec: LaneSpec, laneIndex: number): void {
    if (!families.length) return;
    const lane = document.createElement('div');
    lane.className = `intro-lane intro-lane--${spec.direction}`;
    lane.style.setProperty('--lane-duration', `${39 + (laneIndex % 4) * 5}s`);
    const track = document.createElement('div');
    track.className = 'intro-track';
    lane.append(track);
    root.append(lane);

    const visibleCount = Math.max(9, Math.ceil(window.innerWidth / (window.innerWidth < 720 ? 122 : 176)) + 2);
    let cursor = (laneIndex * visibleCount) % families.length;
    const renderWindow = () => {
      const batch = Array.from({ length: visibleCount }, (_, offset) => families[(cursor + offset) % families.length]);
      const doubled = [...batch, ...batch];
      track.replaceChildren(...doubled.map((family, index) => this.createCard(family, index >= batch.length)));
      cursor = (cursor + visibleCount) % families.length;
    };
    renderWindow();
    track.addEventListener('animationiteration', renderWindow);
    this.cleanups.push(() => track.removeEventListener('animationiteration', renderWindow));
  }

  private createCard(family: AtlasNode | undefined, duplicate: boolean): HTMLElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'intro-card';
    if (!family) return button;
    button.style.setProperty('--group-color', this.options.store.data.groups.find(group => group.id === family.majorGroup)?.color || '#7b8d89');
    button.tabIndex = duplicate ? -1 : 0;
    button.setAttribute('aria-label', `${family.nameZh}, ${family.scientificName}`);
    button.innerHTML = `
      <img src="${family.imagePath}" alt="" decoding="async" />
      <span class="intro-card-copy">
        <strong>${nodeName(family, this.options.language)}</strong>
        <em>${family.scientificName}</em>
      </span>
    `;
    const image = button.querySelector('img');
    if (image?.complete && image.naturalWidth > 0) button.classList.add('is-loaded');
    else image?.addEventListener('load', () => button.classList.add('is-loaded'), { once: true });
    if (!duplicate) button.addEventListener('click', () => this.leave(family.id));
    return button;
  }

  leave(familyId?: string): void {
    if (!this.container || this.container.classList.contains('intro--leaving')) return;
    this.container.classList.add('intro--leaving');
    window.setTimeout(() => this.options.onEnter(familyId), 820);
  }

  destroy(): void {
    this.cleanups.forEach(cleanup => cleanup());
    this.cleanups = [];
    this.container?.replaceChildren();
    this.container = null;
  }
}
