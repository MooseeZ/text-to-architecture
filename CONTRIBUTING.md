# 参与开发

先在仓库根目录运行以下命令，确保现有模型能生成。Node.js 18 或更高版本即可运行。核心测试不依赖网络。

```sh
node --test tests/main.test.mjs
node tools/evaluate.mjs
node tests/matrix.mjs
```

## 改动设计参数

1. 在 `src/parameters.mjs` 定义字段名、单位、范围、默认值和关联约束。`plan` 接受当前状态与一次动作，返回拟议新状态和差异。
2. 在 `src/language.mjs` 添加本地中文表达和歧义处理。任何子句无法处理时，整句停止。请给 `tests/phrases.json` 增加正确样例和反例。
3. 在 `src/geometry.mjs` 实现从参数重建构件的规则。记录锚点、联动和保持不动的对象。已有模板的未修改构件应能稳定对照。
4. 检查 `src/assistant.mjs` 的提示词和 Schema。运行 `node tools/bundle.mjs` 更新单文件工作台、默认状态与 Schema，再运行测试。若改变项目格式，请同时说明旧项目如何迁移。
5. 若改动了通勤广场基准，附变更前后的构件数量、清单和视图对照。先核对差异，再决定是否更新基准哈希。

## 接入其他对话模型

`src/assistant.mjs` 的 `propose(text, current, ask)` 接受一个异步函数 `ask(prompt, schema)`。它应只返回 JSON 字符串。对模型输出使用 `readReply` 和 `plan` 做校验。问题回复不会更新项目。处理异步建议时，请对照请求发起时的状态，丢弃过期回复。密钥不要写进浏览器页面或版本库。

[协议说明](docs/protocol.zh-CN.md) 介绍动作格式、逐项限制和离线评测方法。回归集与解析器一同编写，不能用于推断新表达的实际命中率。

## 可选验证

- 运行 `node tests/browser.cjs` 测试工作台。需在本地安装 Playwright 及 Chromium。通过 `CHROMIUM_PATH` 和 `PLAYWRIGHT_MODULE` 可使用已有安装。测试在离线浏览器上下文进行。
- 运行 `node tools/plaza-viewer.mjs` 后打开 `dist/plaza-viewer.html`，检查中庭剖切、楼层分解、单层剖线和 B2 橙色标记。
- [复现通勤广场](case/README.md) 可验证从几何输入重建到 Rhino 8 的完整过程。

## 报告问题

请附浏览器或运行环境、模板、输入句子、实际与预期参数、必要的脱敏截图。避免上传含个人路径、密钥或无权公开的设计资料。欢迎附上可复现的最小 JSON 项目。
