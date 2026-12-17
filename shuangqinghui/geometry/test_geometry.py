from collections import Counter
import json
import math
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from xml.etree import ElementTree

import circulation as C
import layout as L
import roof


class TerraceTest(unittest.TestCase):
    def test_layout(self):
        self.assertEqual((len(L.BEDS), len(L.BENCHES), len(L.DECKS)), (15, 10, 3))
        surfaces = L.BEDS + L.DECKS + [L.WALK]
        for index, poly in enumerate(surfaces):
            self.assertTrue(L.TERRACE.contains(poly))
            self.assertTrue(all(poly.distance(other) > .15 for other in surfaces[:index]))
        for seat in L.BENCHES:
            self.assertTrue(seat.disjoint(L.WALK))
            self.assertTrue(all(seat.disjoint(b) for b in L.BEDS))

    def test_shrub_clearances(self):
        shrubs = [s for s in roof.parts() if s.shrub]
        self.assertEqual(len(shrubs), 149)
        for s in shrubs:
            self.assertLess(s.top, L.ROOF + L.PARAPET)
            self.assertTrue(any(b.buffer(-.15).contains(s.footprint) for b in L.BEDS))
        self.assertAlmostEqual(max(s.top for s in shrubs), 20.983)

    def test_closed_mesh_and_winding(self):
        for part in roof.parts():
            edges = Counter()
            for a, b, c in roof.triangles(part):
                self.assertEqual(len({a, b, c}), 3)
                edges.update([(a, b), (b, c), (c, a)])
            self.assertTrue(edges)
            self.assertTrue(all(n == 1 and edges[v, u] == 1
                                for (u, v), n in edges.items()), part.name)

    def test_export_and_edit(self):
        with TemporaryDirectory() as temp:
            directory = Path(temp)
            roof.generate(directory, north=3.1)
            data = json.loads((directory / "summary.json").read_text())
            self.assertEqual(data["tops"], {"core_tank": 23.1, "lift": 21.0})
            plan = ElementTree.parse(directory / "roof.svg")
            self.assertIn("+23.100", "".join(plan.getroot().itertext()))
            obj = (directory / "roof.obj").read_text()
            self.assertIn("23.10000000", obj)
            self.assertEqual(obj.count("\no shrub_"), 149)
            self.assertTrue((directory / "roof.mtl").is_file())


class ProfileTest(unittest.TestCase):
    def test_stairs(self):
        west = C.stairs()
        self.assertEqual(west["levels_m"], [-2.5, -4.5, -6.5, -8.5])
        self.assertEqual(west["total_run_m"], 14.5)
        self.assertAlmostEqual(west["riser_mm"], 153.8462)
        self.assertEqual(C.report()["upper_stair"]["riser_mm"], 156.25)

    def test_ramp(self):
        stations = [0, C.ENTRY, C.STRAIGHT, C.STRAIGHT + math.pi*C.RADIUS/2, C.EASE_START, C.END]
        for d, expected in zip(stations, [-5, -5.27, -6.26, -7.5, -8.26, -8.5]):
            self.assertAlmostEqual(C.elevation(d), expected)
        h = 1e-5
        self.assertAlmostEqual((C.elevation(C.END) - C.elevation(C.END-h)) / h, 0, places=6)
        with self.assertRaises(ValueError):
            C.elevation(C.END + 1)


if __name__ == "__main__":
    unittest.main()
