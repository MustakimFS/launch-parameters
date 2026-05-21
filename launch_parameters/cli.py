"""Command line interface for the launch parameters toolkit."""

import argparse

from launch_parameters.data.loaders import load_launch_sites, load_planets
from launch_parameters.export import export_scenario
from launch_parameters.physics.propulsion import InfeasibleVehicle
from launch_parameters.scenario import (
    LaunchScenario,
    LaunchSite,
    OrbitTarget,
    PlanetaryTarget,
    Vehicle,
    solve,
)
from launch_parameters.validation import ValidationError


def build_parser():
    """Build the command line argument parser."""
    parser = argparse.ArgumentParser(
        prog="launch_parameters",
        description="Plan orbital and interplanetary launches.",
    )
    parser.add_argument("--list-sites", action="store_true",
                        help="list the launch site catalogue and exit")
    parser.add_argument("--list-planets", action="store_true",
                        help="list the planetary catalogue and exit")
    parser.add_argument("--site", help="launch site name from the catalogue")
    parser.add_argument("--lat", type=float,
                        help="launch site latitude in degrees")
    parser.add_argument("--lon", type=float,
                        help="launch site longitude in degrees")
    parser.add_argument("--payload", type=float,
                        help="payload mass in kilograms")
    parser.add_argument("--altitude", type=float,
                        help="target orbit altitude in kilometres")
    parser.add_argument("--inclination", type=float,
                        help="target orbit inclination in degrees")
    parser.add_argument("--raan", type=float, default=0.0,
                        help="right ascension of the ascending node in degrees")
    parser.add_argument("--planet",
                        help="interplanetary destination planet name")
    parser.add_argument("--isp", type=float, default=330.0,
                        help="engine specific impulse in seconds")
    parser.add_argument("--structural-ratio", type=float, default=0.08,
                        help="vehicle structural mass ratio")
    parser.add_argument("--stages", type=int, default=2,
                        help="number of vehicle stages")
    parser.add_argument("--export", metavar="DIR",
                        help="write the analysis datasets to a folder")
    parser.add_argument("--charts", metavar="DIR",
                        help="render the scenario charts to a folder")
    return parser


def _print_sites():
    print("Launch site catalogue")
    print("-" * 60)
    for site in load_launch_sites().values():
        print("  %-32s %8.3f, %9.3f  %s"
              % (site["name"], site["latitude"], site["longitude"],
                 site["country"]))


def _print_planets():
    print("Planetary catalogue")
    print("-" * 60)
    for planet in load_planets().values():
        print("  %-10s primary %-6s  orbital radius %.3e m"
              % (planet["name"], planet["primary"], planet["orbital_radius"]))


def _resolve_site(args):
    if args.site:
        sites = load_launch_sites()
        if args.site not in sites:
            raise ValidationError(
                "unknown launch site '%s'; known sites: %s"
                % (args.site, ", ".join(sorted(sites)))
            )
        data = sites[args.site]
        return LaunchSite(
            name=data["name"],
            latitude=data["latitude"],
            longitude=data["longitude"],
            elevation=data["elevation"],
        )
    if args.lat is not None and args.lon is not None:
        return LaunchSite("Custom site", args.lat, args.lon)
    raise ValidationError(
        "specify a launch site with --site or with both --lat and --lon"
    )


def _resolve_target(args):
    if args.planet:
        return PlanetaryTarget(planet=args.planet)
    if args.altitude is not None and args.inclination is not None:
        return OrbitTarget(
            altitude=args.altitude * 1000.0,
            inclination=args.inclination,
            raan=args.raan,
        )
    raise ValidationError(
        "specify a destination with --planet or with both --altitude "
        "and --inclination"
    )


def format_report(result):
    """Render a solved scenario as a readable text report."""
    scenario = result.scenario
    lines = [
        "Launch Parameters report",
        "=" * 48,
        "Site:               %s" % scenario.site.name,
        "Latitude:           %.4f deg" % scenario.site.latitude,
        "Longitude:          %.4f deg" % scenario.site.longitude,
        "Payload mass:       %.0f kg" % scenario.payload_mass,
        "Mission:            %s" % result.mission_type,
        "",
        "Launch azimuth:     %.2f deg" % result.launch_azimuth,
        "Flight azimuth:     %.2f deg" % result.flight_azimuth,
        "Rotation assist:    %.1f m/s" % result.rotation_assist,
        "",
        "Ascent delta-v:     %.0f m/s" % result.ascent_delta_v,
        "Transfer delta-v:   %.0f m/s" % result.transfer_delta_v,
        "Total delta-v:      %.0f m/s (%.2f km/s)"
        % (result.total_delta_v, result.total_delta_v / 1000.0),
        "",
        "Propellant mass:    %.0f kg" % result.propellant["propellant_mass"],
        "Gross liftoff mass: %.0f kg"
        % result.propellant["gross_liftoff_mass"],
        "Stages:             %d" % result.propellant["stages"],
    ]
    if result.interplanetary is not None:
        transfer = result.interplanetary
        lines += [
            "",
            "Transfer time:      %.1f days"
            % (transfer["transfer_time"] / 86400.0),
            "Departure phase:    %.2f deg" % transfer["phase_angle"],
            "Synodic period:     %.1f days"
            % (transfer["synodic_period"] / 86400.0),
        ]
    lines.append("")
    lines.append("Launch windows:")
    for window in result.launch_windows:
        lines.append("  %s  %s"
                      % (window["time"].isoformat(timespec="seconds"),
                         window["crossing"]))
    return "\n".join(lines)


def main(argv=None):
    """Run the command line interface and return an exit code."""
    args = build_parser().parse_args(argv)

    if args.list_sites:
        _print_sites()
        return 0
    if args.list_planets:
        _print_planets()
        return 0

    try:
        if args.payload is None:
            raise ValidationError("a payload mass is required, use --payload")
        site = _resolve_site(args)
        target = _resolve_target(args)
        vehicle = Vehicle(
            specific_impulse=args.isp,
            structural_ratio=args.structural_ratio,
            stages=args.stages,
        )
        scenario = LaunchScenario(
            site=site, payload_mass=args.payload,
            target=target, vehicle=vehicle,
        )
        result = solve(scenario)
    except (ValidationError, InfeasibleVehicle, KeyError, ValueError) as error:
        print("Error: %s" % error)
        return 1

    print(format_report(result))

    if args.export:
        written = export_scenario(result, args.export)
        print("")
        print("Datasets written:")
        for path in written:
            print("  %s" % path)

    if args.charts:
        from launch_parameters.visualization import render_charts
        images = render_charts(result, args.charts)
        print("")
        print("Charts rendered:")
        for path in images:
            print("  %s" % path)
    return 0
