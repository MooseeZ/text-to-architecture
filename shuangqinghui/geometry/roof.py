"""Generate a roof plan and a Z-up Wavefront OBJ from the same model."""
from argparse import ArgumentParser
from dataclasses import dataclass
from math import pi
from pathlib import Path
import json

import shapely as geo
from shapely import Polygon, box

import layout as L


PALETTE = {
    "stone": "E9E7DA", "cap": "DDE8E7", "rim": "3C5756", "path": "FFFDF8",
    "glass": "D4ECEE", "frame": "74989A", "lawn": "CCDFBF", "soil_edge": "EFF2E7",
    "leaf": "578269", "sage": "8BAE85", "olive": "9CAC66",
    "deck": "F2DDB9", "bench": "C38751",
}


@dataclass
class Solid:
    name: str
    paint: str
    footprint: Polygon
    bottom: float
    top: float
    shrub: bool = False


def parts(north=2.8, south=1.0):
    if not 0 < north < 100 or not 0 < south < 100:
        raise ValueError("Invalid height in metres")
    z = L.ROOF
    yield Solid("roof", "stone", L.OUTLINE - L.ATRIUM, z - .34, z)
    for i, wall in enumerate(geo.get_parts(L.RIM)):
        yield Solid(f"parapet_{i}", "rim", wall, z, z + L.PARAPET)
    yield Solid("core_tank", "cap", L.NORTH, z, z + north)
    yield Solid("lift", "cap", L.LIFT, z, z + south)
    yield Solid("skylight", "glass", L.ATRIUM, z - .12, z + .54)
    for i in range(1, 9):
        x, y = 41.55 + 1.95*i, 24.9 + 1.94*i
        a = box(x - .045, 24, x + .045, 43) & L.ATRIUM
        b = box(41, y - .045, 60, y + .045) & L.ATRIUM
        yield Solid(f"mullion_{i}", "frame", a, z + .54, z + .59)
        yield Solid(f"rail_{i}", "frame", b, z + .59, z + .63)
    yield Solid("loop", "path", L.WALK, z, z + .014)
    for i, bed in enumerate(L.BEDS):
        soil = bed.buffer(-.13, join_style="mitre")
        yield Solid(f"planter_{i}", "soil_edge", bed - soil, z, z + .412)
        yield Solid(f"soil_{i}", "lawn", soil, z, L.SOIL)
    for i, deck in enumerate(L.DECKS):
        yield Solid(f"deck_{i}", "deck", deck, z, z + .016)
    for i, seat in enumerate(L.BENCHES):
        yield Solid(f"bench_{i}", "bench", seat, z + (.016 if i < 4 else 0), z + .48)
    for i, plant in enumerate(L.shrubs()):
        yield Solid(f"shrub_{i}", plant.material, plant.outline(i * 2.399963),
                    L.SOIL, L.SOIL + plant.height, True)


def path(poly):
    # SVG Y increases downwards, project Y points north.
    rings = [poly.exterior, *poly.interiors]
    return " ".join("M" + " ".join(f"{x:.5f},{-y:.5f}" for x, y in r.coords[:-1])
                    + "Z" for r in rings)


def plan(items):
    north = next(s.top for s in items if s.name == "core_tank")
    south = next(s.top for s in items if s.name == "lift")
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="21 -66 59 62" width="1180" height="1240">',
           '<title>双清汇 · 上人屋面及设备顶盖示意</title>',
           '<rect x="21" y="-66" width="59" height="62" fill="#FFFFFF"/>',
           '<g stroke="#3A625A" stroke-width=".045" fill-rule="evenodd">']
    for s in items:
        out.append(f'<path id="{s.name}" fill="#{PALETTE[s.paint]}" d="{path(s.footprint)}"/>')
    out += ['</g>', '<g font-family="sans-serif" fill="#123E42">',
            '<text x="24.9" y="-62.6" font-size="1.55" font-weight="bold">双清汇　/　屋顶花园</text>',
            '<text x="75.9" y="-62.6" font-size="1" text-anchor="end">01AK　　 N ↑</text>',
            '<path d="M67.4 -58.95V-50.2 M40.9 -13.5L44 -15.1H50" stroke="#537675" stroke-width=".08" fill="none"/>']
    labels = [(63, 55.5, "东北核心筒"), (63, 53.9, f"{north:+.3f}"),
              (71.6, 51.5, "高位水箱间"), (71.6, 49.9, f"{north:+.3f}"),
              (47, 15.6, "电梯机房"), (47, 13.9, f"{south:+.3f}"),
              (50.3, 33.25, "中庭采光顶"), (42.9, 51.25, f"花园 {L.ROOF:+.3f}")]
    for x, y, title in labels:
        out.append(f'<text x="{x}" y="{-y}" text-anchor="middle" font-size=".84" '
                   f'font-weight="bold" paint-order="stroke" stroke="white" stroke-width=".21">{title}</text>')
    out += ['<text x="24.9" y="-5.8" font-size=".82">小灌木  /  种植池  /  休憩平台　　　　方案示意 · 标高单位 m</text>',
            '</g>', '</svg>']
    return "\n".join(out)


