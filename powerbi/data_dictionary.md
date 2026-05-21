# Dataset dictionary

The toolkit exports six CSV files into the exports folder. The Power BI
dashboard reads them. Regenerate them with:

    python -c "from launch_parameters.export import run_default_exports; run_default_exports('exports')"

## scenario_summary.csv

One row describing a single solved scenario.

- site: launch site name
- latitude_deg, longitude_deg: launch site coordinates
- payload_mass_kg: payload mass
- mission_type: Earth orbit, or an interplanetary transfer
- launch_azimuth_deg: inertial launch azimuth
- flight_azimuth_deg: azimuth corrected for Earth rotation
- rotation_assist_m_s: velocity gained from Earth rotation
- ascent_delta_v_m_s: delta-v to the parking orbit
- transfer_delta_v_m_s: delta-v from the parking orbit to the destination
- total_delta_v_m_s: total mission delta-v
- propellant_mass_kg: estimated propellant mass
- gross_liftoff_mass_kg: estimated gross liftoff mass

## payload_sweep.csv

Delta-v and vehicle mass across a range of payload masses.

- payload_mass_kg, total_delta_v_m_s, propellant_mass_kg,
  gross_liftoff_mass_kg

## launch_site_comparison.csv

One row per launch site, each launching to its lowest reachable inclination.

- site, country, latitude_deg, minimum_inclination_deg,
  rotation_assist_m_s, total_delta_v_m_s, propellant_mass_kg

## launch_windows.csv

Upcoming launch windows for the solved scenario.

- site, window_time_utc, crossing

## planets.csv

Reference data for the Sun, the planets, and the Moon.

- name, primary, mu, mass, equatorial_radius, orbital_radius,
  orbital_period, mean_longitude_j2000

## launch_sites.csv

The launch site catalogue.

- name, country, latitude, longitude, elevation, operator
