"""Interplanetary Hohmann transfers and departure windows."""

import math

from launch_parameters.constants import SECONDS_PER_DAY, SUN_MU
from launch_parameters.physics.orbits import (
    circular_velocity,
    hohmann_transfer,
    vis_viva_velocity,
)


def synodic_period(period_1_s, period_2_s):
    """Time between repeated alignments of two orbits (s)."""
    rate = abs(1.0 / period_1_s - 1.0 / period_2_s)
    if rate == 0.0:
        raise ValueError("orbits with equal periods have no synodic period")
    return 1.0 / rate


def propagated_longitude(mean_longitude_deg, period_s, days_since_epoch):
    """Heliocentric longitude of a body on a circular orbit (degrees)."""
    period_days = period_s / SECONDS_PER_DAY
    return (
        mean_longitude_deg + 360.0 * days_since_epoch / period_days
    ) % 360.0


def transfer_phase_angle(origin_radius_m, target_radius_m, target_period_s):
    """Angle the target must lead the origin at departure (degrees).

    A positive value means the target is ahead of the origin in the direction
    of motion at the moment the transfer burn is performed.
    """
    transfer = hohmann_transfer(origin_radius_m, target_radius_m, SUN_MU)
    target_rate = 2.0 * math.pi / target_period_s
    lead = math.pi - target_rate * transfer["transfer_time"]
    return math.degrees(lead)


def next_transfer_window(current_phase_deg, required_phase_deg,
                         origin_period_s, target_period_s):
    """Wait time until the transfer phase angle recurs (s)."""
    rate = 360.0 / target_period_s - 360.0 / origin_period_s
    if rate == 0.0:
        raise ValueError("orbits with equal periods never realign")
    wait = (required_phase_deg - current_phase_deg) / rate
    return wait % synodic_period(origin_period_s, target_period_s)


def interplanetary_transfer(origin_radius_m, target_radius_m,
                            origin_period_s, target_period_s):
    """Hohmann transfer summary between two heliocentric circular orbits."""
    transfer = hohmann_transfer(origin_radius_m, target_radius_m, SUN_MU)
    origin_speed = circular_velocity(origin_radius_m, SUN_MU)
    departure_speed = vis_viva_velocity(
        origin_radius_m, transfer["semi_major_axis"], SUN_MU
    )
    hyperbolic_excess = abs(departure_speed - origin_speed)
    return {
        "departure_burn": transfer["burn_1"],
        "arrival_burn": transfer["burn_2"],
        "heliocentric_delta_v": transfer["total_delta_v"],
        "transfer_time": transfer["transfer_time"],
        "hyperbolic_excess_speed": hyperbolic_excess,
        "phase_angle": transfer_phase_angle(
            origin_radius_m, target_radius_m, target_period_s
        ),
        "synodic_period": synodic_period(origin_period_s, target_period_s),
    }


def departure_delta_v(hyperbolic_excess_speed, parking_radius_m, body_mu):
    """Delta-v from a circular parking orbit onto an escape hyperbola (m/s).

    The burn is performed deep in the gravity well, so the Oberth effect makes
    it far cheaper than the hyperbolic excess speed alone would suggest.
    """
    parking_speed = circular_velocity(parking_radius_m, body_mu)
    perigee_speed = math.sqrt(
        hyperbolic_excess_speed ** 2 + 2.0 * body_mu / parking_radius_m
    )
    return perigee_speed - parking_speed
