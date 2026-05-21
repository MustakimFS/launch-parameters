"""Launch window timing for Earth orbits."""

import math
from datetime import timedelta, timezone

from launch_parameters.constants import J2000_EPOCH_JD

# Degrees of Earth rotation relative to the stars per day of universal time.
EARTH_ROTATION_DEG_PER_DAY = 360.985_647_366_29


def julian_date(moment):
    """Julian date for a UTC datetime."""
    if moment.tzinfo is not None:
        moment = moment.astimezone(timezone.utc).replace(tzinfo=None)
    year, month, day = moment.year, moment.month, moment.day
    if month <= 2:
        year -= 1
        month += 12
    century = year // 100
    gregorian = 2 - century + century // 4
    day_fraction = (
        moment.hour
        + moment.minute / 60.0
        + moment.second / 3600.0
        + moment.microsecond / 3.6e9
    ) / 24.0
    return (
        math.floor(365.25 * (year + 4716))
        + math.floor(30.6001 * (month + 1))
        + day
        + gregorian
        - 1524.5
        + day_fraction
    )


def greenwich_sidereal_time(moment):
    """Greenwich mean sidereal time for a UTC datetime (degrees)."""
    days = julian_date(moment) - J2000_EPOCH_JD
    centuries = days / 36525.0
    angle = (
        280.460_618_37
        + EARTH_ROTATION_DEG_PER_DAY * days
        + 0.000_387_933 * centuries ** 2
        - centuries ** 3 / 38_710_000.0
    )
    return angle % 360.0


def local_sidereal_time(moment, longitude_deg):
    """Local mean sidereal time at a longitude (degrees)."""
    return (greenwich_sidereal_time(moment) + longitude_deg) % 360.0


def earth_orbit_launch_windows(start, latitude_deg, longitude_deg,
                               inclination_deg, raan_deg=0.0, count=4):
    """Times when the launch site crosses a target orbital plane.

    The orbital plane is defined by an inclination and a right ascension of
    the ascending node. The site lies in the plane when its local sidereal
    time reaches the right ascension of the ascending or descending crossing.
    Returns a list of dicts holding the window time and the crossing type.
    """
    sin_lat = math.sin(math.radians(latitude_deg))
    sin_inc = math.sin(math.radians(inclination_deg))
    if sin_inc == 0.0 or abs(sin_lat / sin_inc) > 1.0:
        raise ValueError(
            "inclination %.2f deg cannot be reached from latitude %.2f deg"
            % (inclination_deg, latitude_deg)
        )
    offset = math.degrees(math.asin(sin_lat / sin_inc))
    crossings = [
        ("ascending", (raan_deg + offset) % 360.0),
        ("descending", (raan_deg + 180.0 - offset) % 360.0),
    ]
    current = local_sidereal_time(start, longitude_deg)
    windows = []
    for crossing, target in crossings:
        gap = (target - current) % 360.0
        for cycle in range(math.ceil(count / 2) + 1):
            wait_degrees = gap + 360.0 * cycle
            moment = start + timedelta(
                days=wait_degrees / EARTH_ROTATION_DEG_PER_DAY
            )
            windows.append({"time": moment, "crossing": crossing})
    windows.sort(key=lambda item: item["time"])
    return windows[:count]
