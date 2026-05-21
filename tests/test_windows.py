"""Tests for the launch window timing module."""

import unittest
from datetime import datetime, timezone

from launch_parameters.physics.windows import (
    earth_orbit_launch_windows,
    greenwich_sidereal_time,
    julian_date,
)


class TestWindows(unittest.TestCase):

    def test_julian_date_of_j2000(self):
        moment = datetime(2000, 1, 1, 12, 0, 0, tzinfo=timezone.utc)
        self.assertAlmostEqual(julian_date(moment), 2451545.0, delta=1e-6)

    def test_sidereal_time_in_range(self):
        moment = datetime(2025, 6, 1, 0, 0, 0, tzinfo=timezone.utc)
        angle = greenwich_sidereal_time(moment)
        self.assertTrue(0.0 <= angle < 360.0)

    def test_launch_windows_are_in_the_future(self):
        start = datetime(2025, 6, 1, 0, 0, 0, tzinfo=timezone.utc)
        windows = earth_orbit_launch_windows(
            start, 28.5729, -80.6490, 51.6, raan_deg=120.0
        )
        self.assertEqual(len(windows), 4)
        for window in windows:
            self.assertGreaterEqual(window["time"], start)

    def test_unreachable_inclination_raises(self):
        start = datetime(2025, 6, 1, tzinfo=timezone.utc)
        with self.assertRaises(ValueError):
            earth_orbit_launch_windows(start, 60.0, 0.0, 20.0)


if __name__ == "__main__":
    unittest.main()
