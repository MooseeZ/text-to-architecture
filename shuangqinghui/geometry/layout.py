"""Roof study, AK edition. Local plan axes are east (x), north (y), up (z), in metres."""
from dataclasses import dataclass
from math import cos, sin, pi

import shapely as geo
from shapely import Point, Polygon, LineString, box

ROOF = 20.0
SOIL = ROOF + 0.348
PARAPET = 1.2
WALK_WIDTH = 2.24
OUTLINE = Polygon([(24.9, 8.1), (24.9, 59.1), (75.9, 59.1), (75.9, 16.5), (67.5, 8.1)])
ATRIUM = Polygon([(41.656, 42.35), (59.15, 42.35), (59.15, 24.844), (41.494, 25.006)])
CORE = box(58.5, 50.1, 67.5, 59.1)
WATER = box(67.3, 41.7, 75.9, 59.1)
LIFT = box(39.45, 8.10, 42.30, 17.1)
NORTH = CORE | WATER
INNER = OUTLINE.buffer(-0.24, join_style="mitre")
RIM = OUTLINE - INNER - NORTH - LIFT
TERRACE = INNER - NORTH - LIFT - ATRIUM


def smooth(poly, r):
    return poly.buffer(-r, join_style="mitre").buffer(r, quad_segs=8)


def rounded(x0, y0, x1, y1, r):
    return smooth(box(x0, y0, x1, y1), r)


# Bed 10 follows the diagonal corner of the building.
BEDS = [
    rounded(26.70, 54.48, 41.60, 57.43, 1.18),
    rounded(44.00, 54.48, 56.45, 57.43, 1.18),
    rounded(26.70, 36.80, 30.14, 51.80, 1.30),
    rounded(26.70, 20.44, 30.14, 34.10, 1.30),
    rounded(26.70, 10.03, 30.14, 17.68, 1.30),
    rounded(32.60, 36.80, 37.72, 48.94, 1.45),
    rounded(32.60, 20.44, 37.72, 34.10, 1.45),
    rounded(32.60, 10.03, 37.72, 13.32, 1.28),
    rounded(44.42, 10.03, 54.30, 13.34, 1.28),
    smooth(Polygon([(56.75, 10.03), (66.35, 10.03), (74.12, 17.8), (74.12, 23.14),
                    (70.92, 23.14), (70.92, 19.25), (65.03, 13.34), (56.75, 13.34)]), 1.30),
    rounded(70.92, 25.56, 74.12, 39.62, 1.34),
    rounded(62.94, 25.56, 68.44, 39.62, 1.42),
    smooth(Polygon([(62.94, 17.45), (64.05, 17.45), (68.44, 21.84),
                    (68.44, 23.14), (62.94, 23.14)]), 0.8),
    rounded(44.42, 16.84, 60.46, 21.22, 1.45),
    rounded(43.80, 45.96, 55.94, 49.26, 1.28),
]
DECKS = [
    rounded(32.6, 15.22, 37.72, 18.65, 0.48),
    rounded(32.6, 49.65, 37.72, 52.88, 0.48),
    rounded(56.98, 45.96, 65.36, 49.25, 0.54),
]
AXIS = rounded(39.58, 23.02, 61.04, 44.12, 2.02)
WALK = AXIS.buffer(WALK_WIDTH / 2, quad_segs=8) - AXIS.buffer(-WALK_WIDTH / 2)
SEATS = [
    (33.64, 50.21, 36.68, 50.21), (33.64, 18.03, 36.68, 18.03),
    (58.11, 48.63, 60.89, 48.63), (61.46, 48.63, 64.24, 48.63),
    (38.05, 39.8, 38.05, 42.5), (38.05, 25.4, 38.05, 28.1),
    (62.6, 28.84, 62.6, 31.54), (62.6, 34.08, 62.6, 36.78),
    (51.14, 21.55, 53.84, 21.55), (47.2, 45.61, 49.9, 45.61),
]
BENCHES = [LineString([(x, y), (u, v)]).buffer(.244, cap_style="flat")
           for x, y, u, v in SEATS]

