"""Tests for the input validation module."""

import unittest

from launch_parameters.validation import (
    ValidationError,
    validate_altitude,
    validate_inclination,
    validate_inclination_reachable,
    validate_latitude,
    validate_longitude,
    validate_payload_mass,
    validate_specific_impulse,
    validate_stages,
    validate_structural_ratio,
)


class TestValidation(unittest.TestCase):

    def test_latitude_bounds(self):
        self.assertEqual(validate_latitude(45.0), 45.0)
        with self.assertRaises(ValidationError):
            validate_latitude(91.0)

    def test_longitude_bounds(self):
        self.assertEqual(validate_longitude(-120.0), -120.0)
        with self.assertRaises(ValidationError):
            validate_longitude(200.0)

    def test_payload_mass_must_be_positive(self):
        self.assertEqual(validate_payload_mass(5000.0), 5000.0)
        with self.assertRaises(ValidationError):
            validate_payload_mass(0.0)

    def test_altitude_threshold(self):
        self.assertEqual(validate_altitude(400_000.0), 400_000.0)
        with self.assertRaises(ValidationError):
            validate_altitude(50_000.0)

    def test_inclination_bounds(self):
        self.assertEqual(validate_inclination(98.0), 98.0)
        with self.assertRaises(ValidationError):
            validate_inclination(200.0)

    def test_inclination_reachability(self):
        validate_inclination_reachable(51.6, 28.5)
        with self.assertRaises(ValidationError):
            validate_inclination_reachable(20.0, 45.0)

    def test_specific_impulse_must_be_positive(self):
        self.assertEqual(validate_specific_impulse(330.0), 330.0)
        with self.assertRaises(ValidationError):
            validate_specific_impulse(-1.0)

    def test_structural_ratio_is_a_fraction(self):
        self.assertEqual(validate_structural_ratio(0.08), 0.08)
        with self.assertRaises(ValidationError):
            validate_structural_ratio(1.5)

    def test_stages_must_be_positive_integer(self):
        self.assertEqual(validate_stages(2), 2)
        with self.assertRaises(ValidationError):
            validate_stages(0)


if __name__ == "__main__":
    unittest.main()
