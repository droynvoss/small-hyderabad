# ![Small Hyderabad](.github/readme-banner.jpg)

[![Three.js](https://img.shields.io/badge/Three.js-3D-17191b?style=for-the-badge&logo=threedotjs)](https://threejs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-22.x-32684e?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vercel](https://img.shields.io/badge/Vercel-ready-17191b?style=for-the-badge&logo=vercel)](https://vercel.com/docs/frameworks/frontend/vite)
[![License](https://img.shields.io/badge/License-GPLv3-926239?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](LICENSE)

An interactive isometric map of Hyderabad. Start at Hussain Sagar, search for a building or station, or roll the dice to explore. Zoom in for hand-built landmark models, street-level detail, and night lighting.

Drag to pan, scroll or pinch to zoom, and right-drag or use the rotate button to change the view. **City**, **Aircraft**, **Metro**, and **Railway** focus the map on different activity. Lighting follows Hyderabad local time by default and also has manual presets. Share links preserve the view and its settings.

## Run locally

Use Node.js 22.12 or a later 22.x release.

```sh
npm ci
npm run dev
```

The intro replays on each development reload. Use `npm test` for the checks and `npm run build` followed by `npm run preview` to inspect the production bundle.

With the development server running and Chrome, Chromium or Edge installed, run `npm run test:map` before pushing map changes. It checks fixed street routes, water and terrain across zoom levels, and a mobile detail card. Use `npm run test:map -- --list` to list cases, `--case hitec-ramp` to run one browser scene, or `--mobile` to replay all scenes in a touch viewport. A failed scene prints a replay link and saves a screenshot in `.cache/map-regressions`. Set `MAP_TEST_URL` for a different local dev URL or `MAP_TEST_CHROME` to point to a browser executable.

## Deploy on Vercel

Import the GitHub repository as a Vite project. The included configuration builds to `dist` and deploys the aircraft position and route functions under `/api`. The map data is bundled with the repository.

The build uses [smallhyd.com](https://smallhyd.com) for canonical links, the social preview image, and the sitemap. Set `SITE_URL` to override the origin. Enable Web Analytics in your Vercel project to count page views on the hosted site.

### Aircraft data

The map combines recent aircraft reports by identity and estimates motion for short gaps. Last-known aircraft are labelled while the feed reconnects. Airport surface movement depends on receiver coverage. Select an aircraft to see its recent track and any available route.

| Optional server environment variable | What it enables |
| --- | --- |
| `FLYITALY_ADSB_API_KEY` | Supplemental position reports and recent callsign routes. [Get a FlyItaly ADS-B key](https://flyitalyadsb.com/data/api/#get-an-api-key) |
| `AIRLABS_API_KEY` | Origin and destination for the current callsign when available. [AirLabs flight API](https://airlabs.co/docs/flight) |
| `AIRLABS_POSITION_INTERVAL_SECONDS` | Optional position backup using the AirLabs key. Leave unset unless your plan supports this polling interval. [AirLabs position API](https://airlabs.co/docs/flights) |
| `ADSB_LOL_API_KEY` and `ADSB_LOL_REQUESTS_PER_DAY` | A token and its assigned daily quota for steadier adsb.lol updates. [adsb.lol API](https://www.adsb.lol/docs/open-data/api) |

Copy `.env.example` to `.env.local` for local keys. On Vercel, enter them in the project’s Environment Variables settings. Keep keys on the server. The map works without keys through the public adsb.lol feed. adsb.fi is available for personal, noncommercial use through `ADSB_FI_ENABLED=true`. [adsb.fi](https://adsb.fi/)

### Railway timetables

Express and MMTS trains move on published schedules in Hyderabad time. The express details panel shows the stops, consist, and schedule source. MMTS replays 88 passenger schedules checked on 5 December 2026, including weekend exceptions and overnight journeys. Northbound services continue toward Gowdavalli and Medchal beyond the visible map. Run `node scripts/refine-transit.mjs` to include the surveyed MMTS connections and `python scripts/fetch-mmts-timetable.py` to regenerate the replay. [South Central Railway timetable](https://accesscloud.in/mmts.pdf) · [Passenger timetable example](https://erail.in/train-enquiry/47156)

## Data and credits

- Roads, rails, land cover, and the ORR are © OpenStreetMap contributors under ODbL 1.0. [OpenStreetMap copyright](https://www.openstreetmap.org/copyright) · [Geofabrik extract](https://download.geofabrik.de/asia/india/southern-zone.html) · [ORR relation](https://www.openstreetmap.org/relation/5634923)
- Overture Maps supplies building footprints with inputs from Google Open Buildings, Microsoft ML Buildings, and OpenStreetMap. Google Research’s Open Buildings 2.5D supplies additional estimated heights. Overture and modelled height data use ODbL 1.0. The dataset manifests record versions and coverage. [Overture attribution](https://docs.overturemaps.org/attribution/) · [Open Buildings 2.5D](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1)
- Four supplemental Kaman Road footprints adapt Google Open Buildings V3 geometry via VIDA’s combined dataset, under ODbL 1.0. [VIDA dataset](https://source.coop/vida/google-microsoft-osm-open-buildings)
- Terrain was produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved. [Copernicus DEM licensing](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM#Licensing)
- The ORR land-cover palette adapts ESA WorldCover 2021 v200 to the map’s colors and masks currently mapped managed surfaces. © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. [Dataset](https://doi.org/10.5281/zenodo.7254221) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- The mainland and IIT Hyderabad terrain washes use equal-weight monthly composites of 2025 Sentinel-2 L2A reflectance. Rebuild either area with `scripts/bake-annual-terrain.py`, using `--western` for the extension and a separate cache for each extent. Contains modified Copernicus Sentinel data (2025). [Copernicus Sentinel-2](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2) · [Earth Search collection](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a)
- Contains data provided by Hyderabad Metro Rail Ltd. Metro positions are estimated from the published timetable. Railway, road traffic, and boat movement are simulated. [HMRL open data](https://hmrl.co.in/open-data/)
- Aircraft feeds are provided by FlyItaly ADS-B (CC BY-SA 4.0), adsb.lol (ODbL 1.0), adsb.fi, and AirLabs where configured. [FlyItaly ADS-B](https://flyitalyadsb.com/data/api/) · [adsb.lol](https://www.adsb.lol/docs/open-data/api) · [adsb.fi](https://adsb.fi/) · [AirLabs](https://airlabs.co/)
- Landmark architecture is illustrated. Published references include civic and heritage drawings, ground and aerial photographs, and mapped geometry. [Bansilalpet Stepwell restoration](https://kshetraconsultants.in/project/bansilalpet-stepwell/) · [Durgam Cheruvu bridge](https://www.lntecc.com/our-businesses/transportation-infrastructure/) · [Hyderabad district tourism](https://hyderabad.telangana.gov.in/tourist-places/)
- The KBR canopy tiles and Nehru Zoo canopy data adapt canopy height estimates from Meta and World Resources Institute (2026), Version 2 High Resolution Canopy Height Maps (CHMv2). Source imagery © 2016 Vantor. [Dataset](https://registry.opendata.aws/dataforgood-fb-forestsv2/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Inter is distributed under the SIL Open Font License. Phosphor icons are distributed under the MIT License. [Inter licence](public/licenses/inter/LICENSE) · [Phosphor licence](public/licenses/phosphor/LICENSE)
- The Deccan Birds Aviary uses the animated [Scarlet macaw by Animundo](https://animundo.app/animals/scarlet_macaw/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The map scales and poses the rig and recolors a blue-and-gold variant.
- The KTM 390 Duke motorcycle adapts NNTCAD’s [CC0 model](https://cults3d.com/en/3d-model/game/ktm-duke-390-3d-model-motorcycle-3d-model-free-download-diy-print-3d). The map version is simplified, rescaled, and painted black and orange. The Banjara Hills showroom also uses Motocross 3D’s [KTM 450 EXC](https://sketchfab.com/3d-models/ktm-450-exc-d4a99a39c0ff48378ba47af8f8b74dea) and espero7757’s [KTM 790 Adventure R Rally (2020)](https://sketchfab.com/3d-models/ktm-790-adv-r-rally-2020-0ec0d02e4ae949ba8840207aca8e5c3c), both [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Both were simplified, rescaled, and converted to vertex colors for the map.

## Showroom display vehicles

These display vehicles use the models credited below under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The meshes were simplified, grounded, scaled to metres, and converted to baked vertex colors for the close-up showroom views.

| Model | Creator | Source |
| --- | --- | --- |
| Volkswagen Golf GTI | giuffridamassimino | [Sketchfab](https://sketchfab.com/3d-models/volkswagen-golf-gti-d576cd566ab74a37bfb4168c5348c21a) · [Objaverse copy](https://huggingface.co/datasets/allenai/objaverse/blob/main/glbs/000-031/d576cd566ab74a37bfb4168c5348c21a.glb) |
| VW Beetle Florida v2 | Libau Media (robinmikart) | [Sketchfab](https://sketchfab.com/3d-models/vw-beetle-florida-v2-aa3c40db85234d1c9b261c5734ea99a9) · [Map Madness adaptation](https://github.com/freaxnx01/game-rhyflitzer/blob/main/assets/beetle.LICENSE.md), repainted for the map |
| 1975 Porsche 911 Turbo | Lionsharp Studios | [Sketchfab](https://sketchfab.com/3d-models/free-1975-porsche-911-930-turbo-8568d9d14a994b9cae59499f0dbed21e) |
| Royal Enfield Classic 350 | Mansoor | [Sketchfab](https://sketchfab.com/3d-models/royal-enfield-classic-350-f6495bfbffe443e89c499a2ba8766c88) |
| Mahindra Thar 4×4 | MB Mahesh | [Sketchfab](https://sketchfab.com/3d-models/thar-4x4-66ee970b18014c98a1750064b65657b0) |
| Mahindra Scorpio | Gouravsuthar | [Sketchfab](https://sketchfab.com/3d-models/indian-car-scorpio-3d-model-for-free-4905188a9985423db9c9b67ec97a7c29) |
| Mercedes-AMG GT Roadster | Res1n | [Sketchfab](https://sketchfab.com/3d-models/mercedes-amg-gt-roadster-30255e1d942a455e970e7c776998f695) |
| Ducati Panigale V4 | ROY | [Sketchfab](https://sketchfab.com/3d-models/ducati-panigale-v4-47f87e3d70f644289e34cbff91255d0c) |
| 2022 Suzuki Baleno | tonielpro520 | [Sketchfab](https://sketchfab.com/3d-models/2022-suzuki-baleno-118b0c8c99a04a7da06d7afefac445b5) |
| Triumph Street Triple Motorcycle | Emm | [Sketchfab](https://sketchfab.com/3d-models/triumph-street-triple-motorcycle-78d2e5aee3e14d3c9233cc0ce71dee11) |
| Honda Africa Twin Low Poly | KidBi-Gaming | [Sketchfab](https://sketchfab.com/3d-models/honda-africa-twin-low-poly-game-ready-3d-model-58419276f8d3406cab5524b20124271e) |
| 2011–13 Toyota Kijang Innova 2.0 G | untitled.vvti | [Sketchfab](https://sketchfab.com/3d-models/2011-13-toyota-kijang-innova-20-g-tgn40-3069bcbb3ee843a0bd2aa148c7a43130) |
| BMW M4 Competition M Package | SRT Performance | [Sketchfab](https://sketchfab.com/3d-models/bmw-m4-competition-m-package-5c0a2dafb1ad408d9fc9eeef9aee531b) |
| BMW X5 (G05) | BMW Car IT GmbH | [BMW Digital Car 3D](https://github.com/bmwcarit/digital-car-3d/tree/master/G05) |
| Audi R8 | wallon | [Sketchfab](https://sketchfab.com/3d-models/audi-r8-e17e438f076f4427a58d93aa779edaed) |

The Porsche model's display floor and clearcoat overlay were removed and its body was recolored. Body, glass, and tire colors were added to the unpainted Baleno mesh, and the Honda frame was recolored.

## License

Copyright © 2026 Small Hyderabad contributors. The application code and original artwork are available under the [GNU General Public License version 3](LICENSE) (GPL-3.0-only), without warranty. Third-party datasets, fonts, and dependencies retain their own licences.

Inspired by [Tiny SFO](https://tinysfo.com/), [Small SF](https://smallsf.com/), and [Isometric SF](https://isometricsf.com/).
