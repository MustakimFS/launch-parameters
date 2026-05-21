// Power Query (M) scripts for the Launch Parameters dashboard.
//
// Setup: create a Text parameter named DataFolder whose value is the full
// path to the exports folder of this project. See BUILD_GUIDE.md for the
// full procedure. Then load each query below with Home > New Source >
// Blank Query, and paste one let ... in block into the Advanced Editor.

// ===== Query: ScenarioSummary =====
let
    Source = Csv.Document(File.Contents(DataFolder & "\scenario_summary.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Typed = Table.TransformColumnTypes(Headers, {
        {"site", type text},
        {"latitude_deg", type number},
        {"longitude_deg", type number},
        {"payload_mass_kg", type number},
        {"mission_type", type text},
        {"launch_azimuth_deg", type number},
        {"flight_azimuth_deg", type number},
        {"rotation_assist_m_s", type number},
        {"ascent_delta_v_m_s", type number},
        {"transfer_delta_v_m_s", type number},
        {"total_delta_v_m_s", type number},
        {"propellant_mass_kg", type number},
        {"gross_liftoff_mass_kg", type number}
    })
in
    Typed

// ===== Query: PayloadSweep =====
let
    Source = Csv.Document(File.Contents(DataFolder & "\payload_sweep.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Typed = Table.TransformColumnTypes(Headers, {
        {"payload_mass_kg", type number},
        {"total_delta_v_m_s", type number},
        {"propellant_mass_kg", type number},
        {"gross_liftoff_mass_kg", type number}
    })
in
    Typed

// ===== Query: LaunchSiteComparison =====
let
    Source = Csv.Document(File.Contents(DataFolder & "\launch_site_comparison.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Typed = Table.TransformColumnTypes(Headers, {
        {"site", type text},
        {"country", type text},
        {"latitude_deg", type number},
        {"minimum_inclination_deg", type number},
        {"rotation_assist_m_s", type number},
        {"total_delta_v_m_s", type number},
        {"propellant_mass_kg", type number}
    })
in
    Typed

// ===== Query: LaunchWindows =====
let
    Source = Csv.Document(File.Contents(DataFolder & "\launch_windows.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Typed = Table.TransformColumnTypes(Headers, {
        {"site", type text},
        {"window_time_utc", type datetimezone},
        {"crossing", type text}
    })
in
    Typed

// ===== Query: Planets =====
let
    Source = Csv.Document(File.Contents(DataFolder & "\planets.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Typed = Table.TransformColumnTypes(Headers, {
        {"name", type text},
        {"primary", type text},
        {"mu", type number},
        {"mass", type number},
        {"equatorial_radius", type number},
        {"orbital_radius", type number},
        {"orbital_period", type number},
        {"mean_longitude_j2000", type number}
    })
in
    Typed

// ===== Query: LaunchSites =====
let
    Source = Csv.Document(File.Contents(DataFolder & "\launch_sites.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Typed = Table.TransformColumnTypes(Headers, {
        {"name", type text},
        {"country", type text},
        {"latitude", type number},
        {"longitude", type number},
        {"elevation", type number},
        {"operator", type text}
    })
in
    Typed
