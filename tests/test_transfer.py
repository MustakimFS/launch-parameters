"""Tests for the interplanetary transfer module."""

import unittest

from launch_parameters.constants import EARTH_MU
from launch_parameters.data.loaders import get_planet
from launch_parameters.physics.orbits import orbital_radius
from launch_parameters.physics.transfer import (
    departure_delta_v,
    interplanetary_transfer,
    next_transfer_window,
    propagated_longitude,
    synodic_period,
)


class TestTransfer(unittest.TestCase):

    def test_earth_mars_synodic_period(self):
        earth = get_planet("Earth")
        mars = get_planet("Mars")
        days = synodic_period(
            earth["orbital_period"], mars["orbital_period"]
        ) / 86400.0
        self.assertAlmostEqual(days, 780.0, delta=15.0)

    def test_earth_mars_transfer(self):
        earth = get_planet("Earth")
        mars = get_planet("Mars")
        transfer = interplanetary_transfer(
            earth["orbital_radius"], mars["orbital_radius"],
            earth["orbital_period"], mars["orbital_period"],
        )
        self.assertAlmostEqual(
            transfer["heliocentric_delta_v"], 5600.0, delta=400.0
        )
        days = transfer["transfer_time"] / 86400.0
        self.assertAlmostEqual(days, 259.0, delta=10.0)
        self.assertGreater(transfer["hyperbolic_excess_speed"], 0.0)

    def test_departure_delta_v_is_modest(self):
        parking = orbital_radius(200_000.0)
        burn = departure_delta_v(2900.0, parking, EARTH_MU)
        self.assertGreater(burn, 0.0)
        self.assertLess(burn, 5000.0)

    def test_propagated_longitude_wraps(self):
        longitude = propagated_longitude(100.0, 31_558_150.0, 365.25)
        self.assertTrue(0.0 <= longitude < 360.0)

    def test_next_window_within_synodic_period(self):
        earth = get_planet("Earth")
        mars = get_planet("Mars")
        period = synodic_period(
            earth["orbital_period"], mars["orbital_period"]
        )
        wait = next_transfer_window(
            10.0, 44.0, earth["orbital_period"], mars["orbital_period"]
        )
        self.assertTrue(0.0 <= wait < period)


if __name__ == "__main__":
    unittest.main()
