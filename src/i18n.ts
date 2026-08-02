import type { AtlasAge, AtlasNode, Language } from './types';

const copy = {
  zh: {
    subtitle: '脊索生命全景',
    introKicker: '五亿八千万年的现生支系',
    enter: '进入演化图谱',
    loading: '正在整理生命长卷',
    tree: '演化图',
    atlas: '科级图鉴',
    search: '搜索',
    searchPlaceholder: '搜索中文名、科名或代表物种',
    noResults: '没有找到匹配的类群',
    overview: '脊索动物总览',
    allGroups: '全部类群',
    families: '个现生科',
    family: '科',
    clade: '支系',
    representedBy: '代表物种',
    crownAge: '冠群时间',
    visualAge: '图谱时间',
    ageUnknown: '暂无可靠估计',
    source: '数据来源',
    lineage: '分类路径',
    more: '加载更多',
    showing: '当前显示',
    of: '共',
    close: '关闭',
    back: '返回上一级',
    home: '返回脊索动物门',
    info: '项目说明',
    infoTitle: '关于这张图谱',
    infoBody: '本图谱整合头索、尾索、鱼类、两栖类、哺乳类与蜥形类的现生科级数据。分化时间来自不同研究框架，详情中的状态和区间用于提示其证据差异。',
    imageNote: '代表图像由项目作者使用 Nano Banana 2 与 GPT Image 2 绘制，用于浏览与识别参考，不替代标本、照片或专业形态学图版。',
    approximate: '近似估计',
    estimated: '时间估计',
    inferred: '推断时间',
    proxy: '干群代理',
    unavailable: '不可估计',
    skip: '跳过开场',
    resultCount: '条结果'
  },
  en: {
    subtitle: 'An atlas of chordate life',
    introKicker: 'Living lineages across 580 million years',
    enter: 'Explore the phylogeny',
    loading: 'Assembling the living panorama',
    tree: 'Phylogeny',
    atlas: 'Family atlas',
    search: 'Search',
    searchPlaceholder: 'Search names, families, or representative species',
    noResults: 'No matching taxa found',
    overview: 'Chordata overview',
    allGroups: 'All groups',
    families: 'living families',
    family: 'Family',
    clade: 'Clade',
    representedBy: 'Representative species',
    crownAge: 'Crown age',
    visualAge: 'Atlas age',
    ageUnknown: 'No reliable estimate',
    source: 'Data source',
    lineage: 'Taxonomic path',
    more: 'Load more',
    showing: 'Showing',
    of: 'of',
    close: 'Close',
    back: 'Back one level',
    home: 'Return to Chordata',
    info: 'About this project',
    infoTitle: 'About this atlas',
    infoBody: 'This atlas combines living family-level data for lancelets, tunicates, fishes, amphibians, mammals, and sauropsids. Divergence ages come from different research frameworks; status and interval fields preserve those differences.',
    imageNote: 'Representative images were created by the project author using Nano Banana 2 and GPT Image 2. They support browsing and recognition but do not replace specimens, photographs, or diagnostic plates.',
    approximate: 'Approximate',
    estimated: 'Estimated',
    inferred: 'Inferred',
    proxy: 'Stem proxy',
    unavailable: 'Unavailable',
    skip: 'Skip intro',
    resultCount: 'results'
  }
} as const;

export type CopyKey = keyof typeof copy.zh;

export function t(language: Language, key: CopyKey): string {
  return copy[language][key];
}

export const rankLabels: Record<string, { zh: string; en: string }> = {
  phylum: { zh: '门', en: 'Phylum' },
  subphylum: { zh: '亚门', en: 'Subphylum' },
  infraphylum: { zh: '下门', en: 'Infraphylum' },
  superclass: { zh: '总纲', en: 'Superclass' },
  class: { zh: '纲', en: 'Class' },
  subclass: { zh: '亚纲', en: 'Subclass' },
  infraclass: { zh: '下纲', en: 'Infraclass' },
  superorder: { zh: '总目', en: 'Superorder' },
  order: { zh: '目', en: 'Order' },
  suborder: { zh: '亚目', en: 'Suborder' },
  infraorder: { zh: '下目', en: 'Infraorder' },
  superfamily: { zh: '总科', en: 'Superfamily' },
  family: { zh: '科', en: 'Family' },
  clade: { zh: '演化支', en: 'Clade' },
  cohort: { zh: '群', en: 'Cohort' }
};

export function nodeName(node: AtlasNode, language: Language): string {
  if (language === 'zh') return node.nameZh || node.scientificName;
  if (node.kind === 'family') return node.scientificName;
  return node.nameEn || node.scientificName;
}

export function rankName(rank: string, language: Language): string {
  return rankLabels[rank]?.[language] || (language === 'zh' ? '演化支' : 'Clade');
}

export function formatAge(age: AtlasAge, language: Language): string {
  if (age.estimateMya === null) return t(language, 'ageUnknown');
  const estimate = new Intl.NumberFormat(language === 'zh' ? 'zh-CN' : 'en', {
    maximumFractionDigits: 1
  }).format(age.estimateMya);
  if (age.lowerMya !== null && age.upperMya !== null) {
    return language === 'zh'
      ? `${estimate} Ma（${age.lowerMya}–${age.upperMya} Ma）`
      : `${estimate} Ma (${age.lowerMya}–${age.upperMya} Ma)`;
  }
  return `${estimate} Ma`;
}

export function ageStatus(age: AtlasAge, language: Language): string {
  const key = age.status in copy.zh ? age.status as CopyKey : 'approximate';
  return t(language, key);
}
