"""Loaders for the planetary data and the launch site catalogue."""

import csv
import os

_DATA_DIR = os.path.dirname(os.path.abspath(__file__))
_PLANETS_FILE = os.path.join(_DATA_DIR, "planets.csv")
_SITES_FILE = os.path.join(_DATA_DIR, "launch_sites.csv")


def _read_csv(path):
    with open(path, newline="", encoding="utf-8") as handle:
        return list(csv.DictReader(handle))


def load_planets():
    """Return every planetary body keyed by name."""
    bodies = {}
    for row in _read_csv(_PLANETS_FILE):
        bodies[row["name"]] = {
            "name": row["name"],
            "primary": row["primary"],
            "mu": float(row["mu_m3_s2"]),
            "mass": float(row["mass_kg"]),
            "equatorial_radius": float(row["equatorial_radius_m"]),
            "orbital_radius": float(row["orbital_radius_m"]),
            "orbital_period": float(row["orbital_period_s"]),
            "mean_longitude_j2000": float(row["mean_longitude_j2000_deg"]),
        }
    return bodies


def load_launch_sites():
    """Return every launch site keyed by name."""
    sites = {}
    for row in _read_csv(_SITES_FILE):
        sites[row["name"]] = {
            "name": row["name"],
            "country": row["country"],
            "latitude": float(row["latitude_deg"]),
            "longitude": float(row["longitude_deg"]),
            "elevation": float(row["elevation_m"]),
            "operator": row["operator"],
        }
    return sites


def get_planet(name):
    """Return a single planet record by name."""
    planets = load_planets()
    if name not in planets:
        raise KeyError(
            "unknown planet '%s'; known planets: %s"
            % (name, ", ".join(sorted(planets)))
        )
    return planets[name]


def get_launch_site(name):
    """Return a single launch site record by name."""
    sites = load_launch_sites()
    if name not in sites:
        raise KeyError(
            "unknown launch site '%s'; known sites: %s"
            % (name, ", ".join(sorted(sites)))
        )
    return sites[name]
