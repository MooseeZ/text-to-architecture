# 双清汇 · 从二草到交互式建筑评图

[终期影片和四张 A0](https://mooseez.github.io/text-to-architecture/review/) · [打开 01BR 模型](https://mooseez.github.io/text-to-architecture/viewer/#hero) · [下载离线包](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.2.9/shuangqinghui-offline.zip) · [建筑设计 Skill](../skills/architecture-studio/)

从左侧进入单层模型时，商铺默认隐藏。点击底部「商铺」可单独查看这一层的店面和陈列。回到「全部」或进入漫游会恢复原先的显示设置。

在「图纸批注」中打开 P02 至 P06，点击「卫生间」即可放大本层平面。[二层卫生间三维对照](https://mooseez.github.io/text-to-architecture/viewer/#P04-wc-3d)可直接查看图纸和模型。

在「室内」展开「卫浴交互」，可体验 B1 到四层的三处细节。在[小便池](https://mooseez.github.io/text-to-architecture/viewer/#flush)前停留一秒会冲水一次。点击[水龙头](https://mooseez.github.io/text-to-architecture/viewer/#tap)出水，再次点击或等待六秒即可关水。进入厕位后，转身点[铜色门栓](https://mooseez.github.io/text-to-architecture/viewer/#latch)反锁，再点解锁。

[二层西厅环廊](https://mooseez.github.io/text-to-architecture/viewer/#west2) 可以直达中庭。打开「车辆」可看 [B2 主车道](https://mooseez.github.io/text-to-architecture/viewer/#garage)、[北电梯厅](https://mooseez.github.io/text-to-architecture/viewer/#garage-hall)和[南电梯厅](https://mooseez.github.io/text-to-architecture/viewer/#garage-south)。北侧坡道采用低姿骑行演示，原有建筑净高没有改变。

在模型与漫游两种视角下，展开「车辆」可定位到[北侧自行车棚](https://mooseez.github.io/text-to-architecture/viewer/#ride-bike)或[B2 驾驶位](https://mooseez.github.io/text-to-architecture/viewer/#ride-car)。靠近车辆后点「骑乘」或按 F。自行车用摇杆骑行，松开停稳后停车。汽车按车门入座，只有主驾可按 R 发动。电脑用 W 加油、A 和 D 转向。前进中按 S 刹车，持续按住会保持停车，松开再按 S 才倒车。倒车时按 W 刹停，松开再按 W 前进。触屏保留方向盘、油门、刹车和换挡。停稳后按 F 下车。退出漫游后恢复初始车位。

从 [B2 南端两条通道](https://mooseez.github.io/text-to-architecture/viewer/#transfer15) 沿坡道进入站厅，再到 [15 号线站台](https://mooseez.github.io/text-to-architecture/viewer/#platform15)。课程方案将 B2、站厅和站台标高分别设为 −8.50、−10.20 和 −15.60 米，车站采用东西向线路、两座侧式站台。

此前已补齐了 B2 两处墙体并移除穿墙标线，改善了卫生间入口的导视、墙面收口和男卫遮挡。01BM 保留男卫入口移门，小便器之间改用[深色细框长虹玻璃隔屏](https://mooseez.github.io/text-to-architecture/viewer/#screens)。下文保留 01AK 阶段的复现材料。模型中可以继续查看[五层卫生间](https://mooseez.github.io/text-to-architecture/viewer/#restroom)、[室内商铺](https://mooseez.github.io/text-to-architecture/viewer/#shops)和[终期展板](https://mooseez.github.io/text-to-architecture/viewer/#boards)。

[通勤广场原型](../case/) · [语言建模工作台](../README.md) · [图模网站](viewer/) · [文档与测试](#复现与测试)

设计从一座有地下两层、地上四层的商业综合体开始。我用原有 Rhino、CAD 平面、总平与汇报资料确定约束，和 Codex 一起编写几何脚本和展示网站。早期原型用 Sculta 生成实体，后续把平面、剖面和第一人称漫游放在一起，方便用红笔圈出问题，再回到设计中修改。

![双清汇 01AK 离线查看器](docs/viewer.jpg)

## 先走一遍

在仓库根目录运行 `python shuangqinghui/viewer/build.py`，然后在近期的 Chrome 或 Edge 中打开 `shuangqinghui/viewer/build/index.html`。该步骤只用 Python 标准库与仓库内的 Three.js，生成的网页可离线运行。

1. 选「楼层分解」，拖开各层，辨认西侧换乘厅、连桥和中庭。
2. 选「图纸批注」和「三维对照」，切到 P05，点「定位」再点中庭东侧。切到 S03，沿扶梯纵剖检查上下层。用「红笔」圈画后导出 SVG。
3. 返回模型，进入「漫游」，选「中庭扶梯」和「上行」。在乘梯途中转向中庭，观察扶梯移位后能看到哪些楼层。

![P05 与三层模型对照](docs/compare.jpg)

## 代码如何对应设计过程

| 设计问题 | 代码入口 | 可以验证的结果 |
| --- | --- | --- |
| 怎么读出已有 Rhino 几何？ | [轮廓提取示例](ingest/) | 用虚拟文件验证图层筛选、单位、轴网旋转与曲线采样。 |
| 怎么生成整栋通勤广场？ | [案例生成器](../case/) | 从 1,128 条局部几何记录和场地输入生成 4,909 件构件、3,823 个 Sculta 组及 119 个 Rhino 图层。 |
| 能否用中文修改已有模型？ | [指令协议](../docs/protocol.zh-CN.md) · [工作台](../studio.html) | 指定外墙陶土红、南雨棚出挑 4.5 m，预览 132 件构件的变化。工作台内置规则，未接入在线模型。 |
| 扶梯贴近中庭后会牵动什么？ | [扶梯局部实验](sculta/) | 从两个位置生成 Sculta 和 GLB，核对开洞、梯位与栏板。 |
| 多张图怎样共用模型视角？ | [查看器源码](viewer/src/) · [构建说明](viewer/) | 9 张平面、5 张剖面和 2 张详图。页面间传递图号、剖切信息或定位点，批注单独保存。 |
| 修改一个参数会改变哪些图形？ | [屋面、楼梯和坡道](docs/geometry.md) | 用同一组屋面参数输出 SVG 与 OBJ，独立复查西厅梯段和车道的标高。 |

## 复现与测试

在仓库根目录执行。原型完整建模的依赖见 [case](../case/README.md)，Python 局部样例分别使用 rhino3dm 和 Shapely。

```sh
node --test tests/main.test.mjs
node tools/evaluate.mjs
python shuangqinghui/ingest/test_extract.py -v
python case/reproduce.py --out runs/plaza-rebuild
node shuangqinghui/sculta/build.mjs --check
python -m unittest discover -s shuangqinghui/geometry -v
python shuangqinghui/viewer/build.py
```

## 版本范围

通勤广场是可从局部数据完整重建的早期案例。双清汇 01AK 包括后续设计的查看器源码、导出模型、图纸和可独立运行的局部生成示例。工作台编辑早期模板，重新构建查看器只会组装已有模型和图纸。修改几何后，需要重新生成受影响的图纸。批注可以交回设计者和 Codex，不会自动更改模型。

公开数据使用局部坐标，省略原始底图、完整街区及线路。P01 现有 61 位，三维仍为 62 位。部分剖面与详图早于屋面调整。车库下穿净空、支承和疏散等仍需专业复核，模型只用于方案讨论。

[项目许可](../LICENSE) · [Sculta 和 Three.js 来源](../THIRD_PARTY.md)
