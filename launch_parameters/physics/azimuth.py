"""Launch azimuth from a target inclination and the launch latitude."""

import math


def _clamp(value, low, high):
    return max(low, min(high, value))


def minimum_inclination(latitude_deg):
    """Lowest inclination reachable from a latitude without a plane change."""
    return abs(latitude_deg)


def is_inclination_reachable(inclination_deg, latitude_deg):
    """True when an inclination is reachable from a latitude with a direct launch."""
    lower = abs(latitude_deg)
    return lower <= inclination_deg <= 180.0 - lower


def inertial_azimuth(inclination_deg, latitude_deg):
    """Launch azimuth clockwise from north, ignoring Earth rotation (degrees).

    Uses the spherical relation sin(azimuth) = cos(inclination) / cos(latitude).
    The result is the ascending node launch direction normalised to 0..360.
    """
    if not is_inclination_reachable(inclination_deg, latitude_deg):
        raise ValueError(
            "inclination %.2f deg is not reachable from latitude %.2f deg"
            % (inclination_deg, latitude_deg)
        )
    ratio = math.cos(math.radians(inclination_deg)) / math.cos(
        math.radians(latitude_deg)
    )
    azimuth = math.degrees(math.asin(_clamp(ratio, -1.0, 1.0)))
    return azimuth % 360.0


def descending_azimuth(inclination_deg, latitude_deg):
    """Azimuth of the descending node launch opportunity (degrees)."""
    return (180.0 - inertial_azimuth(inclination_deg, latitude_deg)) % 360.0


def rotation_corrected_azimuth(inclination_deg, latitude_deg, orbital_speed,
                               rotation_speed):
    """Flight azimuth corrected for the eastward velocity from Earth rotation.

    The vehicle already carries the eastward surface speed, so it steers along
    a slightly different heading than the inertial azimuth. orbital_speed is
    the target inertial speed and rotation_speed is the eastward surface speed
    at the launch latitude.
    """
    azimuth = math.radians(inertial_azimuth(inclination_deg, latitude_deg))
    east = orbital_speed * math.sin(azimuth) - rotation_speed
    north = orbital_speed * math.cos(azimuth)
    return math.degrees(math.atan2(east, north)) % 360.0
