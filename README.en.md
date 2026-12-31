# Text to Architecture · Architecture Studio

[中文](README.md) · [Get the skill](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.2.0/architecture-studio.zip) · [Skill source](skills/architecture-studio/) · [Open the 3D model](https://mooseez.github.io/text-to-architecture/viewer/#hero) · [Watch the film and browse the boards](https://mooseez.github.io/text-to-architecture/review/)

**architecture-studio** is a Codex skill for architectural design. Bring a brief, reference image or annotated sketch. Decide what changes and what stays. The agent checks the drawings, prepares alternatives, updates the approved work and records each revision.

[![Shuangqinghui after rain · watch the film](docs/review/poster.jpg)](https://mooseez.github.io/text-to-architecture/review/)

## Shuangqinghui · A transit interchange in Beijing

The project that informed the skill links elevated Line 13 with underground Line 15 through a glazed hall shared by commuters, exhibitions and retail. Trace the [transfer route](https://mooseez.github.io/text-to-architecture/review/board-2.jpg), [compare the ground floor with the model](https://mooseez.github.io/text-to-architecture/viewer/#P03-3d) or [explore the suspended gallery](https://mooseez.github.io/text-to-architecture/viewer/#gallery).

- Final review · [Film](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.2.0/shuangqinghui.mp4) · [Four A0 boards](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.2.0/shuangqinghui-A0.pdf)
- Design study · [2F west arcade](https://mooseez.github.io/text-to-architecture/viewer/#west2) · [B2 garage](https://mooseez.github.io/text-to-architecture/viewer/#garage) · [Ride a bike](https://mooseez.github.io/text-to-architecture/viewer/#ride-bike) · [Drive a car](https://mooseez.github.io/text-to-architecture/viewer/#ride-car) · [B2 transfer passage](https://mooseez.github.io/text-to-architecture/viewer/#transfer15) · [Line 15 platforms](https://mooseez.github.io/text-to-architecture/viewer/#platform15) · [Visit the restrooms](https://mooseez.github.io/text-to-architecture/viewer/#restroom) · [Explore the shops](https://mooseez.github.io/text-to-architecture/viewer/#shops) · [Zoom into the boards](https://mooseez.github.io/text-to-architecture/viewer/#boards) · [Interactive viewer](https://mooseez.github.io/text-to-architecture/viewer/#hero) · [Static views](https://mooseez.github.io/text-to-architecture/viewer/?static#hero) · [Offline ZIP](https://github.com/MooseeZ/text-to-architecture/releases/download/v0.2.9/shuangqinghui-offline.zip)

Two passages at the south end of B2 lead down ramps to the Line 15 concourse. Continue to the side platforms along the east–west tracks. The station, train and levels illustrate the design proposal for this studio project.

Restrooms on B1 and Levels 1–4 have new entrance signs and continuous wall finishes. In 01BM, the men’s restrooms retain the opaque sliding doors behind the washbasins. Seven [wall-mounted fluted glass screens](https://mooseez.github.io/text-to-architecture/viewer/#screens) separate the eight urinals on each floor.

The viewer includes 72 shops from the final Blender scene. On [Level 3](https://mooseez.github.io/text-to-architecture/viewer/#west3), CLAIR now faces north from unit 06, leaving the terrazzo walkway between the west terrace and the atrium clear. Start at the Level 2 gallery and switch between B1 and Levels 1–4. Open 展板 to zoom into the four A0 boards without losing your place in the model.

No sign-in required. Unzip and open `index.html` in a recent Chrome or Edge to work offline. Interactive 3D requires WebGL. The 16 in-viewer drawings are design studies. Refer to the film and boards for the final review. Markups stay in your browser and can be exported as SVG.

## Try it with your own brief

Extract the skill folder to `~/.codex/skills/architecture-studio/` so that [SKILL.md](skills/architecture-studio/SKILL.md) sits directly inside it. Open the project folder in Codex and start a new conversation.

```text
$architecture-studio Review my brief and site plan. List the area targets,
height limits and conflicting requirements. Stop before modeling.
```

The instructions are in Chinese. They cover intake, site research, massing, building systems, design development, details, visualization and delivery. Join at any stage. [Version tracking](skills/architecture-studio/references/versions.md) uses the Python 3.10+ standard library. Modeling and rendering depend on available project tools. Rhino is optional. Technical designs require professional review.

---

## Earlier tools · Commuter Plaza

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
