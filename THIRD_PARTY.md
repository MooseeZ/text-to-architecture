# Source and license notices

The original project code and the bundled Commuter Plaza example are distributed under [GNU GPL version 3 or later](LICENSE). The upstream files below retain their respective notices. This repository is an independent application using Sculta and Three.js.

## Sculta 0.4.6

- Package [sculta-3d 0.4.6](https://www.npmjs.com/package/sculta-3d/v/0.4.6) by wrong-nebula. License [GPL-3.0-or-later](vendor/sculta/LICENSE).
- [Corresponding upstream source tree](https://github.com/wrong-nebula/sculta/tree/c2d1aa94b5be42c4445678d0114efd30eaaed51a) · [download source archive](https://github.com/wrong-nebula/sculta/archive/c2d1aa94b5be42c4445678d0114efd30eaaed51a.zip). This commit is the published package's `gitHead`.
- `vendor/sculta` contains the unmodified npm package metadata, WebAssembly module, Node and Web entry points, declaration file and license. This subset does not include the upstream CLI. The studio embeds the same Web entry point and WebAssembly payload.
- The [published npm archive](https://registry.npmjs.org/sculta-3d/-/sculta-3d-0.4.6.tgz) has SHA-512 Base64 digest `RX7CRVzm3YJAaUkHTI7aRFLA+DwK/mBAJDiuO6fm9vUTT/U7Yosb4D7TSc0BLl2ytF/lDrQ+Mni5nTBeM0BETw==`.

## Three.js 0.160.1

- [Three.js](https://github.com/mrdoob/three.js) by the Three.js Authors. License [MIT](vendor/three/LICENSE).
- The [published npm archive](https://registry.npmjs.org/three/-/three-0.160.1.tgz) includes the original source, license and browser build. SHA-512 Base64 digest `Bgl2wPJypDOZ1stAxwfWAcJ0WQf7QzlptsxkjYiURPz+n5k4RBDLsq+6f9Y75TYxn6aHLcWz+JNmwTOXWrQTBQ==`.
- `vendor/three/build/three.module.min.js` is the unmodified minified ES module. Both offline HTML builds embed that module and its license.

## Shuangqinghui

The [design study](shuangqinghui/) is distributed with this project under GPL-3.0-or-later. The viewer includes Three.js and its MIT notice. The earlier 01AK example omits the extended district, power lines and towers. The 01BJ viewer in `docs/viewer` and the offline release include the expanded site model. The film and A0 boards document the final review. Map credit © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The original context study used © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL) as a reference for line order. The atrium example uses the same Sculta distribution as the studio.

## Rebuilding the release

[Application source at v0.1.0](https://github.com/MooseeZ/text-to-architecture/tree/v0.1.0) · [download the complete project source](https://github.com/MooseeZ/text-to-architecture/archive/refs/tags/v0.1.0.zip).

```sh
node tools/bundle.mjs
node tools/plaza-viewer.mjs
node cli.mjs --project examples/plaza-project.json --out runs/plaza
node cli.mjs --action examples/grid-action.json --out runs/grid
python -m pip install -r requirements.txt
python tools/export_rhino.py --project runs/plaza/project.json --out runs/plaza/Commuter-Plaza.3dm
python tools/export_rhino.py --project runs/grid/project.json --out runs/grid/Grid.3dm
```

See [the case recipe](case/README.md) for the numeric profiles, Python modeling scripts and rendering steps. The Python libraries in `requirements*.txt` and the optional Playwright test runtime are separate installations. The public example does not require access to the original drafting files.
