# DeepTime Chordata

**DeepTime Chordata** is an interactive deep-time atlas covering all living chordate families. It joins non-vertebrate chordates, fishes, amphibians, non-avian sauropsids, birds, and mammals into one traceable taxonomic backbone, with 1,236 families and 1,236 representative images.

## Focused Editions

For a closer look at one lineage, start with one of the focused editions:

- [DeepTime Mammalia](https://github.com/SeanWong17/Mammalia-tree): deep-time mammalian phylogeny
- [DeepTime Sauropsida](https://github.com/SeanWong17/Sauropsida-tree): deep-time sauropsid phylogeny
- [DeepTime Amphibia](https://github.com/SeanWong17/Amphibian-tree): living amphibian classification tree

## Live Demo

Explore the atlas online: <https://seanwong17.github.io/Chordata-atlas/>

## Preview

![Opening panorama of chordate life](docs/screenshots/intro-panorama.webp)

*Opening panorama of chordate life*

![Chordate evolutionary tree](docs/screenshots/evolution-tree.webp)

*Deep-time evolutionary tree interface*

## Open Directly

Double-click `Chordata-atlas.html` in the project root. No Node.js installation or local server is required.

The portable HTML embeds the application, styles, and atlas data. Images and fonts remain in the adjacent `public/assets/` directory, so preserve this relative structure when moving or sharing the project:

```text
Chordata-atlas/
├── Chordata-atlas.html
└── public/
    └── assets/
```

If a browser applies unusually strict restrictions to local files, use the development server described below.

## Main Features

- A full-screen opening panorama with continuously moving taxonomic lanes.
- A semantic-zoom evolutionary tree from Chordata down to classes, orders, and families.
- A family atlas filtered across nine major groups and loaded in complete rows.
- Search by Chinese name, Latin family name, representative species, or lineage.
- Family details with imagery, bilingual descriptions, ages, sources, and taxonomy paths.
- Chinese and English interfaces, keyboard support, reduced motion, and mobile layouts.

## Data Layout

Four taxonomic data snapshots live in `data/sources/`. Runtime images are grouped by taxonomic source under `public/assets/images/`, and the atlas runs independently.

`scripts/build-unified-data.mjs` reads the source datasets and image manifests, normalizes names, ages, descriptions, images, and citations, validates topology and missing assets, and generates `public/data/chordata-atlas.json`.

```text
data/sources/       Source snapshots and licensing notes
public/assets/      Representative images and local fonts
public/data/        Generated unified atlas data
scripts/            Data and portable-HTML build scripts
src/                TypeScript and stylesheet sources
tests/              Data and browser regression tests
```

## Development

```bash
npm install
npm run dev
```

Common validation and build commands:

```bash
npm run check
npm run test:browser
npm run build
npm run portable
```

`npm run portable` performs a production build and then refreshes `Chordata-atlas.html` in the project root.

## Technology

- Vite and TypeScript
- D3.js for the time-tree layout
- Lucide icons
- Locally hosted Noto Serif SC
- Playwright browser regression tests

## License and Attribution

The project is licensed under CC BY-NC-SA 4.0, which prohibits commercial use. Source notes, citations, and licensing snapshots are preserved under `data/sources/`; consolidated attribution is available in `THIRD_PARTY_NOTICES.md`. Representative images were created by the project author using Nano Banana 2 and GPT Image 2 for educational browsing and identification reference, not as substitutes for specimens, original photography, or professional diagnoses.
