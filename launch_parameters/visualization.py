"""Chart rendering for launch scenarios.

Charts are written as PNG images with a non interactive backend, so they
render the same way whether or not a display is available.
"""

import os

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
import numpy as np

from launch_parameters.constants import EARTH_EQUATORIAL_RADIUS
from launch_parameters.data.loaders import get_planet
from launch_parameters.export import (
    launch_site_comparison_frame,
    payload_sweep_frame,
)
from launch_parameters.physics.orbits import orbital_radius
from launch_parameters.scenario import PlanetaryTarget

_BACKGROUND = "#0b1020"
_PANEL = "#161d33"
_INK = "#e6ebf5"
_ACCENT = "#4f9cff"
_ACCENT_2 = "#ff7a59"
_GRID = "#2a3350"


def _style(ax):
    """Apply the shared dark theme to an axis."""
    ax.set_facecolor(_BACKGROUND)
    ax.tick_params(colors=_INK)
    ax.xaxis.label.set_color(_INK)
    ax.yaxis.label.set_color(_INK)
    for spine in ax.spines.values():
        spine.set_color(_GRID)
    ax.grid(True, color=_GRID, linewidth=0.6, alpha=0.5)


def _save(fig, path):
    fig.savefig(path, dpi=130, facecolor=_BACKGROUND, bbox_inches="tight")
    plt.close(fig)
    return path


def delta_v_budget_chart(result, path):
    """Bar chart of the delta-v budget for a solved scenario."""
    labels = ["Ascent", "Transfer", "Total"]
    values = [
        result.ascent_delta_v / 1000.0,
        result.transfer_delta_v / 1000.0,
        result.total_delta_v / 1000.0,
    ]
    fig, ax = plt.subplots(figsize=(8.0, 4.5), facecolor=_BACKGROUND)
    bars = ax.barh(labels, values, color=[_ACCENT, _ACCENT_2, _INK])
    headroom = max(values) * 0.02
    for bar, value in zip(bars, values):
        ax.text(value + headroom, bar.get_y() + bar.get_height() / 2.0,
                "%.2f km/s" % value, va="center", color=_INK)
    ax.set_xlim(0.0, max(values) * 1.18)
    ax.set_xlabel("delta-v (km/s)")
    ax.set_title("Delta-v budget: %s" % result.mission_type, color=_INK)
    ax.invert_yaxis()
    _style(ax)
    return _save(fig, path)


def payload_curve_chart(sweep_frame, path):
    """Line chart of vehicle mass against payload mass."""
    payload = sweep_frame["payload_mass_kg"] / 1000.0
    propellant = sweep_frame["propellant_mass_kg"] / 1000.0
    gross = sweep_frame["gross_liftoff_mass_kg"] / 1000.0
    fig, ax = plt.subplots(figsize=(8.0, 4.5), facecolor=_BACKGROUND)
    ax.plot(payload, propellant, marker="o", color=_ACCENT,
            label="propellant")
    ax.plot(payload, gross, marker="s", color=_ACCENT_2,
            label="gross liftoff")
    ax.set_xlabel("payload mass (tonnes)")
    ax.set_ylabel("mass (tonnes)")
    ax.set_title("Vehicle mass against payload", color=_INK)
    _style(ax)
    ax.legend(facecolor=_PANEL, edgecolor=_GRID, labelcolor=_INK)
    return _save(fig, path)


def site_comparison_chart(comparison_frame, path):
    """Bar chart of Earth rotation assist by launch site."""
    frame = comparison_frame.sort_values("rotation_assist_m_s")
    fig, ax = plt.subplots(figsize=(8.0, 5.0), facecolor=_BACKGROUND)
    ax.barh(frame["site"], frame["rotation_assist_m_s"], color=_ACCENT)
    ax.set_xlabel("rotation assist (m/s)")
    ax.set_title("Earth rotation assist by launch site", color=_INK)
    _style(ax)
    return _save(fig, path)


def transfer_diagram(result, path):
    """Schematic of the transfer geometry for a solved scenario."""
    scenario = result.scenario
    fig, ax = plt.subplots(figsize=(7.0, 7.0), facecolor=_BACKGROUND)

    if isinstance(scenario.target, PlanetaryTarget):
        earth = get_planet("Earth")
        destination = get_planet(scenario.target.planet)
        scale = earth["orbital_radius"]
        inner = earth["orbital_radius"] / scale
        outer = destination["orbital_radius"] / scale
        central_name = "Sun"
        central_color = "#ffd24a"
        central_size = 0.05
        inner_label = "Earth orbit"
        outer_label = "%s orbit" % destination["name"]
        unit = "AU"
    else:
        target = scenario.target
        parking_altitude = min(scenario.vehicle.parking_altitude,
                               target.altitude)
        scale = 1.0e6
        inner = orbital_radius(parking_altitude) / scale
        outer = orbital_radius(target.altitude) / scale
        central_name = "Earth"
        central_color = "#3a78c9"
        central_size = EARTH_EQUATORIAL_RADIUS / scale
        inner_label = "parking orbit"
        outer_label = "target orbit"
        unit = "thousand km"

    ax.add_patch(plt.Circle((0.0, 0.0), central_size, color=central_color,
                            zorder=3))

    angle = np.linspace(0.0, 2.0 * np.pi, 360)
    ax.plot(inner * np.cos(angle), inner * np.sin(angle), color=_ACCENT,
            linestyle="--", linewidth=1.4, label=inner_label)
    ax.plot(outer * np.cos(angle), outer * np.sin(angle), color=_ACCENT_2,
            linestyle="--", linewidth=1.4, label=outer_label)

    low, high = min(inner, outer), max(inner, outer)
    semi_major = (low + high) / 2.0
    eccentricity = (high - low) / (high + low) if high > low else 0.0
    arc = np.linspace(0.0, np.pi, 180)
    radius = semi_major * (1.0 - eccentricity ** 2) / (
        1.0 + eccentricity * np.cos(arc)
    )
    ax.plot(radius * np.cos(arc), radius * np.sin(arc), color=_INK,
            linewidth=2.4, label="transfer orbit")

    span = high * 1.25
    ax.set_xlim(-span, span)
    ax.set_ylim(-span, span)
    ax.set_aspect("equal")
    ax.set_xlabel("distance (%s)" % unit)
    ax.set_title("Transfer geometry around the %s" % central_name,
                 color=_INK)
    _style(ax)
    ax.legend(facecolor=_PANEL, edgecolor=_GRID, labelcolor=_INK)
    return _save(fig, path)


def render_charts(result, output_dir):
    """Render the full chart set for a solved scenario."""
    os.makedirs(output_dir, exist_ok=True)
    scenario = result.scenario
    written = [
        delta_v_budget_chart(
            result, os.path.join(output_dir, "delta_v_budget.png")
        ),
        transfer_diagram(
            result, os.path.join(output_dir, "transfer_geometry.png")
        ),
    ]

    sweep = payload_sweep_frame(
        scenario.site, scenario.target, scenario.vehicle,
        [1000, 2000, 5000, 10000, 20000],
    )
    written.append(payload_curve_chart(
        sweep, os.path.join(output_dir, "payload_curve.png")
    ))

    comparison = launch_site_comparison_frame(
        scenario.payload_mass, 400_000.0, scenario.vehicle
    )
    written.append(site_comparison_chart(
        comparison, os.path.join(output_dir, "site_comparison.png")
    ))
    return written
