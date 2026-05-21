"""Earth rotation effects on launch performance."""

import math

from launch_parameters.constants import (
    EARTH_EQUATORIAL_RADIUS,
    EARTH_SIDEREAL_DAY,
)

# Eastward surface speed at the equator from Earth rotation (m/s).
EQUATORIAL_ROTATION_SPEED = (
    2.0 * math.pi * EARTH_EQUATORIAL_RADIUS / EARTH_SIDEREAL_DAY
)


def surface_rotation_speed(latitude_deg):
    """Eastward surface speed from Earth rotation at a given latitude (m/s)."""
    return EQUATORIAL_ROTATION_SPEED * math.cos(math.radians(latitude_deg))


def rotation_assist(latitude_deg, azimuth_deg):
    """Velocity assist from Earth rotation along the launch direction (m/s).

    Earth rotation is purely eastward, so only the component along the launch
    azimuth contributes to the orbital velocity. A due east launch receives
    the full assist, a polar launch receives none, and a westward launch is
    penalised.
    """
    speed = surface_rotation_speed(latitude_deg)
    return speed * math.sin(math.radians(azimuth_deg))
