# Power BI dashboard build guide

This guide explains how to assemble the Launch Parameters dashboard in
Power BI Desktop. The computation core produces the datasets and the Power BI
report visualises them.

A Power BI report file is a binary format created inside Power BI Desktop, so
this folder holds the source assets that build the report: the data queries,
the measures, the colour theme, and a data dictionary. You assemble the
report once by following the steps below and save it as
launch_parameters.pbix.

## 1. Prerequisites

- Power BI Desktop. It is free from the Microsoft Store or the Microsoft
  download centre.
- The exported datasets. From the project root, generate the full sample set:

      python -c "from launch_parameters.export import run_default_exports; run_default_exports('exports')"

  This writes six CSV files into the exports folder. See data_dictionary.md
  for a description of each file.

## 2. Create the DataFolder parameter

Open Power BI Desktop, then open the Power Query editor with
Home > Transform data.

Create a parameter so the queries can find the data:

- Home > Manage Parameters > New Parameter
- Name: DataFolder
- Type: Text
- Current Value: the full path to the exports folder, for example
  C:\Users\you\Desktop\Antigravity\launch-parameters\exports

## 3. Load the queries

For each query block in power_query.m:

- Home > New Source > Blank Query
- View > Advanced Editor
- Replace the contents with one query block from power_query.m
- Rename the query to the name in the comment header
- Click Done

Repeat for all six queries: ScenarioSummary, PayloadSweep,
LaunchSiteComparison, LaunchWindows, Planets, and LaunchSites. Then choose
Home > Close and Apply.

## 4. Set up the data model

Open the Model view and create these relationships by dragging the fields:

- LaunchSites[name] to LaunchSiteComparison[site]
- LaunchSites[name] to LaunchWindows[site]

PayloadSweep, ScenarioSummary, and Planets stay as standalone tables.

## 5. Add the measures

Open measures.dax. For each measure:

- Select the table named in the section comment
- Modeling > New Measure
- Paste the measure definition and confirm

## 6. Apply the theme

- View > Themes > Browse for themes
- Select theme.json from this folder

## 7. Build the report pages

A suggested four page layout:

Page 1, Mission Overview
- Card visuals for Total Delta-v (km/s), Propellant (tonnes),
  Gross Liftoff (tonnes), and Payload Fraction (%)
- A bar chart of the ascent, transfer, and total delta-v values
- A card or text box bound to the mission type

Page 2, Launch Site Analysis
- A bar chart of rotation assist by site from LaunchSiteComparison
- A map visual using the LaunchSites latitude and longitude
- A table of sites with total delta-v and propellant

Page 3, Vehicle Sizing
- A line chart from PayloadSweep with payload mass on the axis and
  propellant mass and gross liftoff mass as values

Page 4, Launch Windows
- A table from LaunchWindows with the window time and crossing type

## 8. Save

Save the report as launch_parameters.pbix in this folder.

## Refreshing the data

When you change a scenario, regenerate the CSV files with the export command
in step 1, then in Power BI choose Home > Refresh.
