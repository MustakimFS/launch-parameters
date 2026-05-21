"""Rocket equation calculations for propellant and staging."""

import math

from launch_parameters.constants import STANDARD_GRAVITY


class InfeasibleVehicle(Exception):
    """Raised when a vehicle cannot deliver the required delta-v."""


def mass_ratio(delta_v, specific_impulse):
    """Initial to final mass ratio from the Tsiolkovsky rocket equation."""
    if specific_impulse <= 0:
        raise ValueError("specific impulse must be positive")
    return math.exp(delta_v / (specific_impulse * STANDARD_GRAVITY))


def _stage_propellant(upper_mass, stage_mass_ratio, structural_ratio):
    """Propellant and structural mass for one stage lifting an upper mass."""
    limit = 1.0 / structural_ratio
    if stage_mass_ratio >= limit:
        raise InfeasibleVehicle(
            "stage mass ratio %.2f exceeds the structural limit %.2f; "
            "add stages or improve the structural ratio"
            % (stage_mass_ratio, limit)
        )
    structural_factor = structural_ratio / (1.0 - structural_ratio)
    propellant = (
        (stage_mass_ratio - 1.0) * upper_mass
        / (1.0 - (stage_mass_ratio - 1.0) * structural_factor)
    )
    structure = structural_factor * propellant
    return propellant, structure


def propellant_estimate(delta_v, specific_impulse, payload_mass,
                        structural_ratio=0.08, stages=2):
    """Estimate propellant and gross liftoff mass for a staged vehicle.

    The total delta-v is split evenly across the stages. Each stage carries
    the payload and every stage above it. Returns the total propellant mass,
    the gross liftoff mass, and a per stage breakdown ordered from the first
    stage to ignite to the last.
    """
    if stages < 1:
        raise ValueError("a vehicle needs at least one stage")
    if not 0.0 < structural_ratio < 1.0:
        raise ValueError("structural ratio must be between 0 and 1")
    if payload_mass <= 0:
        raise ValueError("payload mass must be positive")

    delta_v_per_stage = delta_v / stages
    stage_ratio = mass_ratio(delta_v_per_stage, specific_impulse)

    upper_mass = payload_mass
    total_propellant = 0.0
    breakdown = []
    for _ in range(stages):
        propellant, structure = _stage_propellant(
            upper_mass, stage_ratio, structural_ratio
        )
        total_propellant += propellant
        breakdown.append({
            "delta_v": delta_v_per_stage,
            "propellant_mass": propellant,
            "structural_mass": structure,
            "ignition_mass": upper_mass + propellant + structure,
        })
        upper_mass = upper_mass + propellant + structure

    breakdown.reverse()
    for index, stage in enumerate(breakdown):
        stage["stage"] = index + 1

    return {
        "propellant_mass": total_propellant,
        "gross_liftoff_mass": upper_mass,
        "payload_mass": payload_mass,
        "stages": stages,
        "delta_v": delta_v,
        "stage_breakdown": breakdown,
    }
