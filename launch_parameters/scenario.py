"""Launch scenario model and solver.

This module ties the physics layers together. A LaunchScenario describes a
site, a payload, a destination, and a vehicle. The solver returns a
ScenarioResult holding the launch azimuth, the delta-v budget, the propellant
estimate, and the upcoming launch windows.
"""

from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from typing import Optional

from launch_parameters.constants import EARTH_MU
from launch_parameters.data.loaders import get_planet
from launch_parameters.physics import azimuth as azimuth_module
from launch_parameters.physics import earth as earth_module
from launch_parameters.physics import orbits as orbits_module
from launch_parameters.physics import propulsion as propulsion_module
from launch_parameters.physics import transfer as transfer_module
from launch_parameters.physics import windows as windows_module
from launch_parameters import validation

# The J2000 epoch as a datetime, used to propagate planet positions.
J2000_DATETIME = datetime(2000, 1, 1, 12, 0, 0, tzinfo=timezone.utc)


@dataclass
class LaunchSite:
    """A launch site on the Earth surface."""

    name: str
    latitude: float
    longitude: float
    elevation: float = 0.0


@dataclass
class OrbitTarget:
    """A circular Earth orbit destination."""

    altitude: float            # metres above the Earth surface
    inclination: float         # degrees
    raan: float = 0.0          # degrees, right ascension of the ascending node
    label: str = "Earth orbit"


@dataclass
class PlanetaryTarget:
    """An interplanetary destination identified by planet name."""

    planet: str
    label: str = "interplanetary transfer"


@dataclass
class AscentLosses:
    """Velocity losses during ascent, treated as configurable parameters."""

    gravity: float = 1700.0    # m/s
    drag: float = 200.0        # m/s
    steering: float = 200.0    # m/s

    @property
    def total(self):
        """Combined ascent loss (m/s)."""
        return self.gravity + self.drag + self.steering


@dataclass
class Vehicle:
    """Propulsion and staging parameters for the launch vehicle."""

    specific_impulse: float = 330.0      # s
    structural_ratio: float = 0.08
    stages: int = 2
    parking_altitude: float = 200_000.0  # metres above the Earth surface


@dataclass
class LaunchScenario:
    """A complete description of a launch to solve."""

    site: LaunchSite
    payload_mass: float
    target: object
    vehicle: Vehicle = field(default_factory=Vehicle)
    losses: AscentLosses = field(default_factory=AscentLosses)
    launch_epoch: datetime = field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


@dataclass
class ScenarioResult:
    """The computed launch parameters for a scenario."""

    scenario: LaunchScenario
    mission_type: str
    launch_azimuth: float
    flight_azimuth: float
    rotation_assist: float
    ascent_delta_v: float
    transfer_delta_v: float
    total_delta_v: float
    propellant: dict
    launch_windows: list
    target_orbit_speed: Optional[float] = None
    target_orbit_period: Optional[float] = None
    interplanetary: Optional[dict] = None


def solve(scenario):
    """Compute the launch parameters for a scenario."""
    _validate(scenario)
    if isinstance(scenario.target, OrbitTarget):
        return _solve_orbit(scenario)
    if isinstance(scenario.target, PlanetaryTarget):
        return _solve_planetary(scenario)
    raise TypeError("target must be an OrbitTarget or a PlanetaryTarget")


def _validate(scenario):
    validation.validate_latitude(scenario.site.latitude)
    validation.validate_longitude(scenario.site.longitude)
    validation.validate_payload_mass(scenario.payload_mass)
    validation.validate_specific_impulse(scenario.vehicle.specific_impulse)
    validation.validate_structural_ratio(scenario.vehicle.structural_ratio)
    validation.validate_stages(scenario.vehicle.stages)
    if isinstance(scenario.target, OrbitTarget):
        validation.validate_altitude(scenario.target.altitude)
        validation.validate_inclination(scenario.target.inclination)
        validation.validate_inclination_reachable(
            scenario.target.inclination, scenario.site.latitude
        )


