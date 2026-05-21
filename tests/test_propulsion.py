"""Tests for the propulsion and staging module."""

import unittest

from launch_parameters.physics.propulsion import (
    InfeasibleVehicle,
    mass_ratio,
    propellant_estimate,
)


class TestPropulsion(unittest.TestCase):

    def test_mass_ratio_grows_with_delta_v(self):
        low = mass_ratio(3000.0, 330.0)
        high = mass_ratio(6000.0, 330.0)
        self.assertGreater(high, low)
        self.assertGreater(low, 1.0)

    def test_two_stage_vehicle_is_feasible(self):
        result = propellant_estimate(
            9600.0, 330.0, 5000.0, structural_ratio=0.08, stages=2
        )
        self.assertGreater(result["propellant_mass"], 0.0)
        self.assertGreater(
            result["gross_liftoff_mass"], result["propellant_mass"]
        )
        self.assertEqual(len(result["stage_breakdown"]), 2)

    def test_single_stage_to_orbit_is_infeasible(self):
        with self.assertRaises(InfeasibleVehicle):
            propellant_estimate(
                9600.0, 330.0, 5000.0, structural_ratio=0.08, stages=1
            )

    def test_gross_mass_covers_payload_and_propellant(self):
        result = propellant_estimate(
            9600.0, 330.0, 5000.0, structural_ratio=0.08, stages=3
        )
        gross = result["gross_liftoff_mass"]
        self.assertGreater(gross, 5000.0 + result["propellant_mass"])

    def test_stage_numbers_are_ordered(self):
        result = propellant_estimate(9000.0, 330.0, 3000.0, stages=3)
        numbers = [stage["stage"] for stage in result["stage_breakdown"]]
        self.assertEqual(numbers, [1, 2, 3])


if __name__ == "__main__":
    unittest.main()
