"""Tests for the scenario model and solver."""

import unittest
from datetime import datetime, timezone

from launch_parameters.scenario import (
    LaunchScenario,
    LaunchSite,
    OrbitTarget,
    PlanetaryTarget,
    solve,
)
from launch_parameters.validation import ValidationError


def _kennedy():
    return LaunchSite("Kennedy Space Center", 28.5729, -80.6490, 3.0)


class TestScenario(unittest.TestCase):

    def test_orbit_scenario_delta_v_is_reasonable(self):
        scenario = LaunchScenario(
            site=_kennedy(),
            payload_mass=5000.0,
            target=OrbitTarget(altitude=400_000.0, inclination=51.6),
            launch_epoch=datetime(2025, 10, 1, tzinfo=timezone.utc),
        )
        result = solve(scenario)
        self.assertTrue(9000.0 <= result.total_delta_v <= 11000.0)
        self.assertGreater(result.propellant["propellant_mass"], 0.0)
        self.assertGreater(
            result.propellant["gross_liftoff_mass"],
            result.propellant["propellant_mass"],
        )
        self.assertTrue(40.0 <= result.launch_azimuth <= 50.0)
        self.assertEqual(len(result.launch_windows), 4)

    def test_planetary_scenario_returns_transfer(self):
        scenario = LaunchScenario(
            site=LaunchSite("Guiana Space Centre", 5.236, -52.768, 10.0),
            payload_mass=1200.0,
            target=PlanetaryTarget(planet="Mars"),
            launch_epoch=datetime(2025, 10, 1, tzinfo=timezone.utc),
        )
        result = solve(scenario)
        self.assertIsNotNone(result.interplanetary)
        self.assertGreater(result.total_delta_v, 11000.0)
        self.assertEqual(len(result.launch_windows), 1)

    def test_unreachable_inclination_is_rejected(self):
        scenario = LaunchScenario(
            site=_kennedy(),
            payload_mass=5000.0,
            target=OrbitTarget(altitude=400_000.0, inclination=10.0),
        )
        with self.assertRaises(ValidationError):
            solve(scenario)

    def test_negative_payload_is_rejected(self):
        scenario = LaunchScenario(
            site=_kennedy(),
            payload_mass=-100.0,
            target=OrbitTarget(altitude=400_000.0, inclination=51.6),
        )
        with self.assertRaises(ValidationError):
            solve(scenario)


if __name__ == "__main__":
    unittest.main()
