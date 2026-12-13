# 通勤广场 · Commuter Plaza

[项目首页](../README.md) · [可编辑 Sculta 文件](Commuter-Plaza.sculta) · [参数](../examples/plaza-project.json) · [模型下载](https://github.com/MooseeZ/text-to-architecture/releases/tag/v0.1.0)

![中庭与换乘空间剖切](views/cut.png)

一个围绕轨道交通换乘组织的城市综合体。西侧的玻璃厅、楼梯和平台把地面、二层市集与三层连桥串起来。进入主楼后，中庭和扶梯联系商场与地下大厅。

| 层级 | 标高 / m | 内容 |
| --- | ---: | --- |
| B2 | −10.00 | 车库、地铁接口、待核车位 |
| B1 | −5.00 | 地下大厅、玻璃梯与坡道 |
| F1 | ±0.00 | 门厅与南入口 |
| F2 | +6.00 | 市集平台与西侧换乘 |
| F3 | +11.40 | 高架连桥 |
| F4 | +16.80 | 顶层 |
| RF | +20.00 | 主屋面和中庭采光顶 |

[楼层分解](views/exp.png) · [西侧换乘](views/west.png) · [东南鸟瞰](views/hero.png) · [场地全景](views/full.png)

## 三种打开方式

- [建模工作台](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/studio.html) 用于语言编辑、查看参数、保存及导出。
- [独立案例查看器](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/plaza-viewer.html) 可移动剖切面、分解各层、叠加水平剖线和保存视图。蓝线取自公开模型在各层完成面上方 1.2 米的三角网格交线。
- [Rhino 8 模型](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/Commuter-Plaza.3dm) 保留 119 个图层、7 个命名视图和 7 个命名工作平面。用对象的“构件”字段查看单件编号，`Sculta` 字段对应 GLB 中的组名。

## 复现

以下命令都从仓库根目录执行。快速生成使用现有的 `seed/parts.json` 和 `seed/catalog.json`。

```sh
node cli.mjs --project examples/plaza-project.json --out runs/base
node tools/plaza-viewer.mjs
```

要复核建筑生成过程，可从 `inputs/` 的 1,128 条局部几何记录、绿地轮廓、周边体量和树位重新生成构件清单。使用 Python 3.12 虚拟环境及 Node.js。首次安装 Python 依赖需要联网。

```sh
python -m pip install -r requirements-optional.txt
python case/reproduce.py --out runs/rebuilt --clearance
```

加入 `--render` 可用 CPU 生成五张视图。`--variant` 允许试验性调整与原案例几何不同。输出目录必须是新目录。默认检查下列结果。

- 4,909 件构件，3,823 个 Sculta 组，106,084 个三角形。构件清单和材质表分别与 `seed/` 对照。
- GLB 的 SHA-256 为 `b331f261044ff4ffe23e8aae827b75422f6c29955e0a6f3baf35cc890e5bc0c1`。
- 3DM 重新读入后检查米制单位、实体闭合、命名视图和构件标识。文件会生成新的对象 GUID。

## 设计与数据边界

- 公开版使用建筑西南轴线交点作为原点。主柱距为 8.4 米。Sculta 和 Rhino 使用局部 XYZ，Z 向上，GLB 使用 `(x, z, −y)`。
- 原方案的墙柱、楼板和西侧交通空间转为生成器需要的局部数值轮廓。公开 3DM 的 33 件西侧楼梯相关构件按几何断面重新生成。个别承托带与设计参考的包围盒尺寸相差约 3 毫米。幕墙、屋顶、扶梯、周边建筑和景观为方案表达。
- 代码里的整数索引用于关联轮廓和构件。程序无需原始设计文件。3DM 会在内存中生成，避免写入工作站路径。发布用导出器对新模型的自动作者字段作匿名化处理。
- B2 共 74 个车位框。模型中 73 个为白色，另一个位于东侧楼梯门前，与门洞投影重叠约 0.73 米，用橙色提示核对。该处保留为设计问题。
- `--clearance` 只抽样选定的楼梯、扶梯、平台、连桥和车道。模型用于空间推敲，不提供规范或施工结论。

## 源码索引

| 文件 | 职责 |
| --- | --- |
| `generator/data.py`、`solid.py` | 读取局部轮廓，构建独立构件，给重复构件分组 |
| `generator/structure.py` | 楼板、开洞、墙与柱 |
| `generator/vertical.py` | 楼梯、平台、扶梯与连桥 |
| `generator/facade.py`、`siteworks.py`、`block.py` | 幕墙、采光顶、场地与街区 |
| `generator/compile.mjs`、`rhout.py` | 共享 Sculta 编译器和 Rhino 导出器 |
| `generator/glb.py`、`clearance.py`、`render.py` | 网格复核、路线采样与渲染 |
| `viewer/`、`../tools/plaza-viewer.mjs` | 离线案例查看器与水平剖线计算 |

本示例随项目采用 [GPL-3.0-or-later](../LICENSE)。
