"""Assemble the local Three.js model and drawing workspace into one HTML file."""

import argparse
import base64
import gzip
import json
import re
import struct
from pathlib import Path
from xml.etree import ElementTree

BASE = Path(__file__).resolve().parent
SRC = BASE / "src"
DATA = BASE / "data"
PAGES = [f"{kind}{i:02d}" for kind, count in (("P", 9), ("S", 5), ("T", 2))
         for i in range(1, count + 1)]


def read(path):
    return path.read_text(encoding="utf-8-sig")


def b64(binary):
    return base64.b64encode(binary).decode("ascii")


def model():
    packed = (DATA / "sqh.glb.gz").read_bytes()
    glb = gzip.decompress(packed)
    magic, version, size, length, kind = struct.unpack_from("<4sIII4s", glb)
    if (magic, version, size, kind) != (b"glTF", 2, len(glb), b"JSON"):
        raise ValueError("Expected a GLB 2.0 model")
    graph = json.loads(glb[20:20 + length])
    nodes = graph["nodes"]
    roots = graph["scenes"][graph["scene"]]["nodes"]
    if [nodes[i]["name"] for i in roots] != ["B2","B1","F1","F2","F3","F4","RF","Site","Metro"]:
        raise ValueError("Unexpected 01AK floor hierarchy")
    if "uri" in graph["buffers"][0] or graph.get("images"):
        raise ValueError("The public viewer expects embedded geometry and no textures")
    print(f'{len(graph["meshes"]):,} meshes, {len(glb):,} bytes uncompressed')
    return b64(packed)


def fill(page, **parts):
    """Resolve only the template's own markers. The frame uses OPEN_AT later."""
    return re.sub(r"@@([A-Z_]+)@@", lambda m: parts[m[1]], read(SRC / page))


def sheets():
    templates = []
    for name in PAGES:
        svg = read(DATA / "sheets" / (name + ".svg")).strip()
        root = ElementTree.fromstring(svg)
        if not root.tag.endswith("}svg") or re.search(r"<(?:image|script|foreignObject)\b", svg, re.I):
            raise ValueError(f"Invalid drawing {name}")
        templates.append(f'<template id="sheet-{name}">{svg}</template>')
    frame = fill("sheets.html", CSS=read(SRC / "sheets.css"), APP=read(SRC / "sheets.js"),
                 TEMPLATES="\n".join(templates))
    return json.dumps(frame, ensure_ascii=False).replace("<", r"\u003c")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--three", type=Path, default=BASE.parents[1] / "vendor/three")
    parser.add_argument("--out", type=Path, default=BASE / "build/index.html")
    args = parser.parse_args()
    lib = (args.three / "build/three.module.min.js").read_bytes()
    caps = json.loads(read(DATA / "ribbon-caps.json"))
    html = fill("viewer.html", CSS=read(SRC / "viewer.css"), APP=read(SRC / "viewer.js"),
                THREE=b64(lib), LICENSE=read(args.three / "LICENSE"), GLB=model(),
                RIBBON=json.dumps(caps, separators=(",", ":")), SHEETS=sheets())
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_bytes(html.encode("utf8"))
    print(f"{len(PAGES)} sheets, {args.out.stat().st_size:,} bytes -> {args.out}")


if __name__ == "__main__":
    main()
