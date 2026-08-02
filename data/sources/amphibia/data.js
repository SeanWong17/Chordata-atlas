/**
 * Living Amphibia classification through family rank, with selected intermediate
 * phylogenetic clades and superfamilies retained for navigation.
 * Taxonomic baseline: AmphibiaWeb working taxonomy, 2026-04-01 snapshot.
 */
const DEFAULT_MRCA_AGE_SOURCE = 'jetz_pyron_2018_mrca';

function higherTaxonAge(mya, basis = 'crown_mrca') {
    return {
        divergence_time_mya: mya,
        divergence_age_basis: basis,
        divergence_age_source_key: basis === 'crown_mrca_crosswalk'
            ? 'jetz_pyron_2018_crosswalk'
            : DEFAULT_MRCA_AGE_SOURCE
    };
}

// Ma values are rounded to the nearest 0.1 Ma for display and layout.
const FAMILY_DIVERGENCE_AGES = Object.freeze({
    // Anura
    Allophrynidae: { mya: 33.3, basis: 'crown_mrca' },
    Alsodidae: { mya: 53.7, basis: 'crown_mrca' },
    Alytidae: { mya: 114.2, basis: 'crown_mrca' },
    Aromobatidae: { mya: 76.1, basis: 'crown_mrca_crosswalk', source_key: 'jetz_pyron_2018_crosswalk' },
    Arthroleptidae: { mya: 95.8, basis: 'crown_mrca' },
    Ascaphidae: { mya: 11.0, basis: 'crown_mrca' },
    Batrachylidae: { mya: 40.0, basis: 'crown_mrca' },
    Bombinatoridae: { mya: 87.1, basis: 'crown_mrca' },
    Brachycephalidae: { mya: 83.6, basis: 'crown_mrca' },
    Brevicipitidae: { mya: 69.5, basis: 'crown_mrca' },
    Bufonidae: { mya: 78.4, basis: 'crown_mrca' },
    Caligophrynidae: { mya: 47.0, basis: 'stem_proxy', source_key: 'fouquet_et_al_2024_stem' },
    Calyptocephalellidae: { mya: 40.8, basis: 'crown_mrca' },
    Centrolenidae: { mya: 39.7, basis: 'crown_mrca' },
    Ceratobatrachidae: { mya: 94.2, basis: 'crown_mrca' },
    Ceratophryidae: { mya: 39.0, basis: 'crown_mrca' },
    Ceuthomantidae: { mya: 71.8, basis: 'crown_mrca' },
    Conrauidae: { mya: 52.5, basis: 'crown_mrca' },
    Craugastoridae: { mya: 84.4, basis: 'crown_mrca' },
    Cycloramphidae: { mya: 66.9, basis: 'crown_mrca' },
    Dendrobatidae: { mya: 89.3, basis: 'crown_mrca' },
    Dicroglossidae: { mya: 86.4, basis: 'crown_mrca' },
    Eleutherodactylidae: { mya: 78.6, basis: 'crown_mrca' },
    Heleophrynidae: { mya: 54.5, basis: 'crown_mrca' },
    Hemiphractidae: { mya: 75.3, basis: 'crown_mrca' },
    Hemisotidae: { mya: 80.1, basis: 'crown_mrca' },
    Hylidae: { mya: 91.0, basis: 'crown_mrca' },
    Hylodidae: { mya: 54.7, basis: 'crown_mrca' },
    Hyperoliidae: { mya: 84.7, basis: 'crown_mrca' },
    Leiopelmatidae: { mya: 51.3, basis: 'crown_mrca' },
    Leptodactylidae: { mya: 76.8, basis: 'crown_mrca' },
    Mantellidae: { mya: 76.6, basis: 'crown_mrca' },
    Megophryidae: { mya: 103.2, basis: 'crown_mrca' },
    Micrixalidae: { mya: 71.7, basis: 'crown_mrca_crosswalk', source_key: 'jetz_pyron_2018_crosswalk' },
    Microhylidae: { mya: 111.0, basis: 'crown_mrca' },
    Myobatrachidae: { mya: 103.2, basis: 'crown_mrca' },
    Nasikabatrachidae: { mya: 114.2, basis: 'stem_proxy', source_key: 'jetz_pyron_2018_stem' },
    Neblinaphrynidae: { mya: 55.0, basis: 'stem_proxy', source_key: 'fouquet_et_al_2024_stem' },
    Nyctibatrachidae: { mya: 70.2, basis: 'crown_mrca' },
    Odontobatrachidae: { mya: 128.2, basis: 'stem_proxy', source_key: 'jetz_pyron_2018_stem' },
    Odontophrynidae: { mya: 38.6, basis: 'crown_mrca' },
    Pelobatidae: { mya: 27.9, basis: 'crown_mrca' },
    Pelodytidae: { mya: 41.6, basis: 'crown_mrca' },
    Petropedetidae: { mya: 96.1, basis: 'crown_mrca' },
    Phrynobatrachidae: { mya: 120.7, basis: 'crown_mrca' },
    Pipidae: { mya: 158.3, basis: 'crown_mrca' },
    Ptychadenidae: { mya: 107.7, basis: 'crown_mrca' },
    Pyxicephalidae: { mya: 80.5, basis: 'crown_mrca' },
    Ranidae: { mya: 89.7, basis: 'crown_mrca' },
    Ranixalidae: { mya: 62.4, basis: 'crown_mrca' },
    Rhacophoridae: { mya: 70.3, basis: 'crown_mrca' },
    Rhinodermatidae: { mya: 55.5, basis: 'crown_mrca' },
    Rhinophrynidae: { mya: 168.0, basis: 'stem_proxy', source_key: 'jetz_pyron_2018_stem' },
    Scaphiopodidae: { mya: 63.5, basis: 'crown_mrca' },
    Sooglossidae: { mya: 43.5, basis: 'crown_mrca' },
    Strabomantidae: { mya: 81.7, basis: 'crown_mrca' },
    Telmatobiidae: { mya: 56.0, basis: 'crown_mrca' },

    // Caudata
    Ambystomatidae: { mya: 38.8, basis: 'crown_mrca' },
    Amphiumidae: { mya: 23.3, basis: 'crown_mrca' },
    Cryptobranchidae: { mya: 47.3, basis: 'crown_mrca' },
    Dicamptodontidae: { mya: 11.3, basis: 'crown_mrca' },
    Hynobiidae: { mya: 103.4, basis: 'crown_mrca' },
    Plethodontidae: { mya: 88.6, basis: 'crown_mrca' },
    Proteidae: { mya: 114.5, basis: 'crown_mrca' },
    Rhyacotritonidae: { mya: 25.0, basis: 'crown_mrca' },
    Salamandridae: { mya: 74.9, basis: 'crown_mrca' },
    Sirenidae: { mya: 50.8, basis: 'crown_mrca' },

    // Gymnophiona
    Caeciliidae: { mya: 61.5, basis: 'crown_mrca' },
    Chikilidae: { mya: 77.6, basis: 'crown_mrca' },
    Dermophiidae: { mya: 78.9, basis: 'crown_mrca' },
    Grandisoniidae: { mya: 75.7, basis: 'crown_mrca_crosswalk', source_key: 'jetz_pyron_2018_crosswalk' },
    Herpelidae: { mya: 107.0, basis: 'crown_mrca' },
    Ichthyophiidae: { mya: 114.6, basis: 'crown_mrca' },
    Rhinatrematidae: { mya: 135.0, basis: 'crown_mrca' },
    Scolecomorphidae: { mya: 138.8, basis: 'crown_mrca' },
    Siphonopidae: { mya: 66.6, basis: 'crown_mrca' },
    Typhlonectidae: { mya: 79.3, basis: 'crown_mrca' }
});

