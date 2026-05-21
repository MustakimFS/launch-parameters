"""Tests for the orbital mechanics module."""

import unittest

from launch_parameters.constants import EARTH_EQUATORIAL_RADIUS
from launch_parameters.physics.orbits import (
    circular_velocity,
    escape_velocity,
    geostationary_radius,
    hohmann_transfer,
    orbital_period,
    orbital_radius,
)


class TestOrbits(unittest.TestCase):

    def test_low_orbit_velocity(self):
        radius = orbital_radius(400_000.0)
        self.assertAlmostEqual(circular_velocity(radius), 7670.0, delta=20.0)

    def test_escape_velocity_at_surface(self):
        self.assertAlmostEqual(
            escape_velocity(EARTH_EQUATORIAL_RADIUS), 11180.0, delta=30.0
        )

    def test_geostationary_radius(self):
        self.assertAlmostEqual(geostationary_radius(), 4.2164e7, delta=2.0e4)

    def test_geostationary_period_matches_a_day(self):
        radius = geostationary_radius()
        self.assertAlmostEqual(orbital_period(radius), 86164.0, delta=5.0)

    def test_hohmann_transfer_raises_orbit(self):
        low = orbital_radius(200_000.0)
        high = geostationary_radius()
        transfer = hohmann_transfer(low, high)
        self.assertAlmostEqual(transfer["total_delta_v"], 3900.0, delta=150.0)
        self.assertGreater(transfer["transfer_time"], 0.0)
        self.assertGreater(transfer["burn_1"], 0.0)
        self.assertGreater(transfer["burn_2"], 0.0)


if __name__ == "__main__":
    unittest.main()
