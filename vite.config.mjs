import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import { GET as getFlightRoute } from './api/flight-route.mjs';
import { GET as getLiveFlights } from './api/live-flights.mjs';
import { mapDistribution, surveyDevPlugin } from './scripts/map-distribution.mjs';
import { siteMetadata } from './scripts/site-metadata.mjs';

const transportEnvKeys = [
  'FLYITALY_ADSB_API_KEY',
  'AIRLABS_API_KEY',
  'AIRLABS_POSITION_INTERVAL_SECONDS',
  'ADSB_FI_ENABLED',
  'ADSB_LOL_API_KEY',
  'ADSB_LOL_REQUESTS_PER_DAY',
  'FLIGHT_CACHE_CONVEX_SITE_URL',
  'FLIGHT_CACHE_SECRET',
];

const siteFootprintData=new Set([
  'gundla-footprints.json','kattedan-index.json','freight-index.json','raj-index.json','synergy-index.json','industrial-belt-index.json','industrial-landmark-index.json',
  'compound-infill.json','sainikpuri-footprint-corrections.json','metro-clearance.json','precinct-edge-footprints.json','khajaguda-building-massing.json',
  'cantonment-footprints.json','minister-road-footprints.json','sailing-annexe-layout.ts','city-site-footprint-index.json','kbr-perimeter-index.json','koti-abids-footprints.json','kukatpally-index.json','metro-nearby-index.json','station-context-index.json',
  'heritage-ground-survey.json','heritage-addition-footprints.json','surveyed-precinct-ownership.json','surveyed-retired-footprints.json',
  'mahindra-boundary-footprints.json','mahindra-campus-footprints.json','bits-campus-footprints.json','osmania-expansion-footprints.json','musi-footprints.json','nizampet-footprints.json','thammidikunta-retired-footprints.json','tech-precinct-index.json','west-campus-index.json','workyard-index.json',
]);

// These catalogs are all eagerly preloaded. Bundle their small indexes
// together while leaving the detailed campus models on demand.
const campusCatalog=new Set([
  'ecil-area-places.ts',
  'district-cinema-places.ts','district-recreation-places.ts','district-shrine-places.ts','district-garden-places.ts','saket-villas.json',
  'lane-east-places.ts','lane-market-places.ts','lane-heritage-places.ts',
  'fringe-places.ts','wonderla-layout.ts','neighbourhood-places.ts','neighbourhood-footprints.json',
  'outer-district-roads.json','financial-precinct-roads.json',
  'financial-precinct-places.ts','financial-precinct-index.json','outer-district-places.ts','outer-district-index.json',
  'uoh-campus-index.json','uoh-campus-places.ts','uoh-campus-footprint-corrections.json',
  'osmania-campus-infill-index.json','osmania-campus-infill-places.ts',
  'minister-road-places.ts','city-life-places.ts','city-life-footprints.json','metro-nearby-places.ts','campus-site-places.ts','falaknuma-map-corrections.json',
  'manuu-campus-index.json','manuu-campus-places.ts','manuu-map-corrections.json','manuu-neighbourhood-places.ts','manuu-neighbourhood-index.json',
  'iiit-campus-building-index.json','iiit-campus-places.ts','iiit-campus-corrections.json',
  'campus-infill-places.ts','campus-infill-index.json','boulder-ownership.json',
]);

const vegetationModules=new Set(['vegetation-meshes.json','shade-trunk.json','braou-canopy.json','kbr-canopy.ts','regional-trees.ts']);
const transportRenderers=new Set([
  'rail-display.ts','level-crossings.ts','rail-crossing-models.ts','motion.ts','road-vehicle-art.ts','live-transport.ts','observed-aircraft.ts',
  'begumpet-detail.ts','airport-activity.ts','gate-service.ts','airport-pavement.ts','airport-service.ts','airport-taxi.ts','airport-flight-demo.ts',
]);

function extensionRevision(id) {
  const directory = new URL(`./public/data/extensions/${id}/`, import.meta.url);
  const hash = createHash('sha256');
  const files = readdirSync(directory, { withFileTypes: true }).filter(file => file.isFile()).map(file => file.name).sort();
  for (const name of files) hash.update(name).update('\0').update(readFileSync(new URL(name, directory)));
  return hash.digest('hex').slice(0, 12);
}