const FAMILY_DIVERGENCE_AGE_SOURCES = Object.freeze({
    jetz_pyron_2018_mrca: {
        citation: 'Jetz, W. & Pyron, R. A. (2018). Nature Ecology & Evolution 2:850-858.',
        doi: '10.1038/s41559-018-0515-5',
        tree_url: 'https://www.googleapis.com/download/storage/v1/b/data.vertlife.org/o/amphibiantree%2Fdownload%2Famph_shl_new_Consensus_7238.tre?alt=media',
        method: 'Crown age calculated as the root age minus root-to-MRCA distance for all source-tree tips assigned to the family.'
    },
    jetz_pyron_2018_crosswalk: {
        citation: 'Jetz, W. & Pyron, R. A. (2018). Nature Ecology & Evolution 2:850-858.',
        doi: '10.1038/s41559-018-0515-5',
        tree_url: 'https://www.googleapis.com/download/storage/v1/b/data.vertlife.org/o/amphibiantree%2Fdownload%2Famph_shl_new_Consensus_7238.tre?alt=media',
        method: 'MRCA estimate after reconciling the 2018 tree classification with the AmphibiaWeb 2026 family concept.'
    },
    jetz_pyron_2018_stem: {
        citation: 'Jetz, W. & Pyron, R. A. (2018). Nature Ecology & Evolution 2:850-858.',
        doi: '10.1038/s41559-018-0515-5',
        tree_url: 'https://www.googleapis.com/download/storage/v1/b/data.vertlife.org/o/amphibiantree%2Fdownload%2Famph_shl_new_Consensus_7238.tre?alt=media',
        method: 'Stem divergence of the only sampled lineage, retained solely as a visual-placement proxy where a crown age cannot be inferred.'
    },
    fouquet_et_al_2024_stem: {
        citation: 'Fouquet et al. (2024). Molecular Phylogenetics and Evolution 191:107971.',
        doi: '10.1016/j.ympev.2023.107971',
        method: 'Published sister-lineage divergence used as a stem proxy for recently described families absent from the 2018 source tree.'
    }
});

const HIGHER_TAXONOMY_SOURCES = Object.freeze({
    amphibiaweb_family_phylogeny_2019: {
        citation: 'AmphibiaWeb (2019). Family Phylogeny of Amphibia.',
        url: 'https://amphibiaweb.org/taxonomy/AW_FamilyPhylogeny.html',
        method: 'Expert family-level synthesis that explicitly incorporates the data-rich phylogenomic studies of Feng et al. (2017), Streicher et al. (2018), and Yuan et al. (2019).'
    },
    feng_et_al_2017: {
        citation: 'Feng et al. (2017). Proceedings of the National Academy of Sciences 114:E5864-E5870.',
        doi: '10.1073/pnas.1704632114',
        method: 'Phylogenomic backbone for major anuran relationships, including Ranoidea and the placement of Microhylidae.'
    },
    streicher_et_al_2018: {
        citation: 'Streicher et al. (2018). Molecular Phylogenetics and Evolution 119:128-143.',
        doi: '10.1016/j.ympev.2017.10.013',
        method: 'Phylogenomic treatment of the hyloid radiation.'
    },
    yuan_et_al_2019: {
        citation: 'Yuan et al. (2019). National Science Review 6:10-14.',
        doi: '10.1093/nsr/nwy092',
        method: 'Dense nuclear-locus phylogeny used for the Natatanura placement.'
    },
    frazao_et_al_2015: {
        citation: 'Frazao, da Silva & Russo (2015). PLOS ONE 10:e0143926.',
        doi: '10.1371/journal.pone.0143926',
        method: 'Named early-neobatrachian clades, including Australobatrachia and Sooglossoidea, cross-checked against later phylogenomic work.'
    },
    shen_et_al_2013: {
        citation: 'Shen et al. (2013). Molecular Biology and Evolution 30:2235-2248.',
        doi: '10.1093/molbev/mst122',
        method: 'Higher-level Caudata phylogeny supporting Cryptobranchoidea and Salamandroidea.'
    },
    san_mauro_et_al_2014: {
        citation: 'San Mauro et al. (2014). Molecular Phylogenetics and Evolution 73:177-189.',
        doi: '10.1016/j.ympev.2014.01.009',
        method: 'Mitogenomic caecilian phylogeny used for Stegokrotaphia and Teresomata.'
    },
    fouquet_et_al_2024: {
        citation: 'Fouquet et al. (2024). Molecular Phylogenetics and Evolution 191:107971.',
        doi: '10.1016/j.ympev.2023.107971',
        method: 'Places the newly recognized Caligophrynidae and Neblinaphrynidae within Brachycephaloidea.'
    }
});

