"""Tests for the launch azimuth module."""

import unittest

from launch_parameters.physics.azimuth import (
    descending_azimuth,
    inertial_azimuth,
    is_inclination_reachable,
    minimum_inclination,
    rotation_corrected_azimuth,
)


class TestAzimuth(unittest.TestCase):

    def test_iss_azimuth_from_kennedy(self):
        azimuth = inertial_azimuth(51.6, 28.5729)
        self.assertAlmostEqual(azimuth, 45.0, delta=2.0)

    def test_polar_orbit_launches_north(self):
        self.assertAlmostEqual(inertial_azimuth(90.0, 28.5), 0.0, delta=1e-6)

    def test_minimum_inclination_equals_latitude(self):
        self.assertEqual(minimum_inclination(28.5), 28.5)

    def test_unreachable_inclination_raises(self):
        with self.assertRaises(ValueError):
            inertial_azimuth(20.0, 45.0)

    def test_reachable_range(self):
        self.assertTrue(is_inclination_reachable(51.6, 28.5))
        self.assertFalse(is_inclination_reachable(10.0, 45.0))

    def test_descending_azimuth_mirrors_ascending(self):
        ascending = inertial_azimuth(51.6, 28.5729)
        self.assertAlmostEqual(
            descending_azimuth(51.6, 28.5729), 180.0 - ascending, delta=1e-6
        )

    def test_rotation_correction_stays_in_quadrant(self):
        corrected = rotation_corrected_azimuth(51.6, 28.5729, 7800.0, 408.0)
        self.assertTrue(0.0 <= corrected <= 90.0)


if __name__ == "__main__":
    unittest.main()
