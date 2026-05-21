"""Tests for the Earth rotation module."""

import unittest

from launch_parameters.physics.earth import (
    EQUATORIAL_ROTATION_SPEED,
    rotation_assist,
    surface_rotation_speed,
)


class TestEarthRotation(unittest.TestCase):

    def test_equatorial_speed_is_about_465(self):
        self.assertAlmostEqual(EQUATORIAL_ROTATION_SPEED, 465.1, delta=1.0)

    def test_surface_speed_drops_with_latitude(self):
        self.assertAlmostEqual(surface_rotation_speed(0.0), 465.1, delta=1.0)
        self.assertAlmostEqual(surface_rotation_speed(60.0), 232.5, delta=1.0)
        self.assertAlmostEqual(surface_rotation_speed(90.0), 0.0, delta=1e-6)

    def test_assist_is_full_for_due_east_launch(self):
        speed = surface_rotation_speed(0.0)
        self.assertAlmostEqual(rotation_assist(0.0, 90.0), speed, delta=1e-6)

    def test_assist_is_zero_for_polar_launch(self):
        self.assertAlmostEqual(rotation_assist(28.5, 0.0), 0.0, delta=1e-6)

    def test_assist_is_negative_for_westward_launch(self):
        self.assertLess(rotation_assist(0.0, 270.0), 0.0)


if __name__ == "__main__":
    unittest.main()