# Centre and spread of each planting group. Indices are stable across re-runs.
PATCHES = [
    (28.66, 55.95, 1.28), (33.29, 55.82, 1.16), (39.15, 55.97, 1.34),
    (46.38, 55.98, 1.32), (50.47, 55.84, 1.02), (54.52, 55.95, 1.33),
    (28.36, 49.70, 1.40), (28.52, 44.67, 1.21), (28.33, 39.13, 1.43),
    (28.45, 31.93, 1.46), (28.32, 27.07, 1.18), (28.45, 22.58, 1.37),
    (28.45, 15.64, 1.35), (28.37, 12.05, 1.24), (35.11, 46.36, 1.72),
    (34.78, 39.73, 1.62), (35.36, 31.20, 1.74), (34.93, 23.27, 1.58),
    (35.12, 11.67, 1.34), (46.68, 11.75, 1.25), (52.16, 11.67, 1.26),
    (59.12, 11.66, 1.27), (65.76, 11.79, 1.32), (69.53, 15.27, 1.17),
    (72.53, 20.56, 1.28), (72.47, 27.60, 1.34), (72.56, 32.49, 1.16),
    (72.43, 37.57, 1.30), (65.73, 36.88, 1.74), (65.55, 28.29, 1.63),
    (64.92, 21.27, 1.38), (47.07, 19.08, 1.43), (57.98, 19.08, 1.59),
    (45.76, 47.58, 1.20), (53.99, 47.58, 1.20),
]
# Local offsets, radii, angle, height from planting soil
PATTERN = [
    (-1.04, -.15, .64, .49, .11, .45), (-.27, .29, .78, .56, -.32, .61),
    (.65, -.21, .67, .48, .34, .49), (1.25, .26, .51, .38, -.51, .36),
    (-.87, .92, .62, .50, .52, .42), (.19, -.96, .72, .47, -.45, .51),
]
TONES = [
    ("leaf", "sage", "olive", "sage", "leaf", "olive"),
    ("sage", "olive", "leaf", "sage", "olive", "sage"),
    ("olive", "sage", "sage", "leaf", "sage", "leaf"),
]


@dataclass(frozen=True)
class Shrub:
    x: float
    y: float
    rx: float
    ry: float
    yaw: float
    height: float
    material: str

    def outline(self, phase):
        points = []
        for j in range(24):
            a = j * pi / 12
            r = .98 + .04 * cos(3*a + phase) + .02 * sin(5*a - phase)
            u, v = self.rx * cos(a) * r, self.ry * sin(a) * r
            points.append((self.x + u*cos(self.yaw) - v*sin(self.yaw),
                           self.y + u*sin(self.yaw) + v*cos(self.yaw)))
        return Polygon(points)


def shrubs():
    for n, (x, y, spread) in enumerate(PATCHES):
        bed = next(i for i, b in enumerate(BEDS) if b.contains(Point(x, y)))
        vertical = bed in (2, 3, 4, 5, 6, 10, 11) or n == 24
        direction = pi/2 if vertical else pi/4 if n == 23 else 0
        a = direction + .1*sin(n*1.3) + (pi if n % 2 else 0)
        size = 6 if spread > 1.5 else 3 if spread < 1.2 else 4
        for j, (u, v, rx, ry, spin, h) in enumerate(PATTERN[:size]):
            u *= spread / 1.39
            v *= 1 if n % 3 else -1
            xx, yy = x + cos(a)*u - sin(a)*v, y + sin(a)*u + cos(a)*v
            k = 1 + .06*sin(n*1.65 + j*1.8)
            yaw = a + spin + .17*sin(n*.6 + j*1.2)
            height = round(h + .025*sin(3*j + .7*n), 3)
            dims = [round(t, 5) for t in (xx, yy, rx*k, ry*k, yaw, height)]
            plant = Shrub(*dims, TONES[n % 3][j])
            if not BEDS[bed].buffer(-.15).contains(plant.outline(n)):
                raise ValueError(f"Shrub spills over bed {bed + 1}")
            yield plant
