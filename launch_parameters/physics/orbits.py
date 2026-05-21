"""Two body orbital mechanics for circular and transfer orbits."""

import math

from launch_parameters.constants import (
    EARTH_EQUATORIAL_RADIUS,
    EARTH_MU,
    EARTH_SIDEREAL_DAY,
)


def orbital_radius(altitude_m, body_radius=EARTH_EQUATORIAL_RADIUS):
    """Orbital radius from an altitude above the body surface (m)."""
    return body_radius + altitude_m


def circular_velocity(radius_m, mu=EARTH_MU):
    """Speed of a circular orbit at a given orbital radius (m/s)."""
    if radius_m <= 0:
        raise ValueError("orbital radius must be positive")
    return math.sqrt(mu / radius_m)


def orbital_period(semi_major_axis_m, mu=EARTH_MU):
    """Orbital period for a given semi-major axis (s)."""
    return 2.0 * math.pi * math.sqrt(semi_major_axis_m ** 3 / mu)


def escape_velocity(radius_m, mu=EARTH_MU):
    """Escape velocity at a given radius (m/s)."""
    return math.sqrt(2.0 * mu / radius_m)


def vis_viva_velocity(radius_m, semi_major_axis_m, mu=EARTH_MU):
    """Orbital speed at a radius on an orbit of a given semi-major axis (m/s)."""
    return math.sqrt(mu * (2.0 / radius_m - 1.0 / semi_major_axis_m))


def specific_orbital_energy(semi_major_axis_m, mu=EARTH_MU):
    """Specific orbital energy for a given semi-major axis (J/kg)."""
    return -mu / (2.0 * semi_major_axis_m)


def geostationary_radius(mu=EARTH_MU, rotation_period=EARTH_SIDEREAL_DAY):
    """Orbital radius of a geostationary orbit (m)."""
    return (mu * rotation_period ** 2 / (4.0 * math.pi ** 2)) ** (1.0 / 3.0)


def hohmann_transfer(radius_1_m, radius_2_m, mu=EARTH_MU):
    """Two burn Hohmann transfer between coplanar circular orbits.

    Returns the two burns, the total delta-v, the transfer time, and the
    transfer orbit semi-major axis. Works for raising or lowering an orbit.
    """
    if radius_1_m <= 0 or radius_2_m <= 0:
        raise ValueError("orbital radii must be positive")
    a_transfer = (radius_1_m + radius_2_m) / 2.0
    speed_1 = circular_velocity(radius_1_m, mu)
    speed_2 = circular_velocity(radius_2_m, mu)
    speed_at_1 = vis_viva_velocity(radius_1_m, a_transfer, mu)
    speed_at_2 = vis_viva_velocity(radius_2_m, a_transfer, mu)
    burn_1 = abs(speed_at_1 - speed_1)
    burn_2 = abs(speed_2 - speed_at_2)
    transfer_time = math.pi * math.sqrt(a_transfer ** 3 / mu)
    return {
        "burn_1": burn_1,
        "burn_2": burn_2,
        "total_delta_v": burn_1 + burn_2,
        "transfer_time": transfer_time,
        "semi_major_axis": a_transfer,
    }
