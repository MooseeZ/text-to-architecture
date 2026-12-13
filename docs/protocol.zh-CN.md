# 动作协议 v1

所有长度在 JSON 中统一使用米。层数、跨数、格数和组数取整数。中文解析支持米、厘米、毫米和 `m / cm / mm`，保留到毫米。程序入口为 [parameters.mjs](../src/parameters.mjs)。

## 状态、动作和回复

**状态**保存一个模板的所有参数。省略参数会使导入失败。以下是原方案的完整状态。

```json
{
  "version": 1,
  "template": "plaza",
  "params": {
    "facade": "sand",
    "parapet": 0.705,
    "canopy": 3.32,
    "skylightBays": 9,
    "tables": 5
  }
}
```

**动作**表达一次创建或修改。例如“女儿墙提高 300 毫米，南入口雨棚改为 4.5 米”对上述状态得到下列动作。

```json
{
  "version": 1,
  "action": "edit",
  "template": "plaza",
  "set": { "parapet": 1.005, "canopy": 4.5 }
}
```

- `edit` 从已应用状态开始。不得跨模板，`set` 至少一个字段，未提及的值保持不变。
- `create` 从目标模板默认值开始。允许 `set` 为空，也允许重建同一模板。只在明确新建、重置、恢复原方案或切换时使用。
- `set` 的所有值是最终绝对值。对话和规则层先把相对修改换算成绝对值。合法动作可以重复重放。对相同状态重复执行同一个 `edit` 动作不会再次增加层数。
- 对话模型无法确定对象或数值时可单独回复 `{"question":"希望调整南入口雨棚吗？请给出出挑尺寸和单位。" }`。问题限 240 字且不能附带动作。工作台显示问题，保持当前状态。
- 拒绝多余字段、错误模板、不合法单位、越界以及不完整的双向跨数。规则不支持一部分时整句停止，建议拆句或补充范围。格式检查不判断设计语义是否正确。

机器可读文件为 [项目 Schema](../schema/project.schema.json)、[动作 Schema](../schema/action.schema.json) 和 [回复 Schema](../schema/reply.schema.json)。三者使用 JSON Schema 2020-12。模板匹配、现有参数和中庭余量需要 `plan` 结合当前状态检查。不同推理服务支持的 Schema 子集可能不同。

## 字段与约束

范围来自当前几何生成器可以表达的设计空间。它们不代表建筑规范限值。

| 字段 | 通勤广场默认 | 规则柱网默认 | 取值范围与含义 |
| --- | ---: | ---: | --- |
| `facade` | sand | sand | 外墙饰面色。广场只改 `Front` 中的 124 件石材，不改墙缝、楼梯或地面 |
| `canopy` | 3.32 | 3.2 | 1.2–5 m，南入口玻璃雨棚出挑。广场同步更新 6 根支撑、玻璃顶和边带 |
| `parapet` | 0.705 | 0.9 | 0.4–2 m，屋面以上总高度，含压顶 |
| `skylightBays` | 9 | — | 4–16 格，广场中庭采光顶两个方向按相同格数分格 |
| `tables` | 5 | — | 0–6 组，广场二层桌椅，每组 9 个构件 |
| `floors` | — | 4 | 1–12，地上层数 |
| `baysX`、`baysY` | — | 6、4 | X 向 3–10 跨，Y 向 3–8 跨。始终成对传入 |
| `spacing` | — | 8.4 | 4–10 m，两个方向使用相同柱距 |
| `ground` | — | 6 | 3.6–8 m，首层层高 |
| `typical` | — | 4.2 | 3–6 m，首层以上单层高度。一层建筑修改该值只影响以后加层 |
| `voidX`、`voidY` | — | 1、1 | 两向各 0–4 跨。成对传入，同为零关闭中庭。开启后每向至少余两跨 |

面色映射为 `sand` 浅砂岩、`clay` 陶土红、`white` 暖白、`slate` 深灰、`blue` 灰蓝、`sage` 灰绿。色值见 `FINISHES`。颜色没有更改墙体构造。

规则柱网按轴线计算，宽度为 `baysX × spacing`，进深为 `baysY × spacing`，屋面相对标高为 `ground + (floors − 1) × typical`。外墙、雨棚和女儿墙会超出上述范围。中庭居中，开口每边向内收 0.32 米，保留首层地面，二层至屋顶开洞并在屋顶布置玻璃顶。柱心在开口内部的柱被移除。奇偶跨不一致时，开洞边界可以位于半跨位置。

## 提示词和未接入服务的适配器

在项目目录执行下列命令即可看到工作台使用的提示词。

```powershell
node cli.mjs "我想把南门的雨棚再伸出去半米" --prompt
node cli.mjs "再加两层" --project examples/results/grid/project.json --prompt
node cli.mjs --action examples/plaza-action.json --dry-run
```

下面是能直接运行的假响应示例。复制到项目根目录下的 `try.mjs` 后执行 `node try.mjs`。真实适配器需要返回纯 JSON 字符串，目前未绑定任何推理服务。

```js
import {initial} from '#parameters'
import {propose} from '#assistant'

const before = initial('plaza')
const ask = async (prompt, contract) => JSON.stringify({
  version: 1, template: 'plaza', action: 'edit', set: {canopy: 3.82}
})
const result = await propose('把南门的雨棚再伸出去半米', before, ask)
console.log(result.question ?? result.proposal.diff)
```

调用 `propose` 只会产生提议或问题。接入界面时对照 `proposal.before` 与当前状态，拒绝过期结果。用 `compile(proposal.after, seed, engine)` 验证几何，再由用户确认应用。不要将模型回复交给 shell、脚本解释器或 Sculta 直接执行。

## 比较两种语言解析方法

```powershell
node tools/evaluate.mjs
node tools/evaluate.mjs --prompts prompts.json
node tools/evaluate.mjs --replies replies.json
```

第一条在本地回归集上运行规则解析。第二条生成 50 个按编号组织的提示词，不会调用模型。第三条读取按同样编号组织的回复，值可以是 JSON 对象，也可以是 JSON 字符串。下方只展示文件中的两个条目，跑完整评测需提供全部编号。

```json
{
  "A01": { "version": 1, "action": "edit", "template": "plaza", "set": { "facade": "clay", "canopy": 4.5 } },
  "Q01": { "question": "广场有多处雨棚，您是指南入口吗？" }
}
```

`matchingActions` 比较动作类型、模板和字段值，额外添加默认值也计为不同。`correctStops` 统计应停下时本地规则报错或外部返回有效澄清问题的数量。`unexpectedActions` 统计应停下却建议了合法动作的数量。无效 JSON、缺失回复、被参数层拦下的错误动作都记为失败。程序无法自动判断澄清问题质量，仍需抽读。只要有失败项，就返回非零退出码。
