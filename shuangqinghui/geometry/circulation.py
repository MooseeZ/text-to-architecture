"""T01/T02 centreline profiles. Distances are horizontal projections in metres."""
from math import pi
import json

B1, B2 = -5.0, -8.5
ENTRY = 3.60
STRAIGHT = ENTRY + 6.60
RADIUS = 8.40
END = STRAIGHT + pi * RADIUS
BEND_Z = B1 - ENTRY * .075 - (STRAIGHT - ENTRY) * .15
# Linear reduction of grade to zero. Last 0.24 m drops at half the main grade.
EASE_DROP = .24
GRADE = (BEND_Z - B2 + EASE_DROP) / (pi * RADIUS)
EASE_START = END - 2 * EASE_DROP / GRADE


def elevation(distance):
    if not 0 <= distance <= END:
        raise ValueError(f"Station outside [0, {END}]")
    if distance <= ENTRY:
        return B1 - distance * .075
    if distance <= STRAIGHT:
        return B1 - ENTRY * .075 - (distance - ENTRY) * .15
    if distance <= EASE_START:
        return BEND_Z - (distance - STRAIGHT) * GRADE
    remaining = (END - distance) / (END - EASE_START)
    return B2 + EASE_DROP * remaining**2


def stairs(start=-2.5, end=B2, flights=3, rises=13, going=.30, landing=1.85):
    """Straight, equal flights. Top tread of each flight belongs to its landing."""
    if not (isinstance(flights, int) and isinstance(rises, int)
            and flights >= 1 and rises >= 2 and going > 0 and landing >= 0 and start > end):
        raise ValueError("Expected descending flights, positive count and going")
    fall = (start - end) / flights
    run = going * (rises - 1)
    return {
        "riser_mm": round(1000 * fall / rises, 4),
        "rises_per_flight": rises,
        "levels_m": [round(start - i * fall, 5) for i in range(flights+1)],
        "flight_run_m": round(run, 4),
        "total_run_m": round(run * flights + landing * (flights - 1), 4),
    }


def report():
    stations = [0, ENTRY, STRAIGHT, STRAIGHT + pi*RADIUS/2, EASE_START, END]
    return {
        "west_stair": stairs(),
        "upper_stair": stairs(start=0, end=-2.50, flights=1, rises=16, going=4.90 / 15),
        "roof_stair_down": stairs(start=20, end=16.8, flights=2, rises=10, landing=1.5),
        "ramp_station_and_level_m": [[round(d, 4), round(elevation(d), 4)] for d in stations],
        "bend_main_grade_percent": round(100 * GRADE, 2),
        "inner_lane_grade_percent_at_r6_65": round(100 * GRADE * RADIUS / 6.65, 2),
        "ease_length_m": round(END - EASE_START, 4),
        "scope": "Geometry only. Clearances, traffic paths and structure are unresolved.",
    }


if __name__ == "__main__":
    print(json.dumps(report(), indent=2))
