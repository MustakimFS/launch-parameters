# Launch Parameters Memory

## Project Shape

- Python package and CLI live in `launch_parameters/`.
- Python tests live in `tests/`.
- Vite React TypeScript app lives in `web/`.
- Web physics engine lives in `web/src/engine/`.
- Globe scene lives in `web/src/globe/`.
- Mission controls and scenario adapter live in `web/src/mission/`.
- Analysis charts live in `web/src/charts/`.
- Power BI source assets live in `powerbi/`.

## Common Commands

From the repository root:

```powershell
python -m unittest discover
```

From `web/`:

```powershell
npm run dev
npm run test
npm run build
```

## Current UI Notes

- The app is a full-screen Three.js canvas with absolutely positioned HUD
  panels in `web/src/App.css`.
- HUD panels use the `.panel` class; temporary visual debugging can be done by
  changing `.panel` to a loud color, then reverting before commit.
- `GlobeLabels` is mounted from `GlobeView` and uses Three.js text rather than
  DOM overlays.
- Launch site markers are screen-size stabilized in `LaunchSiteMarkers.tsx`.
- Graticule and trajectory paths use native Three.js line primitives. Avoid
  switching them back to wide-line helper geometry without zoomed/clicked visual
  testing.
- HUD panels use an Earth-blue translucent style and expanded desktop max
  heights to minimize unnecessary scrolling.
- When testing visual fixes, check both a zoomed-in globe view and the state
  after clicking a globe point.

## Commit Hygiene

- Do not commit generated screenshots from `ss/`.
- Do not commit temporary debug colors.
- Keep commit messages plain and project-focused.
- Before GitHub-ready handoff, scan tracked files for local paths, emails, user
  names, temporary screenshot names, and debug artifacts.
