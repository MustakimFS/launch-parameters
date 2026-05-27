# Launch Parameters web app

Interactive front end for the Launch Parameters toolkit. A 3D globe lets you
pick any launch point on Earth and see the launch azimuth, delta-v budget,
trajectory, launch window, and propellant for a mission to orbit or to another
planet.

## Stack

- React and TypeScript, built with Vite
- Three.js, via react-three-fiber and drei, for the 3D globe and trajectory
- the orbital engine is a TypeScript port of the Python core, in `src/engine`

## Develop

    npm install
    npm run dev -- --host 127.0.0.1 --port 5173

Open `http://127.0.0.1:5173`. For a smoother local check, build and preview
the production bundle:

    npm run build
    npm run preview -- --host 127.0.0.1 --port 4173

## Test and build

    npm run test
    npm run build

The build is a static site in `dist` with relative asset paths, so it can be
served from any static host or embedded under a sub path.

## Deploy

The app is a static single page application. On Vercel it deploys with no
extra configuration; `vercel.json` records the build settings. Any static host
works: run `npm run build` and serve the `dist` folder.

## Live data

Elevation and place names are fetched at runtime from the Open-Meteo and
OpenStreetMap Nominatim services. Both are free and need no API key. When a
lookup fails the app falls back to sea level and an unknown area.

## Project layout

    src/engine/      orbital mechanics, data, and the scenario solver
    src/globe/       3D globe, labels, markers, and trajectory
    src/mission/     mission configuration and controls
    src/charts/      analysis charts
    src/livedata/    elevation and place name lookups
    src/App.tsx      application shell

## Visual QA

After globe or HUD changes, test the initial view, a zoomed-in globe view, and
the state after selecting a point. The globe labels use Three.js text, and the
graticule and trajectory use native Three.js line primitives to avoid rectangular
WebGL artifacts.