const amphibiaData = (() => {
    const cladeDefs = [
        {
            id: 'Amphibia',
            cn_name: '两栖纲',
            en_name: 'Amphibians',
            rank: 'class',
            parent: null,
            divergence_time_mya: 370,
            description: '四足动物早期辐射中保留两栖生活史的现生脊椎动物类群。皮肤通常参与气体交换，繁殖多与淡水或湿润环境密切相关。',
            en_description: 'The living vertebrate class defined by amphibious life histories, permeable skin, and reproduction usually tied to fresh water or persistently moist habitats.'
        },
        {
            id: 'Anura',
            cn_name: '无尾目',
            en_name: 'Frogs and toads',
            rank: 'order',
            parent: 'Amphibia',
            divergence_time_mya: 250,
            description: '成体通常无尾、后肢擅长跳跃的两栖动物。无尾目拥有现生两栖纲最多的科级多样性。',
            en_description: 'Frogs and toads, generally tailless as adults and specialized for jumping. This order contains most living amphibian family diversity.'
        },
        {
            id: 'Caudata',
            cn_name: '有尾目',
            en_name: 'Salamanders and newts',
            rank: 'order',
            parent: 'Amphibia',
            divergence_time_mya: 200,
            description: '终生保有尾部的两栖动物，包含陆生、溪流、洞穴和永久水生等多种生活型。',
            en_description: 'Salamanders and newts, which retain a tail throughout life and occupy terrestrial, stream, cave, and permanently aquatic habitats.'
        },
        {
            id: 'Gymnophiona',
            cn_name: '蚓螈目',
            en_name: 'Caecilians',
            rank: 'order',
            parent: 'Amphibia',
            divergence_time_mya: 260,
            description: '身体细长、无肢且多穴居的热带两栖动物；部分种类转为水生，并保留独特的感觉触手。',
            en_description: 'Limbless, elongate tropical amphibians, mostly burrowing but with some aquatic lineages; many retain distinctive sensory tentacles.'
        },
        {
            id: 'Leiopelmatoidea',
            cn_name: '原始蛙总科',
            en_name: 'Leiopelmatoidea',
            rank: 'superfamily',
            parent: 'Anura',
            ...higherTaxonAge(160.3),
            description: '由尾蛙科与原始蛙科组成的早期无尾类姐妹支；保留这一总科以显示两支系的共同祖先。',
            en_description: 'An early anuran sister lineage comprising Ascaphidae and Leiopelmatidae, retained here to show their shared ancestry.'
        },
        {
            id: 'Bombinatoroidea',
            cn_name: '铃蟾总科',
            en_name: 'Bombinatoroidea',
            rank: 'superfamily',
            parent: 'Anura',
            ...higherTaxonAge(167.8),
            description: '铃蟾科与盘舌蟾科组成的早期无尾类分支；该总科标签用于保留这一稳定的科间关系。',
            en_description: 'An early anuran branch comprising Bombinatoridae and Alytidae; the superfamily label retains this stable family-level relationship.'
        },
        {
            id: 'Pipoidea',
            cn_name: '负子蟾总科',
            en_name: 'Pipoidea',
            rank: 'superfamily',
            parent: 'Anura',
            ...higherTaxonAge(168.0),
            description: '高度水生的负子蟾科与墨西哥掘足蟾科的共同分支，其中多种类具有特殊的听觉或繁殖适应。',
            en_description: 'The shared branch of Pipidae and Rhinophrynidae, including highly aquatic lineages with distinctive auditory and reproductive adaptations.'
        },
        {
            id: 'Anomocoela',
            cn_name: '铲足蟾相关演化支',
            en_name: 'Anomocoela',
            rank: 'clade',
            parent: 'Anura',
            ...higherTaxonAge(150.4),
            description: '包含北美铲足蟾科、欧芹蛙科及铲足蟾总科的单系支，代表无尾目较早分化的一组陆栖蛙类。',
            en_description: 'A monophyletic branch containing Scaphiopodidae, Pelodytidae, and Pelobatoidea, representing an early-diverging terrestrial anuran assemblage.'
        },
        {
            id: 'Pelobatoidea',
            cn_name: '铲足蟾总科',
            en_name: 'Pelobatoidea',
            rank: 'superfamily',
            parent: 'Anomocoela',
            ...higherTaxonAge(105.5),
            description: '由角蟾科与狭义铲足蟾科组成的总科；两者多以地下生活和爆发式繁殖适应闻名。',
            en_description: 'The superfamily containing Megophryidae and Pelobatidae, lineages often associated with fossorial habits and explosive breeding.'
        },
        {
            id: 'Neobatrachia',
            cn_name: '新蛙亚目',
            en_name: 'Neobatrachia',
            rank: 'suborder',
            parent: 'Anura',
            ...higherTaxonAge(177.0, 'crown_mrca_crosswalk'),
            description: '无尾目中物种最丰富的单系支，涵盖树蛙、箭毒蛙、窄口蛙、真蛙及其近亲。',
            en_description: 'The species-rich monophyletic anuran suborder that includes tree frogs, poison frogs, narrow-mouthed frogs, true frogs, and their relatives.'
        },
        {
            id: 'Australobatrachia',
            cn_name: '南方蛙演化支',
            en_name: 'Australobatrachia',
            rank: 'clade',
            parent: 'Neobatrachia',
            ...higherTaxonAge(126.7),
            description: '连接智利的Calyptocephalellidae与澳洲Myobatrachidae的南半球新蛙支系。',
            en_description: 'A southern neobatrachian lineage linking Chilean Calyptocephalellidae with Australian Myobatrachidae.'
        },
        {
            id: 'Hyloidea',
            cn_name: '树蛙总科',
            en_name: 'Hyloidea',
            rank: 'superfamily',
            parent: 'Neobatrachia',
            ...higherTaxonAge(116.9, 'crown_mrca_crosswalk'),
            description: '以新大陆和澳洲辐射为主的庞大新蛙总科，包含树栖、溪流、地栖和直接发育等多种生活史。',
            en_description: 'A large neobatrachian superfamily centered on New World and Australasian radiations, encompassing arboreal, stream, terrestrial, and direct-developing life histories.'
        },
        {
            id: 'Terrarana',
            cn_name: '新大陆直接发育蛙类',
            en_name: 'Terrarana',
            rank: 'clade',
            parent: 'Hyloidea',
            ...higherTaxonAge(103.2, 'crown_mrca_crosswalk'),
            description: '以新大陆直接发育蛙为核心的演化支，胚胎通常不经历自由游泳的蝌蚪期。',
            en_description: 'The New World direct-developing frog clade, whose embryos commonly bypass a free-swimming tadpole stage.'
        },
        {
            id: 'Brachycephaloidea',
            cn_name: '短头蛙总科',
            en_name: 'Brachycephaloidea',
            rank: 'superfamily',
            parent: 'Terrarana',
            ...higherTaxonAge(103.2, 'crown_mrca_crosswalk'),
            description: '本项目采用包含Ceuthomantidae及新近Pantepui科的广义短头蛙总科，作为直接发育蛙的核心分支。',
            en_description: 'A broad Brachycephaloidea that includes Ceuthomantidae and the recently recognized Pantepui families, representing a core direct-developing frog branch.'
        },
        {
            id: 'Dendrobatoidea',
            cn_name: '箭毒蛙总科',
            en_name: 'Dendrobatoidea',
            rank: 'superfamily',
            parent: 'Hyloidea',
            ...higherTaxonAge(89.3, 'crown_mrca_crosswalk'),
            description: '香毒蛙科与箭毒蛙科的共同分支；其成员以地栖鸣叫、亲代照护和多样化皮肤化学物质著称。',
            en_description: 'The shared branch of Aromobatidae and Dendrobatidae, noted for terrestrial calling, parental care, and diverse skin chemistry.'
        },
        {
            id: 'Sooglossoidea',
            cn_name: '塞舌尔蛙总科',
            en_name: 'Sooglossoidea',
            rank: 'superfamily',
            parent: 'Neobatrachia',
            ...higherTaxonAge(114.2),
            description: '由印度西高止山的Nasikabatrachidae和塞舌尔的Sooglossidae组成，保留显著的印度洋两岸分布格局。',
            en_description: 'Comprising Indian Nasikabatrachidae and Seychellois Sooglossidae, this superfamily preserves a striking Indian Ocean distribution pattern.'
        },
        {
            id: 'Ranoidea',
            cn_name: '蛙总科',
            en_name: 'Ranoidea',
            rank: 'superfamily',
            parent: 'Neobatrachia',
            ...higherTaxonAge(144.9, 'crown_mrca_crosswalk'),
            description: '涵盖窄口蛙、非洲蛙、Natatanura和若干早分化科的全球性新蛙总科。',
            en_description: 'A global neobatrachian superfamily encompassing narrow-mouthed frogs, African frog lineages, Natatanura, and several early-diverging families.'
        },
        {
            id: 'Afrobatrachia',
            cn_name: '非洲蛙演化支',
            en_name: 'Afrobatrachia',
            rank: 'clade',
            parent: 'Ranoidea',
            ...higherTaxonAge(126.4),
            description: '以非洲为中心的Ranoidea演化支，包含节蛙科、雨蛙科、短头蛙科和Hemisotidae。',
            en_description: 'An African-centered ranoid clade comprising Arthroleptidae, Hyperoliidae, Brevicipitidae, and Hemisotidae.'
        },
        {
            id: 'Natatanura',
            cn_name: '纳塔蛙演化支',
            en_name: 'Natatanura',
            rank: 'clade',
            parent: 'Ranoidea',
            ...higherTaxonAge(132.1, 'crown_mrca_crosswalk'),
            description: 'Ranoidea中高度多样化的全球性演化支，包含真蛙、叉舌蛙、树蛙和马岛蛙等主要辐射。',
            en_description: 'A highly diverse global ranoid clade that includes the major radiations of true frogs, dicroglossids, rhacophorids, and mantellids.'
        },
        {
            id: 'Cryptobranchoidea',
            cn_name: '隐鳃鲵总科',
            en_name: 'Cryptobranchoidea',
            rank: 'superfamily',
            parent: 'Caudata',
            ...higherTaxonAge(152.8),
            description: '有尾目早分化的总科，包含大鲵类的隐鳃鲵科与东亚、喜马拉雅地区为主的小鲵科。',
            en_description: 'An early-diverging salamander superfamily containing Cryptobranchidae and the predominantly East Asian and Himalayan Hynobiidae.'
        },
        {
            id: 'Salamandroidea',
            cn_name: '蝾螈总科',
            en_name: 'Salamandroidea',
            rank: 'superfamily',
            parent: 'Caudata',
            ...higherTaxonAge(182.8),
            description: '除隐鳃鲵总科外的现生有尾类大支，包含钝口螈、肺螈、无肺螈、蝾螈等多种生态辐射。',
            en_description: 'The large living salamander branch outside Cryptobranchoidea, including ambystomatids, sirens, lungless salamanders, newts, and their relatives.'
        },
        {
            id: 'Stegokrotaphia',
            cn_name: 'Stegokrotaphia 蚓螈类',
            en_name: 'Stegokrotaphia',
            rank: 'clade',
            parent: 'Gymnophiona',
            ...higherTaxonAge(160.1, 'crown_mrca_crosswalk'),
            description: '除吻蚓螈科外的主要蚓螈演化支，包含亚洲的鱼螈科以及更深层分化的Teresomata。',
            en_description: 'The principal caecilian branch outside Rhinatrematidae, including Asian Ichthyophiidae and the more deeply nested Teresomata.'
        },
        {
            id: 'Teresomata',
            cn_name: 'Teresomata 蚓螈类',
            en_name: 'Teresomata',
            rank: 'clade',
            parent: 'Stegokrotaphia',
            ...higherTaxonAge(143.9, 'crown_mrca_crosswalk'),
            description: '包含蠕蚓螈科与其余主要蚓螈科的演化支，覆盖非洲、南亚和新热带的多数现代蚓螈辐射。',
            en_description: 'A caecilian clade containing Scolecomorphidae and the remaining major families, spanning most modern African, South Asian, and Neotropical radiations.'
        }
    ];

    // Source order, family, Chinese label, representative species, common name, Chinese note, English note
    const familyDefs = [
        ['Anura', 'Allophrynidae', '异蛙科', 'Allophryne ruthveni', 'Tukeit Hill Frog', '树栖小型蛙类，趾端具吸盘，分布于圭亚那地盾周缘的湿润林地。', 'A small arboreal lineage with expanded toe pads from moist forests around the Guiana Shield.'],
        ['Anura', 'Alsodidae', '南锥蛙科', 'Alsodes monticola', 'Mountain Spiny-chest Frog', '南美南锥体地区的地栖或溪流蛙类，部分雄体具胸部角质刺。', 'Southern South American terrestrial and stream frogs; males of several species carry keratinized chest spines.'],
        ['Anura', 'Alytidae', '盘舌蟾科', 'Alytes obstetricans', 'Common Midwife Toad', '以雄体缠带携卵、待胚胎发育后再将其送入水中的育幼行为闻名。', 'Includes the midwife toads, whose males carry egg strings until the embryos are ready for water.', 'A mottled gray-brown midwife toad with compact body and short limbs. Show two continuous narrow gelatinous egg strings tightly wound around both hind legs, never loose egg clusters on the back, rump, or ground.'],
        ['Anura', 'Aromobatidae', '香毒蛙科', 'Allobates femoralis', 'Brilliant-thighed Frog', '新热带林下小型蛙类，常见陆地鸣叫与亲代护卵、转运蝌蚪行为。', 'Small Neotropical forest-floor frogs, often known for terrestrial calls and parental care of eggs or tadpoles.', 'A small forest-floor Allobates with dark brown upperparts, pale lateral stripes, and orange or pale inner thighs; do not depict a bright blue poison frog.'],
        ['Anura', 'Arthroleptidae', '节蛙科', 'Arthroleptis stenodactylus', 'Savanna Squeaker', '非洲林下与草地蛙类，许多种类可直接发育，不经过自由游泳的蝌蚪期。', 'African leaf-litter and grassland frogs; many species develop directly without a free-swimming tadpole stage.'],
        ['Anura', 'Ascaphidae', '尾蛙科', 'Ascaphus truei', 'Coastal Tailed Frog', '北美冷凉急流中的特化蛙类，雄体具有用于内部受精的尾状泄殖腔突起。', 'Cold-stream frogs of western North America; males have a tail-like cloacal extension used for internal fertilization.', 'An adult mottled olive-brown stream frog with a flattened head and webbed hind feet. It has no long lizard or salamander tail; a male may show only a very short cloacal extension.'],
        ['Anura', 'Batrachylidae', '南美林蛙科', 'Batrachyla taeniata', 'Banded Wood Frog', '分布在智利和阿根廷南部温带林地的中小型地栖蛙类。', 'Small to medium terrestrial frogs of temperate forests in southern Chile and Argentina.'],
        ['Anura', 'Bombinatoridae', '铃蟾科', 'Bombina orientalis', 'Oriental Fire-bellied Toad', '以鲜艳腹面和受惊时翻露腹部的警戒展示著称。', 'Known for bright warning bellies and the defensive display that exposes them to predators.'],
        ['Anura', 'Brachycephalidae', '短头蛙科', 'Brachycephalus ephippium', 'Brazilian Pumpkin Toadlet', '大西洋沿岸林中的微型蛙类，部分种类骨化程度高且颜色醒目。', 'Minute Atlantic Forest frogs, with some species strongly ossified and conspicuously colored.'],
        ['Anura', 'Brevicipitidae', '短头雨蛙科', 'Breviceps adspersus', 'Common Rain Frog', '体形圆胖、四肢短的非洲穴居蛙类，雄雌体型差异显著。', 'Round-bodied African burrowing frogs with very short limbs and pronounced sexual size differences.'],
        ['Anura', 'Bufonidae', '蟾蜍科', 'Bufo bufo', 'Common Toad', '广布的蟾蜍类通常皮肤粗糙、耳后腺发达，并以防御性分泌物闻名。', 'The true toads are commonly warty, have prominent parotoid glands, and rely on defensive skin secretions.'],
        ['Anura', 'Caligophrynidae', '卡利蛙科', 'Caligophryne doylei', 'Doyle\'s Frog', '2023年建立的单型科，已知于巴西-委内瑞拉边境内布利纳山地的圭亚那高地。', 'A monotypic family established in 2023, known from the Neblina massif on the Brazil-Venezuela border in Pantepui.'],
        ['Anura', 'Calyptocephalellidae', '盔头水蟾科', 'Calyptocephalella gayi', 'Chilean Giant Frog', '大型水生蛙类，头部宽阔而骨化，原产智利中部水域。', 'Large aquatic frogs with broad, heavily ossified heads, native to central Chilean waters.', 'Large tailless adult aquatic frogs with broad, heavily ossified heads and powerful webbed hind feet; do not depict a tail.'],
        ['Anura', 'Centrolenidae', '玻璃蛙科', 'Hyalinobatrachium fleischmanni', 'Fleischmann\'s Glass Frog', '腹面皮肤半透明，常可从下方看到内脏；多在热带溪流旁产卵。', 'Their translucent ventral skin can reveal internal organs; many lay eggs on vegetation above tropical streams.'],
        ['Anura', 'Ceratobatrachidae', '亚洲角蛙科', 'Cornufer guentheri', 'Solomon Island Eyelash Frog', '主要分布在美拉尼西亚和东南亚岛屿，含多种林地与溪流生活型。', 'Centered on Melanesia and Southeast Asian islands, with diverse forest and stream-associated forms.'],
        ['Anura', 'Ceratophryidae', '南美角蛙科', 'Ceratophrys ornata', 'Argentine Horned Frog', '头部宽大、口裂极宽的伏击捕食者，俗称角蛙或吃豆人蛙。', 'Broad-headed ambush predators with immense gapes, widely known as horned or Pacman frogs.'],
        ['Anura', 'Ceuthomantidae', '塞乌山蛙科', 'Ceuthomantis smaragdinus', 'Emerald Mountain Frog', '圭亚那高地特有的林栖蛙类，部分成员与桌山生态系统密切相关。', 'Guiana highland frogs, with several members closely associated with tepui ecosystems.'],
        ['Anura', 'Conrauidae', '巨蛙科', 'Conraua goliath', 'Goliath Frog', '包括现生最大的蛙类，后肢强壮，繁殖与西非急流河段相关。', 'Includes the largest living frog; powerful hind limbs and breeding sites are associated with West African torrents.'],
        ['Anura', 'Craugastoridae', '裂趾雨蛙科', 'Craugastor fitzingeri', 'Fitzinger\'s Rain Frog', '新热带雨蛙类的重要支系，多数为林下直接发育的陆生蛙。', 'A major Neotropical rain-frog lineage, largely terrestrial and direct-developing in forest leaf litter.'],
        ['Anura', 'Cycloramphidae', '环蟾科', 'Thoropa miliaris', 'Rocky Frog', '巴西东南部岩壁、瀑布和海岸岩缝的特化蛙类。', 'Specialized frogs of rock faces, waterfalls, and coastal crevices in southeastern Brazil.', 'A tailless, dark gray-brown rocky frog with long limbs and a low profile on wet stone; do not add any tail or salamander-like posterior extension.'],
        ['Anura', 'Dendrobatidae', '箭毒蛙科', 'Dendrobates tinctorius', 'Dyeing Poison Frog', '新热带日行性小型蛙类，体色鲜艳；多个谱系具有亲代护育行为。', 'Diurnal Neotropical frogs with striking colors; many lineages show elaborate parental care.'],
        ['Anura', 'Dicroglossidae', '叉舌蛙科', 'Hoplobatrachus tigerinus', 'Indian Bullfrog', '亚洲和非洲部分地区常见的大型水边蛙类，生活史与季节性水体密切相关。', 'Often large frogs of Asian and African watersides, with life cycles tied closely to seasonal water bodies.'],
        ['Anura', 'Eleutherodactylidae', '离趾蛙科', 'Eleutherodactylus planirostris', 'Greenhouse Frog', '美洲热带和亚热带的直接发育蛙类，卵在陆地上发育为幼蛙。', 'Tropical and subtropical American direct developers whose eggs hatch on land as froglets.', 'A very small gray-brown or tan terrestrial greenhouse frog in leaf litter, with subtle mottling and only small toe pads; do not depict a bright green tree frog or oversized adhesive discs.'],
        ['Anura', 'Heleophrynidae', '幽灵蛙科', 'Hadromophryne natalensis', 'Natal Ghost Frog', '南非山地清澈急流中的特有蛙类，蝌蚪具有适于贴附岩石的口器。', 'South African mountain-stream endemics with tadpoles adapted to cling to rocks in fast water.'],
        ['Anura', 'Hemiphractidae', '囊蛙科', 'Gastrotheca cornuta', 'Horned Marsupial Frog', '多种成员由雌体背部育儿囊携带卵或胚胎，繁殖模式高度多样。', 'Several members use a dorsal brood pouch to carry eggs or embryos, producing diverse reproductive modes.'],
        ['Anura', 'Hemisotidae', '铲头蛙科', 'Hemisus marmoratus', 'Marbled Shovel-nosed Frog', '非洲穴居蛙类，头部呈铲状，能以前进方式钻入松软土壤。', 'African burrowers with shovel-shaped heads that dig forward through soft soil.'],
        ['Anura', 'Hylidae', '雨蛙科', 'Hyla arborea', 'European Tree Frog', '全球分布广泛的树栖蛙类大支系，许多成员有发达趾端吸盘。', 'A broad global radiation of arboreal frogs, many with well-developed adhesive toe pads.'],
        ['Anura', 'Hylodidae', '溪蛙科', 'Hylodes phyllodes', 'Brazilian Torrent Frog', '巴西大西洋林急流附近活动的日行性蛙类，视觉信号较发达。', 'Diurnal frogs of Brazilian Atlantic Forest torrents, often using well-developed visual signals.'],
        ['Anura', 'Hyperoliidae', '苇蛙科', 'Hyperolius viridiflavus', 'Painted Reed Frog', '非洲小型树栖蛙类，许多种类繁殖季色彩强烈且善于攀援。', 'Small African arboreal frogs, often vividly colored in breeding season and adept climbers.'],
        ['Anura', 'Leiopelmatidae', '原始蛙科', 'Leiopelma archeyi', 'Archey\'s Frog', '新西兰古老蛙类，保留许多与其他现代蛙类不同的原始特征。', 'Ancient New Zealand frogs retaining several traits unusual among other modern anurans.', 'A small mottled olive-brown Archey\'s frog from a mossy New Zealand forest floor. The side of the head must be smooth, with no visible external tympanum, no circular ear disc, and no large adhesive toe pads.'],
        ['Anura', 'Leptodactylidae', '细趾蟾科', 'Leptodactylus pentadactylus', 'Smoky Jungle Frog', '新热带多样化蛙类，含泡沫巢、地下洞穴繁殖等多种生殖策略。', 'A diverse Neotropical lineage including foam-nest builders and species breeding in underground chambers.', 'A large smoky brown jungle frog with a broad head and powerful hind legs. Show exactly four normal limbs and a smooth continuous jawline, with no dangling skin strips, extra limbs, whiskers, or mouth appendages.'],
        ['Anura', 'Mantellidae', '曼蛙科', 'Mantella aurantiaca', 'Golden Mantella', '马达加斯加特有的日行性蛙类，部分种类具有明亮警戒色。', 'Madagascar-endemic, often diurnal frogs, with several species showing bright warning coloration.'],
        ['Anura', 'Megophryidae', '角蟾科', 'Pelobatrachus nasuta', 'Malayan Horned Frog', '落叶层伪装极佳，常以尖长吻端和眼上皮瓣模拟枯叶。', 'Exceptional leaf-litter camouflage, often using pointed snouts and eyelid projections to resemble dead leaves.'],
        ['Anura', 'Micrixalidae', '舞蛙科', 'Micrixalus saxicola', 'Rock-dwelling Dancing Frog', '印度西高止山溪流蛙类，雄体会以抬腿动作进行视觉求偶展示。', 'Western Ghats stream frogs whose males use leg-waving visual displays during courtship.'],
        ['Anura', 'Microhylidae', '窄口蛙科', 'Kaloula pulchra', 'Banded Bullfrog', '分布广泛的小口蛙类，头窄口小，许多成员适于蚂蚁和白蚁食性。', 'Widely distributed narrow-mouthed frogs; many have small heads and mouths adapted for ants and termites.'],
        ['Anura', 'Myobatrachidae', '南蛙科', 'Mixophyes fasciolatus', 'Great Barred Frog', '以澳大利亚为中心的多样化蛙类，包含穴居、陆生、溪流和沼泽生活型。', 'An Australian-centered radiation spanning burrowing, terrestrial, stream, and swamp lifestyles.'],
        ['Anura', 'Nasikabatrachidae', '紫蛙科', 'Nasikabatrachus sahyadrensis', 'Purple Frog', '印度西高止山的深穴居蛙类，体形圆胖，主要在季风期短暂出土繁殖。', 'Deep-burrowing Western Ghats frogs, rotund in shape and emerging briefly during monsoon breeding.'],
        ['Anura', 'Neblinaphrynidae', '涅布利纳蛙科', 'Neblinaphryne imeri', 'Imeri\'s Pebble Frog', '目前含两种、局限分布于圭亚那高地内布利纳与伊梅里山地的独特支系。', 'A two-species, narrowly distributed lineage known from the Neblina and Imeri massifs of Pantepui.'],
        ['Anura', 'Nyctibatrachidae', '夜蛙科', 'Nyctibatrachus humayuni', 'Humayun\'s Night Frog', '印度西高止山森林和溪流中的隐蔽蛙类，常在夜间活动。', 'Cryptic forest and stream frogs of India\'s Western Ghats, commonly active at night.'],
        ['Anura', 'Odontobatrachidae', '齿蛙科', 'Odontobatrachus natator', 'Giant Toothed Frog', '西非急流蛙类，口部齿状结构和强壮四肢适于湍流水域。', 'West African torrent frogs with tooth-like oral structures and strong limbs suited to rapid water.', 'A robust West African torrent frog on wet rock. Keep the mouth closed or show only two small conical lower-jaw odontoids; never draw a row of pearl-like beads along the lips.'],
        ['Anura', 'Odontophrynidae', '齿蟾科', 'Odontophrynus americanus', 'South American Ground Frog', '南美草地和疏林环境中的地栖蛙类，部分种类在临时水体繁殖。', 'Terrestrial frogs of South American grasslands and open woodland, with several species breeding in temporary water.'],
        ['Anura', 'Pelobatidae', '铲足蟾科', 'Pelobates fuscus', 'Common Spadefoot Toad', '欧洲和西亚的穴居蟾类，后足具有坚硬角质铲可快速倒退掘土。', 'European and West Asian burrowers whose hind feet carry hard spades for rapid backward digging.'],
        ['Anura', 'Pelodytidae', '欧芹蛙科', 'Pelodytes punctatus', 'Common Parsley Frog', '欧洲西部小型蛙类，皮肤常具绿色斑点，外观似撒有欧芹。', 'Small western European frogs often patterned with green flecks that evoke scattered parsley.'],
        ['Anura', 'Petropedetidae', '岩蛙科', 'Petropedetes cameronensis', 'Cameroon Torrent Frog', '非洲热带急流和瀑布周边的岩栖蛙类，幼体适应高速水流。', 'Rock-dwelling frogs around African tropical torrents and waterfalls, with larvae adapted to rapid flow.', 'A brown, long-legged African torrent frog resting on wet rock. Show exactly four normal limbs and a clean continuous jawline, without dangling mouth strips, extra legs, or appendages.'],
        ['Anura', 'Phrynobatrachidae', '沼蛙科', 'Phrynobatrachus natalensis', 'Natal Puddle Frog', '撒哈拉以南非洲分布广泛的小型蛙类，常利用浅水洼和湿地繁殖。', 'Small, widespread sub-Saharan frogs that often breed in shallow pools and wetlands.'],
        ['Anura', 'Pipidae', '负子蟾科', 'Xenopus laevis', 'African Clawed Frog', '完全水生的无舌蛙类，后足趾具爪，皮肤侧线感觉系统发达。', 'Fully aquatic tongueless frogs with clawed hind toes and a well-developed lateral-line sensory system.'],
        ['Anura', 'Ptychadenidae', '草蛙科', 'Ptychadena mascareniensis', 'Mascarene Grass Frog', '非洲开阔草地与季节性湿地中的善跳蛙类，后肢细长。', 'Long-legged jumping frogs of African open grasslands and seasonal wetlands.', 'A slender olive-brown African grass frog with long narrow hind legs and a clean continuous jawline. Show exactly four normal limbs, with no dangling mouth strips, extra legs, or appendages.'],
        ['Anura', 'Pyxicephalidae', '箱头蛙科', 'Pyxicephalus adspersus', 'African Bullfrog', '包含体型巨大的非洲牛蛙及近缘类群，部分种类有明显的护卵或护蝌蚪行为。', 'Includes huge African bullfrogs and relatives, with notable egg or tadpole-guarding behavior in some species.'],
        ['Anura', 'Ranidae', '蛙科', 'Rana temporaria', 'Common Frog', '典型的真蛙类，后肢发达、活动能力强，广泛利用淡水与湿润陆地环境。', 'The familiar true frogs, with powerful hind limbs and broad use of fresh-water and moist terrestrial habitats.', 'A brown common frog with a dark eye mask, slim waist, and long hind legs. Show exactly four normal limbs and an unbroken jawline, without dangling mouth strips, extra legs, or appendages.'],
        ['Anura', 'Ranixalidae', '跳蛙科', 'Indirana beddomii', 'Beddome\'s Leaping Frog', '印度西高止山古老支系，幼体和成体都与湿润岩面、溪流密切相关。', 'An old Western Ghats lineage whose larvae and adults are closely associated with wet rock surfaces and streams.'],
        ['Anura', 'Rhacophoridae', '树蛙科', 'Rhacophorus kio', 'Kio Flying Frog', '亚洲树栖蛙类，许多成员趾间蹼宽大，可在林冠间滑翔或控制降落。', 'Asian arboreal frogs, many with broad webbing that helps them glide or control descents in the canopy.'],
        ['Anura', 'Rhinodermatidae', '达尔文蛙科', 'Rhinoderma darwinii', 'Darwin\'s Frog', '雄体将蝌蚪收入鸣囊中育幼，是两栖动物中极具代表性的亲代护育方式。', 'Males brood developing tadpoles in their vocal sacs, one of amphibians\' most distinctive parental-care systems.', 'A small leaf-like brown Darwin\'s frog with a pointed snout and natural opaque throat. Do not depict a transparent balloon-like vocal sac, visible embryos, extra limbs, or a tail.'],
        ['Anura', 'Rhinophrynidae', '墨西哥掘足蟾科', 'Rhinophrynus dorsalis', 'Mexican Burrowing Toad', '单型科的穴居蛙类，身体圆厚，擅长在干湿交替的土壤中隐蔽生活。', 'A monotypic burrowing lineage with a stout body suited to concealed life in seasonally wet and dry soils.'],
        ['Anura', 'Scaphiopodidae', '北美铲足蟾科', 'Scaphiopus couchii', 'Couch\'s Spadefoot', '北美干旱区典型的暴雨繁殖者，幼体可在短暂水坑中迅速变态。', 'Classic North American desert rain breeders, with larvae able to metamorphose rapidly in ephemeral pools.'],
        ['Anura', 'Sooglossidae', '塞舌蛙科', 'Sechellophryne gardineri', 'Gardiner\'s Seychelles Frog', '塞舌尔群岛特有的小型蛙类，代表长期岛屿隔离下的独特谱系。', 'Tiny Seychelles endemics representing a distinctive lineage shaped by long island isolation.'],
        ['Anura', 'Strabomantidae', '条纹雨蛙科', 'Pristimantis bogotensis', 'Bogota Rain Frog', '新热带山地直接发育蛙类，许多成员以极高的局域物种丰富度著称。', 'Neotropical montane direct developers, with exceptional local species richness in many regions.', 'A small brown-and-cream montane rain frog with fine mottling and modest toe pads. Show exactly four normal limbs and a clean jawline, with no dangling throat strips, extra legs, or appendages.'],
        ['Anura', 'Telmatobiidae', '水蛙科', 'Telmatobius culeus', 'Titicaca Water Frog', '安第斯高原水生蛙类，部分种类皮肤褶皱极多以增加水中气体交换面积。', 'Andean aquatic frogs; some show extensive skin folds that enlarge the surface for underwater gas exchange.', 'A large olive-green fully aquatic Titicaca water frog with abundant loose skin folds on its sides, broad webbed feet, and a tailless adult body; do not add any tail or salamander-like posterior extension.'],

        ['Caudata', 'Ambystomatidae', '钝口螈科', 'Ambystoma mexicanum', 'Axolotl', '北美钝口螈类，包含著名的幼体性熟化墨西哥钝口螈。', 'North American mole salamanders, including the iconic neotenic axolotl.'],
        ['Caudata', 'Amphiumidae', '两栖鳗螈科', 'Amphiuma means', 'Two-toed Amphiuma', '身体细长如鳗、四肢极小的北美水生有尾类。', 'Eel-like North American aquatic salamanders with extremely reduced limbs.', 'An eel-like dark brown Amphiuma with a long tail and four extremely tiny vestigial limbs. Each tiny limb has only two short toes; do not draw long or many-toed legs.'],
        ['Caudata', 'Cryptobranchidae', '隐鳃鲵科', 'Andrias japonicus', 'Japanese Giant Salamander', '大型永久水生鲵类，以皮肤褶皱和扁平身体适应急流河床。', 'Large permanently aquatic salamanders, with flattened bodies and skin folds adapted to river bottoms.'],
        ['Caudata', 'Dicamptodontidae', '太平洋巨鲵科', 'Dicamptodon ensatus', 'Pacific Giant Salamander', '北美太平洋沿岸大型鲵类，幼体与成体可呈现多种水陆生活策略。', 'Large Pacific North American salamanders with flexible aquatic and terrestrial life-history strategies.'],
        ['Caudata', 'Hynobiidae', '小鲵科', 'Hynobius nebulosus', 'Japanese Clouded Salamander', '东亚山地与溪流常见的原始有尾类支系，通常具有外鳃幼体。', 'An eastern Asian lineage of relatively primitive salamanders, usually with externally gilled larvae.'],
        ['Caudata', 'Plethodontidae', '无肺螈科', 'Plethodon glutinosus', 'Slimy Salamander', '物种数最多的有尾类科，以无肺、主要依赖皮肤和口腔呼吸为特征。', 'The most species-rich salamander family, lungless and relying chiefly on cutaneous and buccal respiration.'],
        ['Caudata', 'Proteidae', '洞螈科', 'Proteus anguinus', 'Olm', '包括洞穴适应的洞螈和北美水犬，常保留外鳃与水生幼态特征。', 'Includes cave-adapted olms and North American waterdogs, often retaining external gills and aquatic juvenile traits.'],
        ['Caudata', 'Rhyacotritonidae', '急流螈科', 'Rhyacotriton variegatus', 'Southern Torrent Salamander', '北美太平洋西北部冷凉山溪中的小型鲵类。', 'Small salamanders of cold mountain streams in the Pacific Northwest of North America.'],
        ['Caudata', 'Salamandridae', '蝾螈科', 'Triturus cristatus', 'Great Crested Newt', '包含蝾螈和火螈等，许多种类在繁殖季进入水体并呈现华丽婚色。', 'Contains newts and fire salamanders; many species enter water for breeding and develop elaborate nuptial colors.'],
        ['Caudata', 'Sirenidae', '鳗螈科', 'Siren lacertina', 'Greater Siren', '永久水生、后肢完全消失而外鳃保留的细长有尾类。', 'Permanently aquatic, elongate salamanders that lack hind limbs and retain external gills.'],

        ['Gymnophiona', 'Caeciliidae', '真蚓螈科', 'Caecilia tentaculata', 'Ringed Caecilian', '新热带穴居蚓螈，身体具环沟并有用于探测化学信号的感觉触手。', 'Neotropical burrowing caecilians with annular grooves and sensory tentacles used for chemical exploration.', 'A dark Neotropical ringed caecilian with annular grooves and only one tiny sensory tentacle between eye and nostril. It is completely limbless, with no legs, feet, digits, or whiskers.'],
        ['Gymnophiona', 'Chikilidae', '奇基拉蚓螈科', 'Chikila fulleri', 'Fuller\'s Chikila', '印度东北部发现的深穴居蚓螈类群，2012年被正式确立为独立科。', 'Deep-burrowing northeast Indian caecilians, formally established as a distinct family in 2012.', 'A smooth dark purple-brown burrowing caecilian with subtle annular grooves and a small blunt head. It is completely limbless, with no legs, feet, digits, or lizard-like appendages.'],
        ['Gymnophiona', 'Dermophiidae', '皮蚓螈科', 'Dermophis mexicanus', 'Mexican Caecilian', '中美洲热带土壤中的胎生或卵生蚓螈，母体与幼体关系多样。', 'Central American tropical-soil caecilians with diverse oviparous and viviparous maternal strategies.'],
        ['Gymnophiona', 'Grandisoniidae', '格兰迪索尼蚓螈科', 'Gegeneophis ramaswamii', 'Ramaswami\'s Caecilian', '主要由印度次大陆和塞舌尔相关谱系构成的穴居蚓螈类。', 'A burrowing caecilian lineage centered on the Indian subcontinent and related Seychelles lineages.'],
        ['Gymnophiona', 'Herpelidae', '非洲蚓螈科', 'Herpele squalostoma', 'Rough-snouted Caecilian', '非洲热带地区的穴居蚓螈，常以隐蔽地下生活为主。', 'Tropical African caecilians that lead largely concealed subterranean lives.', 'A dark brown, blunt-snouted African caecilian with ringed skin on moist soil. It is completely limbless, with no legs, feet, digits, or lizard-like appendages.'],
        ['Gymnophiona', 'Ichthyophiidae', '鱼螈科', 'Ichthyophis glutinosus', 'Yellow-banded Caecilian', '亚洲常见的卵生蚓螈，雌体通常守护陆地产下的卵。', 'Common Asian oviparous caecilians; females usually guard eggs laid on land.', 'A completely limbless dark Asian caecilian with fine annular grooves and one continuous yellow stripe along each side. Do not draw transverse yellow bands, legs, feet, or snake-like patterning.'],
        ['Gymnophiona', 'Rhinatrematidae', '吻蚓螈科', 'Rhinatrema bivittatum', 'Two-lined Caecilian', '南美基干蚓螈类，尾端仍保留较明显的尾状结构。', 'A basal South American caecilian lineage that retains a comparatively distinct tail-like terminal structure.', 'A completely limbless South American caecilian with fine annular grooves, two narrow yellow side stripes, and a short distinct tail tip. Do not add legs, feet, digits, or lizard-like appendages.'],
        ['Gymnophiona', 'Scolecomorphidae', '蠕蚓螈科', 'Scolecomorphus vittatus', 'Tropical Caecilian', '东非森林蚓螈，眼睛深埋皮下或骨内，适合地下感知。', 'East African forest caecilians with eyes deeply buried under skin or bone for subterranean sensing.', 'A dark East African forest caecilian with deeply buried eyes, a subtle pale lateral stripe, and annular grooves. It is completely limbless, with no legs, feet, digits, or lizard-like appendages.'],
        ['Gymnophiona', 'Siphonopidae', '环蚓螈科', 'Siphonops annulatus', 'Ringed Caecilian', '南美常见穴居蚓螈，部分种类以母体皮肤供幼体取食。', 'Common South American burrowers; some species nourish young through maternal skin feeding.'],
        ['Gymnophiona', 'Typhlonectidae', '盲游蚓螈科', 'Typhlonectes natans', 'Rubber Eel', '适应南美河流和沼泽的水生蚓螈，身体侧扁并具适于游泳的尾鳍褶。', 'Aquatic South American caecilians of rivers and swamps, laterally compressed with tail fins for swimming.', 'A completely limbless aquatic South American caecilian with a laterally compressed body and a broad continuous tail fin for swimming. Do not add arms, legs, feet, digits, or gills.']
    ];

    const FAMILY_PARENT_CLADES = Object.freeze({
        // Anura
        Allophrynidae: 'Hyloidea',
        Alsodidae: 'Hyloidea',
        Alytidae: 'Bombinatoroidea',
        Aromobatidae: 'Dendrobatoidea',
        Arthroleptidae: 'Afrobatrachia',
        Ascaphidae: 'Leiopelmatoidea',
        Batrachylidae: 'Hyloidea',
        Bombinatoridae: 'Bombinatoroidea',
        Brachycephalidae: 'Brachycephaloidea',
        Brevicipitidae: 'Afrobatrachia',
        Bufonidae: 'Hyloidea',
        Caligophrynidae: 'Brachycephaloidea',
        Calyptocephalellidae: 'Australobatrachia',
        Centrolenidae: 'Hyloidea',
        Ceratobatrachidae: 'Natatanura',
        Ceratophryidae: 'Hyloidea',
        Ceuthomantidae: 'Brachycephaloidea',
        Conrauidae: 'Natatanura',
        Craugastoridae: 'Brachycephaloidea',
        Cycloramphidae: 'Hyloidea',
        Dendrobatidae: 'Dendrobatoidea',
        Dicroglossidae: 'Natatanura',
        Eleutherodactylidae: 'Brachycephaloidea',
        Heleophrynidae: 'Neobatrachia',
        Hemiphractidae: 'Hyloidea',
        Hemisotidae: 'Afrobatrachia',
        Hylidae: 'Hyloidea',
        Hylodidae: 'Hyloidea',
        Hyperoliidae: 'Afrobatrachia',
        Leiopelmatidae: 'Leiopelmatoidea',
        Leptodactylidae: 'Hyloidea',
        Mantellidae: 'Natatanura',
        Megophryidae: 'Pelobatoidea',
        Micrixalidae: 'Natatanura',
        Microhylidae: 'Ranoidea',
        Myobatrachidae: 'Australobatrachia',
        Nasikabatrachidae: 'Sooglossoidea',
        Neblinaphrynidae: 'Brachycephaloidea',
        Nyctibatrachidae: 'Natatanura',
        Odontobatrachidae: 'Ranoidea',
        Odontophrynidae: 'Hyloidea',
        Pelobatidae: 'Pelobatoidea',
        Pelodytidae: 'Anomocoela',
        Petropedetidae: 'Natatanura',
        Phrynobatrachidae: 'Natatanura',
        Pipidae: 'Pipoidea',
        Ptychadenidae: 'Natatanura',
        Pyxicephalidae: 'Natatanura',
        Ranidae: 'Natatanura',
        Ranixalidae: 'Natatanura',
        Rhacophoridae: 'Natatanura',
        Rhinodermatidae: 'Hyloidea',
        Rhinophrynidae: 'Pipoidea',
        Scaphiopodidae: 'Anomocoela',
        Sooglossidae: 'Sooglossoidea',
        Strabomantidae: 'Brachycephaloidea',
        Telmatobiidae: 'Hyloidea',

        // Caudata
        Ambystomatidae: 'Salamandroidea',
        Amphiumidae: 'Salamandroidea',
        Cryptobranchidae: 'Cryptobranchoidea',
        Dicamptodontidae: 'Salamandroidea',
        Hynobiidae: 'Cryptobranchoidea',
        Plethodontidae: 'Salamandroidea',
        Proteidae: 'Salamandroidea',
        Rhyacotritonidae: 'Salamandroidea',
        Salamandridae: 'Salamandroidea',
        Sirenidae: 'Salamandroidea',

        // Gymnophiona
        Caeciliidae: 'Teresomata',
        Chikilidae: 'Teresomata',
        Dermophiidae: 'Teresomata',
        Grandisoniidae: 'Teresomata',
        Herpelidae: 'Teresomata',
        Ichthyophiidae: 'Stegokrotaphia',
        Rhinatrematidae: 'Gymnophiona',
        Scolecomorphidae: 'Teresomata',
        Siphonopidae: 'Teresomata',
        Typhlonectidae: 'Teresomata'
    });

    const clades = Object.fromEntries(cladeDefs.map(item => [item.id, { ...item }]));
    const orderCounts = Object.fromEntries(
        cladeDefs.filter(item => item.rank === 'order').map(item => [item.id, 0])
    );

    const familyKeys = familyDefs.map(([, familyEn]) => familyEn);
    if (Object.keys(FAMILY_PARENT_CLADES).length !== familyKeys.length
        || familyKeys.some(familyEn => !FAMILY_PARENT_CLADES[familyEn])) {
        throw new Error('Every family must have one intermediate-taxonomy parent');
    }

    const lineageOf = cladeId => {
        const lineage = [];
        const seen = new Set();
        let current = clades[cladeId];
        while (current) {
            if (seen.has(current.id)) throw new Error(`Taxonomy cycle includes ${current.id}`);
            seen.add(current.id);
            lineage.unshift(current);
            current = current.parent ? clades[current.parent] : null;
        }
        return lineage;
    };

    const buildTaxonomy = cladeId => lineageOf(cladeId).map(node => ({
        rank: node.rank,
        name: `${node.cn_name} (${node.id})`
    }));

    Object.values(clades).forEach(clade => {
        clade.taxonomy = buildTaxonomy(clade.id);
    });

    const families = familyDefs.map(([sourceOrder, familyEn, familyCn, representativeSpecies, representativeCommonName, noteZh, noteEn, promptTraits]) => {
        orderCounts[sourceOrder] += 1;
        const parentClade = FAMILY_PARENT_CLADES[familyEn];
        const parent = clades[parentClade];
        const parentOrder = lineageOf(parentClade).find(node => node.rank === 'order')?.id;
        if (!parent || parentOrder !== sourceOrder) {
            throw new Error(`Invalid taxonomy parent ${parentClade} for ${familyEn}`);
        }
        const age = FAMILY_DIVERGENCE_AGES[familyEn];
        if (!age) throw new Error(`Missing divergence-age record for ${familyEn}`);
        return {
            family_cn: familyCn,
            family_en: familyEn,
            en_name: familyEn,
            parent_clade: parentClade,
            parent_rank: parent.rank,
            terminal_rank: 'family',
            terminal_rank_cn: '科',
            terminal_rank_en: 'Family',
            divergence_time_mya: age.mya,
            divergence_age_basis: age.basis,
            divergence_age_source_key: age.source_key || DEFAULT_MRCA_AGE_SOURCE,
            representative_species: representativeSpecies,
            representative_common_name: representativeCommonName,
            prompt_traits: promptTraits || noteEn,
            description: `以 ${representativeSpecies}${representativeCommonName ? `（${representativeCommonName}）` : ''} 为代表。${noteZh}`,
            en_description: `Represented here by ${representativeSpecies}${representativeCommonName ? ` (${representativeCommonName})` : ''}. ${noteEn}`,
            taxonomy: [
                ...buildTaxonomy(parentClade),
                { rank: 'family', name: `${familyCn} (${familyEn})` }
            ]
        };
    });

    return {
        meta: {
            project: 'DeepTime Amphibia',
            taxonomy_source: 'AmphibiaWeb working taxonomy snapshot, 2026-04-01',
            taxonomy_source_url: 'https://github.com/AmphibiaWeb/taxonomy-archive',
            access_date: '2026-07-29',
            scope: 'Extant families only',
            higher_taxonomy_scope: 'Selected monophyletic suborders, superfamilies, and named clades between the three orders and the 77 extant families.',
            higher_taxonomy_sources: HIGHER_TAXONOMY_SOURCES,
            higher_taxonomy_note: 'Intermediate nodes are a conservative phylogenetic navigation layer, not a replacement for the AmphibiaWeb working taxonomy. Paraphyletic historical groups such as Archaeobatrachia and Mesobatrachia are intentionally excluded.',
            divergence_age_model: 'Jetz & Pyron (2018) dated amphibian consensus tree, reconciled to the AmphibiaWeb 2026-04-01 family taxonomy; selected intermediate-node ages use the same MRCA calculation and carry explicit provenance.',
            divergence_age_rounding_mya: 0.1,
            divergence_age_basis_counts: {
                crown_mrca: 69,
                crown_mrca_crosswalk: 3,
                stem_proxy: 5
            },
            divergence_age_sources: FAMILY_DIVERGENCE_AGE_SOURCES,
            total_clades: Object.keys(clades).length,
            total_families: families.length,
            family_counts: orderCounts,
            timeline_note: 'Family and sourced intermediate nodes use rounded crown-age estimates where possible; records marked stem_proxy use a sister-lineage split only when a crown age cannot be inferred.'
        },
        clades,
        families
    };
})();
