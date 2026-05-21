"""Physical and astronomical constants in SI units."""

# Universal
GRAVITATIONAL_CONSTANT = 6.674_30e-11      # m^3 kg^-1 s^-2
STANDARD_GRAVITY = 9.806_65                # m s^-2, reference for specific impulse

# Earth
EARTH_MU = 3.986_004_418e14                # m^3 s^-2, standard gravitational parameter
EARTH_MASS = 5.972_168e24                  # kg
EARTH_EQUATORIAL_RADIUS = 6_378_137.0      # m
EARTH_MEAN_RADIUS = 6_371_000.0            # m
EARTH_SIDEREAL_DAY = 86_164.0905           # s, rotation period relative to the stars
EARTH_J2 = 1.082_63e-3                     # second zonal harmonic of the geopotential
EARTH_ORBITAL_RADIUS = 1.495_978_707e11    # m, semi-major axis about the Sun
EARTH_ORBITAL_PERIOD = 3.155_815_0e7       # s, sidereal year

# Sun
SUN_MU = 1.327_124_400_18e20               # m^3 s^-2

# Conversions and epochs
ASTRONOMICAL_UNIT = 1.495_978_707e11       # m
SECONDS_PER_DAY = 86_400.0
J2000_EPOCH_JD = 2_451_545.0               # Julian date of the J2000 epoch
