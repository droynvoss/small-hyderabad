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

After editing a landmark covered by `scripts/landmark-previews.mjs`, run `node scripts/landmark-previews.mjs` to refresh its zoomed-out model. Production delivers these models in the region file on R2. Featured gallery images are separate WebP renders in `public/place-previews/`, grouped by category in `src/featured-landmarks.json`.

Run `npm run check:clearance` to check district building trims and replay detailed landmark geometry locally. It flags deeply embedded trees and parked vehicles, street centrelines through solid structures, and duplicate sign placements. It skips external meshes and moving objects, so check close views in the browser too.

With the development server running and Chrome, Chromium or Edge installed, run `npm run test:map` before pushing map changes. It checks fixed street routes, water and terrain across zoom levels, and a mobile detail card. Use `npm run test:map -- --list` to list cases, `--case hitec-ramp` to run one browser scene, or `--mobile` to replay all scenes in a touch viewport. A failed scene prints a replay link and saves a screenshot in `.cache/map-regressions`. Set `MAP_TEST_URL` for a different local dev URL or `MAP_TEST_CHROME` to point to a browser executable.

## Convex and discovery

The map loads from its static assets. The changelog fetches eight entries at a time when opened, and search shows local matches while querying an indexed place catalog for wider results. Featured uses a local list and checks for changes when you interact with the gallery or search. Each feature has a shipped fallback when Convex is unavailable or unseeded.

The internal release seed adds missing changelog and featured entries and publishes the indexed search catalog. Existing dashboard edits are preserved. To change which modeled places are promoted, adjust `enabled` in the `featuredPlaces` table. Use existing modeled place IDs and ship a matching preview for any new featured place.

### Local development

In one terminal, run the local backend. Choose **Local** if the Convex CLI asks where to develop. To work locally without a Convex account, use the anonymous mode documented below.

```powershell
npm install
$env:CONVEX_AGENT_MODE = 'anonymous'
npm run convex:dev -- --run releaseSetup:seed
```

In a second terminal, run `npm run dev`. The Convex CLI writes the public `VITE_CONVEX_URL` into the ignored `.env.local`. Restart Vite after changing it. Keep the Convex terminal running while testing. Open **About → Changelog** and use **Show older updates** to verify a second page. The browser only requests changelog data when you open that tab. Check the category tabs and model previews in Featured. Search results use location and transit icons.

### Cloud development

