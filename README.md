# Text to Architecture · 语言控制建筑建模

[English](README.en.md) · [下载工作台](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/studio.html) · [通勤广场剖切查看器](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/plaza-viewer.html) · [Rhino 8 案例](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/Commuter-Plaza.3dm)

用中文生成一栋楼，或修改已有的建筑方案。工作台把指令转成参数，显示修改前后的差异和受影响的构件，确认后再导出 Sculta、GLB 或可继续编辑的 Rhino 模型。

> 把外墙改成陶土红，南入口雨棚出挑改为 4.5 米。

![通勤广场的参数修改预览，外墙石材改为陶土红，南入口雨棚从 3.32 米改到 4.5 米](docs/preview.png)

这句话改变了通勤广场的 **124 件外墙石材和 8 件南入口雨棚构件**。东侧雨棚、楼层标高和柱网保持原样。

## 双清汇 · 从设计资料到图模联动

[打开案例与源码](shuangqinghui/) · [读取 Rhino 轮廓](shuangqinghui/ingest/) · [用 Sculta 移动扶梯](shuangqinghui/sculta/) · [构建离线网站](shuangqinghui/viewer/)

在通勤广场的基础上继续深化，用 Codex 编写建模和看图工具。把模型分层、沿中庭剖切，或进入一层搭乘扶梯。在同一个网页里切换 16 张图纸，点选平面位置并导出批注。

![双清汇三层平面与可旋转的三维楼层](shuangqinghui/docs/compare.jpg)

## 直接体验