def _solve_orbit(scenario):
    site = scenario.site
    target = scenario.target
    vehicle = scenario.vehicle

    azimuth = azimuth_module.inertial_azimuth(
        target.inclination, site.latitude
    )
    rotation_speed = earth_module.surface_rotation_speed(site.latitude)
    assist = earth_module.rotation_assist(site.latitude, azimuth)

    parking_altitude = min(vehicle.parking_altitude, target.altitude)
    parking_radius = orbits_module.orbital_radius(parking_altitude)
    target_radius = orbits_module.orbital_radius(target.altitude)
    parking_speed = orbits_module.circular_velocity(parking_radius)

    flight_azimuth = azimuth_module.rotation_corrected_azimuth(
        target.inclination, site.latitude, parking_speed, rotation_speed
    )

    ascent_delta_v = parking_speed + scenario.losses.total - assist

    if target.altitude > parking_altitude:
        transfer = orbits_module.hohmann_transfer(parking_radius, target_radius)
        transfer_delta_v = transfer["total_delta_v"]
    else:
        transfer_delta_v = 0.0

    total_delta_v = ascent_delta_v + transfer_delta_v

    propellant = propulsion_module.propellant_estimate(
        total_delta_v,
        vehicle.specific_impulse,
        scenario.payload_mass,
        vehicle.structural_ratio,
        vehicle.stages,
    )

    launch_windows = windows_module.earth_orbit_launch_windows(
        scenario.launch_epoch,
        site.latitude,
        site.longitude,
        target.inclination,
        target.raan,
    )

    return ScenarioResult(
        scenario=scenario,
        mission_type="Earth orbit",
        launch_azimuth=azimuth,
        flight_azimuth=flight_azimuth,
        rotation_assist=assist,
        ascent_delta_v=ascent_delta_v,
        transfer_delta_v=transfer_delta_v,
        total_delta_v=total_delta_v,
        propellant=propellant,
        launch_windows=launch_windows,
        target_orbit_speed=orbits_module.circular_velocity(target_radius),
        target_orbit_period=orbits_module.orbital_period(target_radius),
    )


def _solve_planetary(scenario):
    site = scenario.site
    vehicle = scenario.vehicle
    earth = get_planet("Earth")
    destination = get_planet(scenario.target.planet)

    transfer = transfer_module.interplanetary_transfer(
        earth["orbital_radius"],
        destination["orbital_radius"],
        earth["orbital_period"],
        destination["orbital_period"],
    )

    parking_radius = orbits_module.orbital_radius(vehicle.parking_altitude)
    parking_speed = orbits_module.circular_velocity(parking_radius)

    # A near equatorial launch azimuth is assumed for the interplanetary case,
    # so the rotation assist is close to its maximum.
    azimuth = 90.0
    assist = earth_module.rotation_assist(site.latitude, azimuth)
    ascent_delta_v = parking_speed + scenario.losses.total - assist

    departure = transfer_module.departure_delta_v(
        transfer["hyperbolic_excess_speed"], parking_radius, EARTH_MU
    )
    total_delta_v = ascent_delta_v + departure

    propellant = propulsion_module.propellant_estimate(
        total_delta_v,
        vehicle.specific_impulse,
        scenario.payload_mass,
        vehicle.structural_ratio,
        vehicle.stages,
    )

    days = (scenario.launch_epoch - J2000_DATETIME).total_seconds() / 86400.0
    earth_longitude = transfer_module.propagated_longitude(
        earth["mean_longitude_j2000"], earth["orbital_period"], days
    )
    target_longitude = transfer_module.propagated_longitude(
        destination["mean_longitude_j2000"],
        destination["orbital_period"],
        days,
    )
    current_phase = (target_longitude - earth_longitude) % 360.0
    wait_seconds = transfer_module.next_transfer_window(
        current_phase,
        transfer["phase_angle"],
        earth["orbital_period"],
        destination["orbital_period"],
    )
    next_window = scenario.launch_epoch + timedelta(seconds=wait_seconds)

    return ScenarioResult(
        scenario=scenario,
        mission_type="interplanetary transfer to %s" % destination["name"],
        launch_azimuth=azimuth,
        flight_azimuth=azimuth,
        rotation_assist=assist,
        ascent_delta_v=ascent_delta_v,
        transfer_delta_v=departure,
        total_delta_v=total_delta_v,
        propellant=propellant,
        launch_windows=[{"time": next_window, "crossing": "departure"}],
        interplanetary=transfer,
    )
