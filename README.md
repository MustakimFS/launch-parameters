# Launch Parameters

Launch Parameters is a computation and visualization toolkit for planning
orbital and interplanetary launches. Given a launch site on Earth, a payload
mass, and a destination, it estimates the launch azimuth, the delta-v budget,
the best launch time, and the propellant required.

The toolkit has three parts: a computation core, a chart renderer, and a
Power BI dashboard package. The core produces clean CSV datasets, the chart
renderer turns a scenario into static images, and the Power BI package
assembles those datasets into an interactive dashboard.

## What it computes

- Earth rotation assist as a function of launch latitude and azimuth
- Required launch azimuth for a target orbital inclination
- Delta-v budget for a target orbit, including ascent losses and a transfer
  from a parking orbit
- Delta-v for an interplanetary departure using a Hohmann transfer
- Best launch time: orbital plane crossing windows for Earth orbits, and the
  next departure window for interplanetary transfers
- Propellant mass and gross liftoff mass from the rocket equation, with
  multi-stage support

## Installation

Requires Python 3.10 or newer.

    python -m venv .venv
    .venv\Scripts\activate        (Windows)
    source .venv/bin/activate     (macOS and Linux)
    pip install -r requirements.txt

## Usage

List the built in launch sites and planets:

    python -m launch_parameters --list-sites
    python -m launch_parameters --list-planets

Plan a launch to a 400 km orbit at 51.6 degrees inclination from the
Kennedy Space Center, carrying a 5000 kg payload:

    python -m launch_parameters --site "Kennedy Space Center" --payload 5000 --altitude 400 --inclination 51.6

Plan an interplanetary launch to Mars:

    python -m launch_parameters --site "Guiana Space Centre" --payload 1200 --planet Mars

Write the analysis datasets and render the charts:

    python -m launch_parameters --site "Baikonur Cosmodrome" --payload 5000 --altitude 400 --inclination 51.6 --export exports --charts charts

## Test

Run the Python test suite from the project root:

    python -m unittest discover

Run the web app checks from `web/`:

    npm run test
    npm run build

## Visualization

The chart renderer produces four PNG images for a scenario:

- a delta-v budget bar chart
- a transfer geometry diagram showing the orbits and the transfer ellipse
- a payload curve showing vehicle mass against payload mass
- a launch site comparison of Earth rotation assist

Render them from the command line with the `--charts` option, or from code
with `launch_parameters.visualization.render_charts`. Sample images are in
the `charts` folder.

## Power BI dashboard

The `powerbi` folder holds the source assets for an interactive dashboard:
Power Query scripts, DAX measures, a colour theme, and a data dictionary.
Follow `powerbi/BUILD_GUIDE.md` to assemble the report in Power BI Desktop
from the exported CSV datasets.

## Project structure

    launch_parameters/
        constants.py        Physical and astronomical constants
        physics/            Orbital mechanics modules
        data/               Planetary data and the launch site catalogue
        validation.py       Input validation
        scenario.py         Launch scenario model and solver
        export.py           Dataset builders for the reporting layer
        visualization.py    Chart rendering
        cli.py              Command line interface
    powerbi/                Power BI dashboard source assets
    tests/                  Unit tests
    exports/                Sample generated datasets
    charts/                 Sample rendered charts
    web/                    Interactive web application
    .codex/MEMORY.md        Project context for Codex sessions

## Physics model

The delta-v budget uses a loss based ascent model. The vehicle climbs to a
circular parking orbit, then performs a Hohmann transfer to the target
altitude. Ascent losses (gravity, drag, and steering) are treated as
configurable parameters with documented defaults. Earth rotation provides a
velocity assist that depends on launch latitude and azimuth.

Interplanetary transfers use a coplanar circular orbit approximation. Planet
positions are propagated from mean orbital elements. This is accurate enough
for window planning and is refined in later work with real ephemeris data.

## Roadmap

The computation core, the chart renderer, and the Power BI package are the
analysis stage of the project. The `web/` folder is an interactive web
application that rebuilds the interface with a 3D globe, mission controls, an
animated trajectory, analysis charts, and live data sources. See
`web/README.md` for the web application.

## Data sources

Planetary constants and orbital elements are drawn from published reference
values. The launch site catalogue lists active orbital launch facilities.
