"""Read selected Rhino layers as local, metre-based architectural profiles."""
import argparse
import json
from math import cos, radians, sin
from pathlib import Path

import rhino3dm as rh


def trace(curve):
    if curve.IsLinear(1e-6):
        return [curve.PointAtStart, curve.PointAtEnd]
    if curve.IsPolyline():
        ok, points = curve.TryGetPolyline()
        if ok:
            return list(points)
    a, b = curve.Domain.T0, curve.Domain.T1
    return [curve.PointAt(a + (b - a) * k / 32) for k in range(33)]


def profiles(g):
    if isinstance(g, rh.Curve):
        return [trace(g)]
    if isinstance(g, rh.Extrusion):
        base = [trace(g.Profile3d(i, 0.0)) for i in range(g.ProfileCount)]
        return base + [trace(g.Profile3d(0, 1.0))]
    if isinstance(g, rh.Brep):
        return [trace(edge) for edge in g.Edges]
    raise ValueError(f"Unsupported geometry on selected layer: {type(g).__name__}")


def extract(path, layers, origin, heading=0):
    doc = rh.File3dm.Read(str(path))
    if doc is None:
        raise ValueError("Cannot read 3DM")
    units = {rh.UnitSystem.Meters: 1, rh.UnitSystem.Millimeters: 0.001}
    if doc.Settings.ModelUnitSystem not in units:
        raise ValueError("Use a metre or millimetre model")
    scale = units[doc.Settings.ModelUnitSystem]
    ox, oy, oz = origin
    c, s = cos(radians(heading)), sin(radians(heading))

    def local(p):
        x, y, z = p.X - ox, p.Y - oy, p.Z - oz
        return [round(v * scale, 6) for v in (c*x + s*y, -s*x + c*y, z)]

    result = {}
    for i, obj in enumerate(doc.Objects):
        attr = obj.Attributes
        if attr.LayerIndex not in layers or attr.IsInstanceDefinitionObject:
            continue
        paths = [[local(p) for p in line] for line in profiles(obj.Geometry)]
        result[str(i)] = [attr.LayerIndex, paths]
    if not result:
        raise ValueError("No objects on selected layers")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    parser.add_argument("--layers", type=int, nargs="+", required=True)
    parser.add_argument("--origin", type=float, nargs=3, required=True)
    parser.add_argument("--heading", type=float, default=0)
    args = parser.parse_args()
    print(json.dumps(extract(args.model, args.layers, args.origin, args.heading),
                     allow_nan=False))
