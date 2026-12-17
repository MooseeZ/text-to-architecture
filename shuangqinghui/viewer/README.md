# 双清汇 · 01AK 看模与图纸工作台

同一栋建筑有两种读法。左侧模型可以分层、剖切和漫游，右侧 SVG 图纸保留标高、轴线和批注。切到三维对照模式后，换图会同步调整模型，点击图纸还可以定位到模型中的对应位置。

## 在本地运行

在本目录用 Python 3.9 以上版本执行以下命令。仅使用标准库和仓库内的 Three.js，无须联网或安装 npm 包。

```sh
python build.py
```

用支持 WebGL、ES 模块和 DecompressionStream 的桌面浏览器直接打开 `build/index.html`。单文件约 7.1 MB。三维初始化失败时仍可看图和批注。若将此目录单独移动，请用 `python build.py --three 路径/vendor/three` 指定含 `build/three.module.min.js` 和 `LICENSE` 的目录。

## 建议体验顺序

1. 选择「中庭剖切」，移动滑块观察扶梯、楼板和中庭的关系。再试「楼层分解」或「看钢肋」。
2. 进入「图纸批注」和「三维对照」，切换 P07 与 P08。点「东北核心筒」可比较顶层平面、机房和屋面顶盖。也可打开 `build/index.html#P07-3d` 直达分屏。
3. 用「红笔」圈画，或用「文字」标出问题，撤销、重做后点「导出 SVG」。浏览器允许时批注会暂存在本机，换设备前请导出。
4. 返回模型，点「漫游」。用 WASD 行走，M 切换鼠标跟随，Esc 退出。选择扶梯上行或下行可体验换乘动线。

## 从哪里读源码

| 文件 | 内容 |
| --- | --- |
| [src/viewer.js](src/viewer.js) | 按楼层和类别合并 GLB 绘制批次，同时保留构件拾取。包含剖切封口、透视视角、扶梯、滑门、行走碰撞与图模定位。 |
| [src/sheets.js](src/sheets.js) | 在独立子页面中切图、缩放、绘制批注和导出 SVG。通过 postMessage 与模型窗口互发图号和坐标。 |
| [src/viewer.html](src/viewer.html) 和 [src/sheets.html](src/sheets.html) | 主窗口和图纸窗口的模板。各自样式存放在同名 CSS 中。 |
| [data/sheets](data/sheets) | P01–P09 共九张平面，S01–S05 共五张剖面，T01、T02 为节点与展开剖面。 |
| [data/sqh.glb.gz](data/sqh.glb.gz) | 项目局部米制坐标下的模型，含 5,972 个网格。解压得到 GLB。楼层下依次组织构件类别与单件。 |
| [data/ribbon-caps.json](data/ribbon-caps.json) | 按楼层标高保存的飘带截面封口三角形。 |
| [build.py](build.py) | 校验模型层级和矢量图，嵌入图纸子页面、模型与 Three.js，输出可直接打开的单文件。 |

## 版本与边界

这里从 01AK 离线版拆出可编辑的查看器源码和展示数据。Sculta 建模后的几何已经导出，运行查看器无需启动 Rhino 或 Sculta。模型读取器针对本项目的层级、索引和名称设计。模型中的 Y 轴为高度，项目平面向北对应负 Z 轴。重新组装网页不会重新计算建筑几何。

公开版保留建筑、近场场坪、换乘连桥和站台示意，移除大范围街区、外围轨道和高压线杆塔。未附私人源文件、历史批注或本机路径。原版线路次序参考 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)（ODbL）。构建时随页面附上仓库内 Three.js r160 的 MIT 许可。

本项目用于教学和空间关系讨论。P01 有 61 个车位，模型保留上一轮 62 位布置。部分剖面与详图早于屋面改动，车库坡道净空和结构支承尚待复核。