function addTransportEndpoints(server) {
  for (const [path, handle] of [['/api/live-flights', getLiveFlights], ['/api/flight-route', getFlightRoute]]) {
    server.middlewares.use(path, async (request, response, next) => {
      if (request.method !== 'GET') {
        response.writeHead(405, { Allow: 'GET' });
        response.end();
        return;
      }
      try {
        const upstream = await handle(new Request(new URL(request.url ?? '/', 'http://localhost')));
        response.writeHead(upstream.status, Object.fromEntries(upstream.headers));
        response.end(await upstream.text());
      } catch (error) {
        next(error);
      }
    });
  }
}

export default defineConfig(async ({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const distribution=command==='build'?mapDistribution(env.MAP_ASSET_ORIGIN):undefined;
  if (command === 'serve') {
    for (const key of transportEnvKeys) {
      if (process.env[key] === undefined && env[key] !== undefined) process.env[key] = env[key];
    }
  }

  return {
    // Ignored local builds can contain thousands of generated place pages.
    // Only the app entry needs dependency discovery and the live file watcher.
    optimizeDeps:{entries:['index.html']},
    server:{watch:{ignored:['**/.cache/**']}},
    define: {
      'import.meta.env.MAP_ORIGIN': JSON.stringify(distribution?.origin??''),
      'import.meta.env.MAP_ASSETS': JSON.stringify(distribution?.urls??{}),
      'import.meta.env.WEST_MAP_REVISION': JSON.stringify(command === 'build' ? extensionRevision('iit-hyderabad') : ''),
      'import.meta.env.RESERVOIRS_REVISION': JSON.stringify(command === 'build' ? extensionRevision('reservoirs') : ''),
      'import.meta.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG': JSON.stringify(env.VERCEL_OBSERVABILITY_CLIENT_CONFIG ?? ''),
    },
    build: {
      copyPublicDir: !distribution,
      rollupOptions: {
        onwarn(warning, warn) {
          // This is a client-only build. Base UI also ships React Server Component directives.
          if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('use client') &&
              warning.id?.replaceAll('\\', '/').includes('/node_modules/@base-ui/')) return;
          warn(warning);
        },
        output: {
          manualChunks(id) {
            if (id.endsWith('/three/build/three.core.js')) return 'three-core';
            if (id.endsWith('/three/build/three.module.js')) return 'three-webgl';
            const source=id.lastIndexOf('/src/');
            if (source<0) return;
            const file=id.slice(source+5);
            // Keep shared layouts with the catalog that references them at boot.
            if (file==='raidurg-skywalk-layout.ts'||file==='raidurg-walk-layout.ts'||file==='gudimalkapur-hall-layout.ts') return 'map-west-site-catalog';
            // The western extension always requests these pairs together.
            if (file==='iit-hyderabad-places.ts'||file==='nh65-places.ts') return 'western-places';
            if (file==='iit-hyderabad-road-corrections.json'||file==='iit-hyderabad-landcover.json') return 'western-surveys';
            if (siteFootprintData.has(file)) return 'map-site-footprints';
            if (vegetationModules.has(file)) return 'map-vegetation-data';
            if (['airline-wordmarks.json','airline-art.ts','aircraft-livery.ts','branded-aircraft-paint.ts',
              'airframe-mesh.ts','aircraft-kind.ts','helicopter-model.ts','aircraft-lights.ts','aircraft-shadows.ts','flight-airports.json'].includes(file)) return 'map-liveries';
            // Group fixed street elements with facades. Keep canopy meshes
            // in the vegetation chunk so the shell does not preload tree data.
            if (['civic-structures.ts','street-lights.ts','traffic-signals.ts','road-signals.mjs',
              'neighbourhood-facades.ts','building-art.ts','block-context.ts','district-art-palette.ts','road-finish.ts','solar-shadow.ts',
              'map-road-canopies.ts','street-terraces.ts','tree-crown.ts','woodland.ts','landmark-ink.ts'].includes(file)) return 'map-facades';
            if (transportRenderers.has(file)) return 'map-transport';
            if (file==='express-service-roster.json'||file==='express-rail-corridors.json') return 'express-rail-data';
            if (file==='showroom-places.ts'||file==='showroom-survey.json') return 'map-west-site-catalog';
            if (file==='raidurg-venue-places.ts'||file==='hitec-campus-places.ts'||file==='raidurg-neighbor-layout.ts'||file==='hotel-district-places.ts'||file==='hills-public-sites-places.ts'||file==='banjara-roadside-places.ts'||
              ['jubilee-venue-places.ts','jubilee-venue-index.json','jubilee-venue-corrections.json'].includes(file)) return 'map-west-site-catalog';
            if (campusCatalog.has(file)) return 'map-campus-catalog';
            // Shared small helpers used across the opening scene and lazy districts.
            if (['site-props.ts','crane-rig.ts','tower-crane.ts','construction-frame.ts','stadium-lighting.ts','site-pedestrians.ts',
              'district-tree-art.ts','parked-fleet.ts','school-signs.ts','southeast-art.ts','streetscape-model-kit.ts',
              'landmark-boundary-kit.ts','campus-arrivals.ts','campus-landscape.ts'].includes(file)) return 'map-site-props';
            if (file==='map-assets.ts'||file==='map-data.mjs'||file==='map-delivery.mjs') return 'map-resources';
            if(file==='commercial-places.ts'||file==='commercial-footprints.json')return 'map-west-site-catalog';
            if (['central-district-places.ts','north-district-places.ts','west-district-places.ts','east-district-places.ts',
              'north-avenue-places.ts','east-avenue-places.ts','west-avenue-places.ts',
              'high-rise-places.ts','high-rise-index.json','west-campus-places.ts','health-city-survey.json','north-parade-places.ts','west-parade-places.ts','east-parade-places.ts',
              'kbr-row-places.ts','begumpet-row-places.ts','panjagutta-row-places.ts','western-and-station-sites.ts','factory-places.ts','estate-places.ts','industrial-landmark-places.ts','fuel-places.ts','waterfront-places.ts'].includes(file)) return 'map-west-site-catalog';
            // Keep the independent neighbourhood lists cacheable separately
            // from the shared site registry and the renderer.
            if (/^(?:kattedan|gundla|freight|madhapur-campus|academy|kbr-(?:infill|nw|ne|se)|local-halls|township|industrial-works|small-works|sainikpuri-avenue|as-rao|neredmet|high-street|jubilee-dining|banjara-dining|luna-(?:east|west|cafes)|district)-(?:places\.ts|index\.json)$/.test(file))
              return 'map-neighbourhood-catalog';
            if (file==='old-city-block-index.json'||file==='secunderabad-block-index.json')return 'map-site-footprints';
            // Keep station and north corridor edits from invalidating the entire shared site list.
            if (/^(?:metro-street|blue-metro|east-metro|west-metro|bowenpally|kompally-more|suchitra|trimulgherry|raam)-(?:places\.ts|index\.json|pins\.json)$/.test(file))
              return 'map-corridor-catalog';
            // Keep the industrial and township directory independent of the central
            // catalog. Full parcels and facade geometry stay in lazy model chunks.
            if (/^(?:industrial-belt|industrial-landmark|workyard|western-court|shamshabad-belt|sathamrai|yamjal-belt|synergy|raj|rajendranagar|bazaar-row|marriott-quarter|paradise-row|ranigunj(?:-james|-moksh|-tank)?|mg-west|sagar-(?:east|south|west))-(?:places\.ts|index\.json)$/.test(file))
              return 'map-precinct-catalog';
            if (file==='city-site-places.ts') return 'map-site-catalog';
            if (file==='western-streetscape-places.ts'||file==='kbr-perimeter-places.ts'||file==='gudimalkapur-places.ts'||file==='tech-precinct-places.ts'||file==='sunnam-cheruvu-place.ts') return 'map-west-site-catalog';
            if (file==='sunnam-cheruvu-layout.ts') return 'map-west-site-catalog';
            if (file==='places.ts') return 'map-places';
          },
        },
      },
    },
    plugins: [
      distribution?.plugin,
      surveyDevPlugin(),
      {
        name: 'exclude-map-diagnostics',
        apply: 'build',
        generateBundle(_, bundle) {
          for (const chunk of Object.values(bundle)) {
            if (chunk.type !== 'chunk') continue;
            const diagnostic = chunk.moduleIds.find(id =>
              /\/src\/(?:map-regression-probe|frontage-inspector|frontage-review)\.[cm]?[jt]s\b/.test(id) ||
              /\/scripts\/(?:spatial-review|spatial-export|measure-map|check-landmark-clearance)\.mjs\b/.test(id) ||
              /\.test\.[cm]?[jt]s\b/.test(id));
            if (diagnostic) this.error('Development module in client build: ' + diagnostic);
            if (/\.audit\??\.(?:drives|boundaries|roadEdges)\b/.test(chunk.code))
              this.error('Offline landmark survey code in ' + chunk.fileName);
          }
        },
      },
      await siteMetadata(env),
      {
        name: 'hyderabad-local-transport-endpoints',
        configureServer: addTransportEndpoints,
        configurePreviewServer: addTransportEndpoints,
      },
    ],
  };
});
