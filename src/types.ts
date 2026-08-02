export type Language = 'zh' | 'en';
export type ViewMode = 'tree' | 'atlas';

export interface AtlasAge {
  estimateMya: number | null;
  visualMya: number;
  lowerMya: number | null;
  upperMya: number | null;
  status: string;
  basis: string;
  sourceKey: string;
  noteZh: string;
  noteEn: string;
}

export interface AtlasNode {
  id: string;
  kind: 'clade' | 'family';
  source: 'atlas' | 'chordata' | 'amphibia' | 'mammalia' | 'sauropsida';
  parentId: string | null;
  rank: string;
  nameZh: string;
  nameEn: string;
  scientificName: string;
  descriptionZh: string;
  descriptionEn: string;
  representativeSpecies: string;
  representativeCommonName: string;
  imagePath: string;
  age: AtlasAge;
  lineageIds: string[];
  familyCount: number;
  majorGroup: MajorGroupId;
  taxonomy: unknown;
}

export type MajorGroupId =
  | 'protochordata'
  | 'cyclostomata'
  | 'chondrichthyes'
  | 'actinopterygii'
  | 'sarcopterygii'
  | 'amphibia'
  | 'mammalia'
  | 'sauropsida'
  | 'aves';

export interface MajorGroup {
  id: MajorGroupId;
  nameZh: string;
  nameEn: string;
  color: string;
  familyCount: number;
}

export interface AtlasData {
  meta: {
    project: string;
    version: string;
    totalFamilies: number;
    totalClades: number;
    oldestVisualAgeMya: number;
    sourceCounts: Record<string, number>;
  };
  groups: MajorGroup[];
  overviewIds: string[];
  nodes: AtlasNode[];
}