1. 下载 [studio.html](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/studio.html)，或解压[源码包](https://github.com/MooseeZ/text-to-architecture/archive/refs/heads/main.zip)，用近期版本的 Chrome 或 Edge 打开根目录的 `studio.html`。
2. 点“预览变更”。切换“南入口”视角、关闭“场地”，对照雨棚伸出前后的效果。可以确认、取消、撤销和重做。
3. 选择“规则柱网”新建方案。输入下方第一句并确认，再输入第二句。屋面标高会从 22.8 米变为 29.4 米。
4. 点击“保存项目”下载完整状态。重新打开时载入这份 JSON。视图开关只控制屏幕显示，导出文件包含所有楼层。

```text
新建一栋5层建筑，柱网6×4跨，柱距8.4米，首层高6米，标准层高4.2米，中庭2×2跨
增加两层，标准层高改为3.9米，外墙改为暖白色
```

[五层规则柱网预览](docs/grid.png) · [完整指令与字段表](docs/protocol.zh-CN.md) · [全部发布文件](https://github.com/MooseeZ/text-to-architecture/releases/tag/v0.1.0)

工作台可离线运行，无需登录和 API 密钥。内置解析器使用中文规则。若希望试其他表达，可点“用对话模型解析指令”，自行将提示词发给选定的模型，把收到的 JSON 粘回页面。工作台会检查动作、范围和几何，再显示预览。当前没有内置云端推理服务。

## 示例项目 · 通勤广场

![通勤广场东南鸟瞰，展示换乘连桥、玻璃厅、屋顶采光顶与城市广场](case/views/hero.png)

地上四层、地下两层，主柱网 8.4 米。西侧换乘厅连接站台和市集平台，中庭组织各层的垂直交通。案例包含 4,909 个独立构件，Rhino 版本按 119 个图层组织。

| 模板 | 可编辑内容 |
| --- | --- |
| 通勤广场 `plaza` | 外墙石材面色、南入口雨棚出挑、女儿墙总高、采光顶分格、二层桌椅组数 |
| 规则柱网 `grid` | 1–12 层、双向跨数、统一柱距、首层与标准层层高、中庭跨数、外墙色、南入口雨棚和女儿墙 |

**模型文件**　[Rhino 8](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/Commuter-Plaza.3dm) · [GLB](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/Commuter-Plaza.glb) · [Sculta 源码](case/Commuter-Plaza.sculta) · [项目 JSON](examples/plaza-project.json) · [案例生成过程](case/README.md)

**空间研究**　[西侧换乘](case/views/west.png) · [中庭剖切](case/views/cut.png) · [楼层分解](case/views/exp.png) · [场地全景](case/views/full.png)

公开案例采用局部坐标和几何断面，包含可以重建模型的数值轮廓、构件清单和生成器。楼层剖线从模型本身截取。未附带原始 CAD 底图、完整课程资料或隐藏参考线。

## 本地开发

使用 Node.js 18 或以上版本。仓库已包含运行所需的 Sculta WebAssembly 和 Three.js 文件，基础功能无需 `npm install`。

```sh
git clone https://github.com/MooseeZ/text-to-architecture.git
cd text-to-architecture
node --test tests/main.test.mjs
node cli.mjs "新建5层楼，柱网6×4跨，中庭2×2跨" --out runs/a
node cli.mjs "增加两层，外墙改为灰蓝色" --project runs/a/project.json --out runs/b
node cli.mjs --action examples/plaza-action.json --out runs/plaza
```

每个输出目录保存 `project.json`、`model.glb`、`model.sculta`、`summary.json`、`parts.json` 和 `settings.json`。有操作时另存原状态和动作，方便重放。修改同一模板时可查看 `changes.json` 中的新增、移除和变更编号。输出目录必须为新目录，省略 `--out` 可自动按时间命名。

### 导出 Rhino 8 文件

先安装 Python 3.12，建议使用虚拟环境。以下命令使用当前 Python 解释器。

```sh
python -m pip install -r requirements.txt
python tools/export_rhino.py --project runs/b/project.json --out runs/b/model.3dm
```

浏览器保存的项目 JSON 也可以传给 `--project`。导出器会重新生成并回读检查对象。手工修改 3DM 不会自动同步回 JSON。

### 构建与测试

```sh
node tools/bundle.mjs
node tools/plaza-viewer.mjs
node tools/evaluate.mjs
node tests/matrix.mjs
```

- `tools/bundle.mjs` 重建工作台、三个 JSON Schema 和默认状态示例。`tools/plaza-viewer.mjs` 生成独立的 `dist/plaza-viewer.html`。
- [中文回归集](tests/phrases.json) 包含 28 条要求精确匹配的动作和 22 条需要停下澄清或拒绝的指令。`tests/matrix.mjs` 检查 50 组模板参数。
- `node tests/browser.cjs` 是可选离线浏览器测试，需要 Playwright 和 Chromium。可用 `PLAYWRIGHT_MODULE`、`CHROMIUM_PATH` 指定本机安装位置。
- [开发说明](CONTRIBUTING.md) 介绍如何增加一个参数、接入模型适配器或复现问题。

## 工作原理

```text
中文指令或 JSON 动作
        ↓
模板与参数校验 → 差异预览 → 确认应用
        ↓
局部坐标的独立构件
        ├─ Sculta → 拓扑检查 → GLB → Three.js
        └─ rhino3dm → 分层 3DM
```

[语言解析](src/language.mjs) 和 [对话模型接口](src/assistant.mjs) 共用 [参数规则](src/parameters.mjs)。[几何生成器](src/geometry.mjs) 管理建筑关系，[Sculta 编译器](src/sculta.mjs) 处理实体计算与输出。外部回复只能提交受支持的结构化动作或澄清问题。

这个原型用于推敲建筑方案。规则柱网模板尚未生成房间、核心筒或设备。几何检查不覆盖全部碰撞、结构计算、消防或施工条件。通勤广场 B2 的橙色车位保留为设计待核项。

## 许可和致谢

本项目代码及随附的通勤广场示例采用 [GPL-3.0-or-later](LICENSE)。几何求值使用 [Sculta](https://github.com/wrong-nebula/sculta)，浏览器显示使用 [Three.js](https://github.com/mrdoob/three.js)。第三方文件保留各自许可，版本及对应源码见 [THIRD_PARTY.md](THIRD_PARTY.md)。
