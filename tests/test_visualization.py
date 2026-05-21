"""Tests for the chart rendering module."""

import os
import tempfile
import unittest
from datetime import datetime, timezone

from launch_parameters.scenario import (
    LaunchScenario,
    LaunchSite,
    OrbitTarget,
    PlanetaryTarget,
    solve,
)
from launch_parameters.visualization import render_charts


class TestVisualization(unittest.TestCase):

    def test_render_charts_for_orbit_scenario(self):
        result = solve(LaunchScenario(
            site=LaunchSite("Kennedy Space Center", 28.5729, -80.6490, 3.0),
            payload_mass=5000.0,
            target=OrbitTarget(altitude=400_000.0, inclination=51.6),
            launch_epoch=datetime(2025, 10, 1, tzinfo=timezone.utc),
        ))
        with tempfile.TemporaryDirectory() as folder:
            written = render_charts(result, folder)
            self.assertEqual(len(written), 4)
            for path in written:
                self.assertTrue(os.path.exists(path))
                self.assertGreater(os.path.getsize(path), 0)

    def test_render_charts_for_interplanetary_scenario(self):
        result = solve(LaunchScenario(
            site=LaunchSite("Guiana Space Centre", 5.236, -52.768, 10.0),
            payload_mass=1200.0,
            target=PlanetaryTarget(planet="Mars"),
            launch_epoch=datetime(2025, 10, 1, tzinfo=timezone.utc),
        ))
        with tempfile.TemporaryDirectory() as folder:
            written = render_charts(result, folder)
            self.assertEqual(len(written), 4)
            for path in written:
                self.assertTrue(os.path.exists(path))


if __name__ == "__main__":
    unittest.main()
