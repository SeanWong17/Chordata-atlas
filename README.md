# DeepTime Chordata

[English documentation](README.en.md)

**脊索生命全景**是一套覆盖现生脊索动物科级类群的交互式深时图谱。项目把基础脊索动物与鱼类、两栖类、非鸟蜥形类、鸟类及哺乳类置于同一个可追溯的分类主干中，共收录 1,236 个科和 1,236 张代表图像。

## 专题版入口

如果你想深入浏览某一条支系，可以从以下专题版开始：

- [DeepTime Mammalia](https://github.com/SeanWong17/Mammalia-tree)：哺乳纲深时演化树
- [DeepTime Sauropsida](https://github.com/SeanWong17/Sauropsida-tree)：蜥形纲深时演化树
- [DeepTime Amphibia](https://github.com/SeanWong17/Amphibian-tree)：两栖纲分类树

## Live Demo

在线体验：<https://seanwong17.github.io/Chordata-atlas/>

## 项目预览

![生命长卷开场](docs/screenshots/intro-panorama.webp)

*生命长卷开场*

![脊索动物演化树](docs/screenshots/evolution-tree.webp)

*深时演化树主界面*

## 直接打开

双击项目根目录的 `Chordata-atlas.html` 即可使用，无需安装 Node.js 或启动本地服务器。

离线 HTML 内嵌了程序、样式和分类数据，图片与字体仍从相邻的 `public/assets/` 读取。传播或移动项目时，请保留以下相对结构：

```text
Chordata-atlas/
├── Chordata-atlas.html
└── public/
    └── assets/
```

如果浏览器对本地文件功能限制较严格，可以改用下方的开发服务器方式。

## 主要体验

- 全屏“生命长卷”开场：不同主要支系按行循环移动。
- 语义缩放演化图：从脊索动物门逐级进入纲、目和科。
- 科级图鉴：按九个主要类群筛选，按完整行分批加载。
- 全局搜索：支持中文名、拉丁科名、代表物种和分类路径。
- 科级资料抽屉：展示代表图像、描述、年代、来源和分类路径。
- 中文 / English、键盘操作、减少动态效果和移动端适配。

## 数据结构

四套分类数据快照位于 `data/sources/`，图片按类群来源保存在 `public/assets/images/`。项目可独立运行。

`scripts/build-unified-data.mjs` 会读取四套数据和图片 manifest，统一名称、年代、描述、图片与来源字段，并检查重复节点、断裂父级和缺失图片，最终生成 `public/data/chordata-atlas.json`。

```text
data/sources/       四套原始数据快照与许可说明
public/assets/      运行所需的代表图像和本地字体
public/data/        生成后的统一分类数据
scripts/            数据与离线 HTML 构建脚本
src/                TypeScript 与样式源码
tests/              数据和浏览器回归测试
```

## 开发

```bash
npm install
npm run dev
```

常用检查和构建命令：

```bash
npm run check
npm run test:browser
npm run build
npm run portable
```

`npm run portable` 会先完成生产构建，再更新根目录的 `Chordata-atlas.html`。

## 技术栈

- Vite + TypeScript
- D3.js 时间树布局
- Lucide 图标
- 本地 Noto Serif SC 字体
- Playwright 浏览器回归测试

## 许可与说明

项目采用 CC BY-NC-SA 4.0，禁止商业用途。原始数据说明、引用和各源项目许可快照保存在 `data/sources/`，汇总说明见 `THIRD_PARTY_NOTICES.md`。项目中的代表图像由项目作者使用 Nano Banana 2 与 GPT Image 2 绘制，用于教育性浏览与识别参考，不替代标本、原始照片或专业分类诊断。