Create a project at [Convex Dashboard](https://dashboard.convex.dev). To develop against your own cloud development deployment, clear anonymous mode, sign in, and select the existing project with **Cloud** as the development target.

```powershell
Remove-Item Env:CONVEX_AGENT_MODE -ErrorAction SilentlyContinue
npx convex account login
npm run convex:dev -- --configure existing --dev-deployment cloud --run releaseSetup:seed
```

### Vercel Preview and Production

Set `main` as the Vercel project’s Production Branch. Deployments from `dev` use the Preview environment. Keep `npm run build:vercel` as the build command from `vercel.json`.

| Vercel scope | Environment variable | Value |
| --- | --- | --- |
| Preview | `CONVEX_DEPLOY_KEY` | Preview deploy key from the Convex project settings |
| Production | `CONVEX_DEPLOY_KEY` | Production deploy key with `deployment:deploy` and `deployment:functions:runInternalActions` permissions from the production Convex deployment’s settings |
| Development | `CONVEX_DEPLOY_KEY` | Leave unset. The local or cloud development selection provides the URL. |

Paste each key directly into the matching Vercel scope as a secret. The build supplies the matching public `VITE_CONVEX_URL` to Vite. Consult the [Convex Vercel deployment guide](https://docs.convex.dev/production/hosting/vercel) for the current dashboard labels.

1. Deploy the `dev` Preview and confirm its logs show a Convex preview deployment. Convex runs the release seed when it creates the preview backend. For an existing preview, refresh the data manually after a release-data change with `npx convex run --preview-name dev releaseSetup:seed` from a signed-in terminal. Check the changelog, featured previews, and search.
2. Merge the reviewed changes to `main`. After both builds succeed, the Vercel build queues an internal Convex action. It checks the public production marker on `https://smallhyd.com` every 30 seconds for up to 15 minutes. Only the matching live release with matching backend data runs the idempotent seed. Preview, failed and superseded builds cannot publish to production.
3. Check Convex logs for `Published production release`. If promotion takes longer than 15 minutes, verify the deployment is live before using `npx convex run --prod releaseSetup:seed` for recovery. Open the production changelog and check that the request goes to the production Convex URL. You can also edit live release entries in the Convex dashboard.

## Deploy on Vercel

Import the GitHub repository as a Vite project. The included configuration builds to `dist` and deploys the aircraft position and route functions under `/api`. The map data is bundled with the repository.

The build uses [smallhyd.com](https://smallhyd.com) for canonical links, the social preview image, and the sitemap. Set `SITE_URL` to override the origin. Production and local builds generate a dedicated share image for every landmark. Vercel previews keep all landmark URLs and use the home image for places without model previews to save deployment storage. Enable Web Analytics in your Vercel project to count page views on the hosted site.

### Optional Cloudflare R2 map hosting

Set `MAP_ASSET_ORIGIN=https://assets.smallhyd.com` in Vercel to serve hashed map assets from R2. Use a bare HTTPS origin. Allow public GET and HEAD requests from your site and preview hosts in the bucket's CORS policy. The deployment keeps same-origin fallback copies.

#### Automatic uploads

1. In [Cloudflare R2](https://developers.cloudflare.com/r2/api/tokens/), create an **Object Read & Write** token scoped to the map bucket only.
2. In Vercel project settings, add the following variables for **Production**. To publish from Preview too, add them separately for **Preview → dev** only. Keep write access off other preview branches and forks. Only enable uploads for trusted code.
3. Push to `dev` or merge to `main`. The existing `npm run build:vercel` command runs the upload after the app builds and before the production release marker is published. Check the build log for `R2 map:` and the upload counts.

| Variable | Vercel type | Value |
| --- | --- | --- |
| `R2_ACCOUNT_ID` | Config | The 32-character account ID from the R2 S3 endpoint |
| `R2_BUCKET` | Config | `smallhyd-map` |
| `R2_ACCESS_KEY_ID` | Secret | R2 Access Key ID |
| `R2_SECRET_ACCESS_KEY` | Secret | R2 Secret Access Key |

Keep both credentials out of Git and client variables. The uploader lists `assets/map/`, creates only missing objects and retains old hashes for cached clients and rollbacks. It checks new files plus one region and tile through the public origin. Upload or verification errors stop the deployment. An unchanged build normally uploads zero files.

#### Manual uploads and rollback

With all four `R2_*` settings omitted, the build skips uploads. Local `npm run build` never uploads. To publish manually, copy `dist/assets/map/` to `assets/map/` with the original bytes, filenames and `Cache-Control: public, max-age=31536000, immutable`. Keep `.gz` files as raw gzip data without HTTP content encoding.

Run `node scripts/check-map-mirror.mjs https://assets.smallhyd.com --all` for a read-only audit against the matching build. To return to same-origin hosting, remove the four upload variables and `MAP_ASSET_ORIGIN`, then redeploy.

### Aircraft data

Vercel can reuse recent aircraft snapshots and route lookups through Convex. The direct feed continues to work while the cache is unconfigured.

| Variable | Vercel | Convex |
| --- | --- | --- |
| `FLIGHT_CACHE_CONVEX_SITE_URL` | Config. Copy the matching deployment's HTTP Actions URL. | The dashboard displays the HTTP Actions URL. No separate entry is needed. |
| `FLIGHT_CACHE_SECRET` | Secret. Use the same value as on the matching Convex deployment. | Add it under Deployment Settings → Environment Variables. |

In Convex, select the actual deployment and open **Settings → URL & Deploy Key**. Copy the origin ending in `.convex.site`. The app appends `/flight-cache` itself. The `.convex.cloud` URL is for the browser client.

The cache is optional. For production, generate a secret locally in PowerShell and paste it into both the production Convex deployment and Vercel’s **Production** scope. Add the matching HTTP Actions URL in Vercel.

    node -p "require('node:crypto').randomBytes(32).toString('hex')" | Set-Clipboard

Leave both cache variables unset on Preview unless you need to test the cache. For a test, use a separate secret and the current preview’s URL, scoped to **Preview → dev**. Update the pair when the preview is replaced. Redeploy the affected Vercel environment, open Aircraft and check the matching Convex logs for requests to POST /flight-cache.

For an optional local cache test, use the local `VITE_CONVEX_SITE_URL` from `.env.local` as the value of `FLIGHT_CACHE_CONVEX_SITE_URL` in the same file. Set a third, local-only `FLIGHT_CACHE_SECRET` in the file and on the local Convex deployment. Restart Vite after editing the file. Keep flight secrets server-side and outside Git.

The map combines reports by aircraft identity and estimates turns, climbs and runway movements between updates. The flight card shows the age of the last report. Estimated taxi routes and stands at RGIA and Begumpet are for display only. The aircraft mesh uses the same versioned map assets and same-origin fallback as the terrain.

To compare tracking against another checkout, run `node scripts/replay-flight-gaps.mjs recording.ndjson ../other-checkout/src` with one saved `/api/live-flights` response per line. The replay runs offline. Keep recordings out of Git.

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
- KBR Park uses [Peacock 3D Model by Pratham Ambre](https://sketchfab.com/3d-models/peacock-3d-model-28890ebd5b7a400d85a1477007053bd0) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The map simplifies and recolours the mesh, separates the train and feet, and adds wings and flight animation.
- The Sardar Sarvai Papanna Goud monument adapts [The Bronze Horseman by kubarta](https://sketchfab.com/3d-models/the-bronze-horseman-c6c1a656aa3d416ca4c8f75fb3034703) ([Zenodo copy](https://zenodo.org/records/10262411), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). The map removes the rock pedestal, reshapes the rider and adds a turban, spear, reins and bronze patina to the simplified mesh.
- The Malakpet racehorse adapts [Race Horse by vinish.dev](https://vinish.dev/free-3d-models/horses) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Geometry and textures were simplified for the map, and only the gallop clip is shipped.
- The KTM 390 Duke motorcycle adapts NNTCAD’s [CC0 model](https://cults3d.com/en/3d-model/game/ktm-duke-390-3d-model-motorcycle-3d-model-free-download-diy-print-3d). The map version is simplified, rescaled, and painted black and orange. The Banjara Hills showroom also uses Motocross 3D’s [KTM 450 EXC](https://sketchfab.com/3d-models/ktm-450-exc-d4a99a39c0ff48378ba47af8f8b74dea) and espero7757’s [KTM 790 Adventure R Rally (2020)](https://sketchfab.com/3d-models/ktm-790-adv-r-rally-2020-0ec0d02e4ae949ba8840207aca8e5c3c), both [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Both were simplified, rescaled, and converted to vertex colors for the map.

## Showroom display vehicles

These display vehicles use the models credited below under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The meshes were simplified, grounded, scaled to metres, and converted to baked vertex colors for the close-up showroom views. Moving cars, motorcycles and scooters use separately built low-poly geometry, with a shared silhouette across street zoom levels, helmeted riders and working lights.

| Model | Creator | Source |
| --- | --- | --- |
| 2022 Škoda Kodiaq TSI 330 | 007 (tangwang920) | [Sketchfab](https://sketchfab.com/3d-models/2022-skoda-kodiaq-tsi-330-552f742607924f58a7b64fbc4a5a1744), exterior only, repainted |
| 2025 Škoda Octavia RS | tonielpro520 | [Sketchfab](https://sketchfab.com/3d-models/2025-skoda-octavia-rs-5c1ffc9110464efd8181fc51598814a7), exterior only, repainted |
| Škoda Kushaq | pranoy1392 | [Sketchfab](https://sketchfab.com/3d-models/kushaq-material-ccf0c286b9b44c35a2cc9bea835fe5cb) · [Objaverse copy](https://huggingface.co/datasets/allenai/objaverse/blob/main/glbs/000-018/ccf0c286b9b44c35a2cc9bea835fe5cb.glb), wheels, glazing, trim and paint added |
| Kia Seltos SX-TGDI 2021 | Siddharth K | [Sketchfab](https://sketchfab.com/3d-models/kia-seltos-sx-tgdi-2021-7b57354723d945cd864cda2cf0f5447d) |
| 2021 Tata Safari | BHP3D, based on work by Tata Motors India and MODDING BEAST | [Sketchfab](https://sketchfab.com/3d-models/2021-tata-safari-3051714dba91468f9d3f4f15305c2541) |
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
