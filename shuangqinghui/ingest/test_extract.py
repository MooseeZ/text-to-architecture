"""All geometry here is synthetic. The temporary 3DM is discarded after testing."""
import tempfile
import unittest
from pathlib import Path

import rhino3dm as rh
from extract import extract, trace


class IngestTest(unittest.TestCase):
    def test_model(self):
        doc = rh.File3dm()
        doc.Settings.ModelUnitSystem = rh.UnitSystem.Millimeters
        keep = doc.Layers.AddLayer("study", (0, 0, 0, 255))
        skip = doc.Layers.AddLayer("guides", (0, 0, 0, 255))
        attr = rh.ObjectAttributes()
        attr.LayerIndex = keep
        origin = (1000, 2000, 500)
        points = [rh.Point3d(x, y, 500) for x, y in
                  [(1000, 2000), (1000, 6000), (-1000, 6000), (-1000, 2000)]]
        outline = rh.PolylineCurve(points + points[:1])
        doc.Objects.AddCurve(rh.LineCurve(*points[:2]), attr)
        doc.Objects.AddExtrusion(rh.Extrusion.Create(outline, 3000, True), attr)
        attr.LayerIndex = skip
        doc.Objects.AddCurve(outline, attr)
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "fixture.3dm"
            self.assertTrue(doc.Write(str(path), 8))
            records = extract(path, [keep], origin, heading=90)
            self.assertEqual(len(records), 2)
            self.assertEqual(records["0"], [keep, [[[0, 0, 0], [4, 0, 0]]]])
            base, roof = records["1"][1]
            self.assertEqual(len(base), 5)
            self.assertEqual(base[0], base[-1])
            self.assertIn([4, 2, 0], base)
            self.assertIn([4, 2, 3], roof)
            with self.assertRaises(ValueError):
                extract(path, [999], origin)

    def test_round_curve(self):
        circle = rh.Circle(2.0).ToNurbsCurve()
        points = trace(circle)
        self.assertEqual(len(points), 33)
        self.assertAlmostEqual(points[0].X, points[-1].X)


if __name__ == "__main__":
    unittest.main()
