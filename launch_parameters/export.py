"""Dataset builders that feed the reporting layer.

These functions turn solved scenarios into tidy data frames and write them to
CSV. The reporting layer of the dashboard reads these files directly.
"""

import os

import pandas as pd

from launch_parameters.data.loaders import load_launch_sites, load_planets
from launch_parameters.scenario import (
    LaunchScenario,
    LaunchSite,
    OrbitTarget,
    Vehicle,
    solve,
)


def scenario_summary_frame(result):
    """One row summary of a solved scenario."""
    row = {
        "site": result.scenario.site.name,
        "latitude_deg": result.scenario.site.latitude,
        "longitude_deg": result.scenario.site.longitude,
        "payload_mass_kg": result.scenario.payload_mass,
        "mission_type": result.mission_type,
        "launch_azimuth_deg": result.launch_azimuth,
        "flight_azimuth_deg": result.flight_azimuth,
        "rotation_assist_m_s": result.rotation_assist,
        "ascent_delta_v_m_s": result.ascent_delta_v,
        "transfer_delta_v_m_s": result.transfer_delta_v,
        "total_delta_v_m_s": result.total_delta_v,
        "propellant_mass_kg": result.propellant["propellant_mass"],
        "gross_liftoff_mass_kg": result.propellant["gross_liftoff_mass"],
    }
    return pd.DataFrame([row])


def payload_sweep_frame(site, target, vehicle, payload_masses):
    """Delta-v and mass as a function of payload mass."""
    records = []
    for mass in payload_masses:
        result = solve(LaunchScenario(
            site=site, payload_mass=mass, target=target, vehicle=vehicle
        ))
        records.append({
            "payload_mass_kg": mass,
            "total_delta_v_m_s": result.total_delta_v,
            "propellant_mass_kg": result.propellant["propellant_mass"],
            "gross_liftoff_mass_kg": result.propellant["gross_liftoff_mass"],
        })
    return pd.DataFrame(records)


def launch_site_comparison_frame(payload_mass, altitude_m, vehicle):
    """Compare each launch site at its lowest reachable inclination.

    Every site is evaluated launching to the most rotation favourable orbit it
    can reach, where the inclination equals the site latitude. This is the
    comparison that shows why launch sites near the equator are valued.
    """
    records = []
    for site_data in load_launch_sites().values():
        site = LaunchSite(
            name=site_data["name"],
            latitude=site_data["latitude"],
            longitude=site_data["longitude"],
            elevation=site_data["elevation"],
        )
        inclination = abs(site.latitude)
        result = solve(LaunchScenario(
            site=site,
            payload_mass=payload_mass,
            target=OrbitTarget(altitude=altitude_m, inclination=inclination),
            vehicle=vehicle,
        ))
        records.append({
            "site": site.name,
            "country": site_data["country"],
            "latitude_deg": site.latitude,
            "minimum_inclination_deg": inclination,
            "rotation_assist_m_s": result.rotation_assist,
            "total_delta_v_m_s": result.total_delta_v,
            "propellant_mass_kg": result.propellant["propellant_mass"],
        })
    return pd.DataFrame(records)


def launch_windows_frame(result):
    """Upcoming launch windows for a solved scenario."""
    records = []
    for window in result.launch_windows:
        records.append({
            "site": result.scenario.site.name,
            "window_time_utc": window["time"].isoformat(),
            "crossing": window["crossing"],
        })
    return pd.DataFrame(records)


def planets_frame():
    """Reference table of planetary bodies."""
    return pd.DataFrame(list(load_planets().values()))


def launch_sites_frame():
    """Reference table of launch sites."""
    return pd.DataFrame(list(load_launch_sites().values()))


def write_dataframe(frame, path):
    """Write a data frame to CSV, creating the parent folder if needed."""
    folder = os.path.dirname(os.path.abspath(path))
    os.makedirs(folder, exist_ok=True)
    frame.to_csv(path, index=False)
    return path


def export_scenario(result, output_dir):
    """Write the summary and launch window datasets for one solved scenario."""
    written = []
    written.append(write_dataframe(
        scenario_summary_frame(result),
        os.path.join(output_dir, "scenario_summary.csv"),
    ))
    written.append(write_dataframe(
        launch_windows_frame(result),
        os.path.join(output_dir, "launch_windows.csv"),
    ))
    return written


def run_default_exports(output_dir):
    """Generate the standard analysis datasets used by the dashboard."""
    site = LaunchSite("Kennedy Space Center", 28.5729, -80.6490, 3.0)
    target = OrbitTarget(altitude=400_000.0, inclination=51.6)
    vehicle = Vehicle()
    result = solve(LaunchScenario(
        site=site, payload_mass=5000.0, target=target, vehicle=vehicle
    ))

    written = []
    written.append(write_dataframe(
        scenario_summary_frame(result),
        os.path.join(output_dir, "scenario_summary.csv"),
    ))
    written.append(write_dataframe(
        payload_sweep_frame(
            site, target, vehicle, [1000, 2000, 5000, 10000, 20000]
        ),
        os.path.join(output_dir, "payload_sweep.csv"),
    ))
    written.append(write_dataframe(
        launch_site_comparison_frame(5000.0, 400_000.0, vehicle),
        os.path.join(output_dir, "launch_site_comparison.csv"),
    ))
    written.append(write_dataframe(
        launch_windows_frame(result),
        os.path.join(output_dir, "launch_windows.csv"),
    ))
    written.append(write_dataframe(
        planets_frame(),
        os.path.join(output_dir, "planets.csv"),
    ))
    written.append(write_dataframe(
        launch_sites_frame(),
        os.path.join(output_dir, "launch_sites.csv"),
    ))
    return written
