# Text to Architecture

[中文](README.md) · [Offline studio](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/studio.html) · [Section viewer](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/plaza-viewer.html) · [Download the Rhino 8 example](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/Commuter-Plaza.3dm)

Generate a building from a Chinese design instruction or edit an existing scheme. Each instruction becomes a validated set of parameters. Inspect the geometry and the change list, compare with the previous state, then apply or discard the proposal.

![Preview of a facade and entrance canopy change](docs/preview.png)

## Shuangqinghui · An interactive design review

[Project and source](shuangqinghui/) · [Rhino profile extraction](shuangqinghui/ingest/) · [Sculta escalator study](shuangqinghui/sculta/) · [Build the offline viewer](shuangqinghui/viewer/)

This continuation of Commuter Plaza pairs an explorable model with 16 drawings. Switch levels, cut through the atrium, ride an escalator, locate a point from a plan and export an annotated SVG. The viewer and the parameter studio run independently.

![Level 3 model and floor plan](shuangqinghui/docs/compare.jpg)

## Try it

Open `studio.html` in a recent version of Chrome or Edge. The studio runs offline. Its current interface and built-in grammar are in Chinese. The default example changes the finish of 124 stone panels and extends the south canopy, affecting eight more components.

- **预览变更** previews a proposal. **查看修改前** shows the previous geometry. **确认应用** commits the new state in the current tab.
- **保存项目** saves a project JSON. Reopen it with **打开项目**. Save before leaving the page.
- **导出模型** exports GLB or Sculta. The Python tool can turn a project JSON into a layered Rhino 8 file.

The built-in parser is deterministic. No hosted model or API key is required. An optional prompt-and-paste workflow accepts structured responses from a model of your choice. The [adapter](src/assistant.mjs) accepts an injected function and checks the response before proposing any edits.

## Two templates

| Template | What you can control |
| --- | --- |
| `plaza` | Edit the facade finish, south entrance canopy, parapet, skylight grid and seating groups in Commuter Plaza. |
| `grid` | Generate 1–12 storeys with editable bay counts, spacing, storey heights, atrium, facade color, entrance canopy and parapet. Glazing is derived from the grid. |

![Commuter Plaza](case/views/hero.png)

Commuter Plaza contains 4,909 components, including a market deck, a glazed transfer hall and a bridge to an elevated station. The [case directory](case/README.md) contains the numeric inputs, procedural geometry, editable Sculta scene and reference views. The public files use local coordinates. The separately downloadable [GLB](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/Commuter-Plaza.glb) is Y-up. Sculta and the [Rhino example](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.1.0/Commuter-Plaza.3dm) are Z-up. All lengths are metres.

## CLI

Node.js 18+ runs the CLI and the browser build without a dependency install. Use a fresh output directory for each run.

```sh
git clone https://github.com/MooseeZ/text-to-architecture.git
cd text-to-architecture
node --test tests/main.test.mjs
node cli.mjs --action examples/grid-action.json --out runs/grid
node cli.mjs --action examples/plaza-action.json --out runs/plaza
node tools/bundle.mjs
node tools/plaza-viewer.mjs
```

An edit can be replayed with its original `before.json` and `action.json`. A project stores the full current state. The examples below generate a five-storey building with an atrium, then add two storeys.

```sh
node cli.mjs "新建五层楼，柱网6×4跨，中庭2×2跨" --out runs/a
node cli.mjs "增加两层" --project runs/a/project.json --out runs/b
```

For a direct integration, use a JSON action. Lengths are absolute values in metres. The current state supplies any unchanged parameters for `edit`. A `create` starts from template defaults.

```json
{"version":1,"action":"edit","template":"plaza","set":{"facade":"clay","canopy":4.5}}
```

See the [action](schema/action.schema.json), [project](schema/project.schema.json) and [reply](schema/reply.schema.json) schemas. For Rhino export, use a virtual environment with Python 3.12.

```sh
python -m pip install -r requirements.txt
python tools/export_rhino.py --project runs/grid/project.json --out runs/grid/model.3dm
```

For early design studies only. The grid template does not place rooms or a circulation core. Topology tests do not establish structural performance, code compliance or complete clash detection. The orange parking bay in the plaza basement is a known design question.

This project and Commuter Plaza example use [GPL-3.0-or-later](LICENSE). See [third-party notices and corresponding sources](THIRD_PARTY.md) for Sculta and Three.js.