def triangles(s):
    """Yield consistently oriented wall faces and caps, retaining holes."""
    p = geo.orient_polygons(s.footprint)
    if s.shrub:
        x, y = p.centroid.coords[0]
        prev = None
        for t, k in [(0., .67), (.34, 1.), (.7, .89), (.93, .5)]:
            z = s.bottom + t * (s.top - s.bottom)
            ring = [(x + k*(u-x), y + k*(v-y), z) for u, v in p.exterior.coords]
            for j, (a, b) in enumerate(zip(ring, ring[1:])):
                if prev is None:
                    yield (x, y, s.bottom), b, a
                else:
                    yield prev[j], prev[j+1], b
                    yield prev[j], b, a
            prev = ring
        for a, b in zip(prev, prev[1:]):
            yield a, b, (x, y, s.top)
        return
    for ring in [p.exterior, *p.interiors]:
        pts = ring.coords
        for a, b in zip(pts, pts[1:]):
            yield (*a, s.bottom), (*b, s.bottom), (*b, s.top)
            yield (*a, s.bottom), (*b, s.top), (*a, s.top)
    for tri in geo.get_parts(geo.constrained_delaunay_triangles(p)):
        abc = geo.orient_polygons(tri).exterior.coords[:-1]
        yield tuple((*pt, s.top) for pt in abc)
        yield tuple((*pt, s.bottom) for pt in reversed(abc))


def wavefront(items, directory):
    lines = ["# metres, Z up", "mtllib roof.mtl"]
    offset = 1
    for s in items:
        points, faces = {}, []
        for face in triangles(s):
            indices = [points.setdefault(v, offset + len(points)) for v in face]
            faces.append("f " + " ".join(map(str, indices)))
        lines.extend([f"o {s.name}", f"usemtl {s.paint}"])
        lines.extend(f"v {x:.8f} {y:.8f} {z:.8f}" for x, y, z in points)
        lines.extend(faces)
        offset += len(points)
    (directory / "roof.obj").write_text("\n".join(lines) + "\n", encoding="ascii")
    materials = []
    for name, color in PALETTE.items():
        diffuse = " ".join(f"{c / 255:.5f}" for c in bytes.fromhex(color))
        materials.append(f"newmtl {name}\nKd {diffuse}\n")
    (directory / "roof.mtl").write_text("\n".join(materials), encoding="ascii")


def generate(directory, north=2.8, south=1.0):
    items = list(parts(north, south))
    if any(not s.footprint.is_valid or s.footprint.is_empty for s in items):
        raise ValueError("Invalid footprint")
    directory.mkdir(exist_ok=True, parents=True)
    (directory / "roof.svg").write_text(plan(items), encoding="utf-8")
    wavefront(items, directory)
    summary = {
        "unit": "m", "up": "Z", "roof": L.ROOF,
        "tops": {s.name: s.top for s in items if s.name in ("core_tank", "lift")},
        "beds": len(L.BEDS), "shrubs": sum(s.shrub for s in items),
        "highest_shrub": round(max(s.top for s in items if s.shrub), 3),
        "planters_area_m2": round(sum(p.area for p in L.BEDS), 3),
        "decks": len(L.DECKS), "benches": len(L.BENCHES), "path_width": L.WALK_WIDTH,
    }
    (directory / "summary.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="ascii")
    return summary


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--out", type=Path, default=Path("build"))
    cli.add_argument("--north", type=float, default=2.8, help="Core + water-tank height above terrace")
    cli.add_argument("--south", type=float, default=1.0, help="Lift room height above terrace")
    args = cli.parse_args()
    print(json.dumps(generate(args.out, args.north, args.south), indent=2))
