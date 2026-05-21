"""Input validation for launch scenarios."""


class ValidationError(ValueError):
    """Raised when a launch scenario input is outside its valid range."""


def validate_latitude(latitude_deg):
    """Check that a latitude is within the polar limits."""
    if not -90.0 <= latitude_deg <= 90.0:
        raise ValidationError(
            "latitude must be between -90 and 90 degrees, got %s" % latitude_deg
        )
    return latitude_deg


def validate_longitude(longitude_deg):
    """Check that a longitude is within the standard range."""
    if not -180.0 <= longitude_deg <= 180.0:
        raise ValidationError(
            "longitude must be between -180 and 180 degrees, got %s"
            % longitude_deg
        )
    return longitude_deg


def validate_payload_mass(mass_kg):
    """Check that a payload mass is positive."""
    if mass_kg <= 0.0:
        raise ValidationError(
            "payload mass must be positive, got %s kg" % mass_kg
        )
    return mass_kg


def validate_altitude(altitude_m):
    """Check that an orbit altitude can sustain an orbit."""
    if altitude_m <= 0.0:
        raise ValidationError(
            "orbit altitude must be positive, got %s m" % altitude_m
        )
    if altitude_m < 100_000.0:
        raise ValidationError(
            "orbit altitude %s m is below the 100 km threshold for a "
            "sustainable orbit" % altitude_m
        )
    return altitude_m


def validate_inclination(inclination_deg):
    """Check that an inclination is within the prograde to retrograde range."""
    if not 0.0 <= inclination_deg <= 180.0:
        raise ValidationError(
            "inclination must be between 0 and 180 degrees, got %s"
            % inclination_deg
        )
    return inclination_deg


def validate_inclination_reachable(inclination_deg, latitude_deg):
    """Check that an inclination can be reached from a latitude directly."""
    minimum = abs(latitude_deg)
    if not minimum <= inclination_deg <= 180.0 - minimum:
        raise ValidationError(
            "inclination %.2f deg cannot be reached from latitude %.2f deg "
            "with a direct launch; the reachable range is %.2f to %.2f deg"
            % (inclination_deg, latitude_deg, minimum, 180.0 - minimum)
        )
    return inclination_deg


def validate_specific_impulse(specific_impulse_s):
    """Check that a specific impulse is positive."""
    if specific_impulse_s <= 0.0:
        raise ValidationError(
            "specific impulse must be positive, got %s s" % specific_impulse_s
        )
    return specific_impulse_s


def validate_structural_ratio(structural_ratio):
    """Check that a structural ratio is a valid fraction."""
    if not 0.0 < structural_ratio < 1.0:
        raise ValidationError(
            "structural ratio must be between 0 and 1, got %s"
            % structural_ratio
        )
    return structural_ratio


def validate_stages(stages):
    """Check that a stage count is a positive integer."""
    if not isinstance(stages, int) or stages < 1:
        raise ValidationError(
            "stage count must be a positive integer, got %s" % stages
        )
    return stages
