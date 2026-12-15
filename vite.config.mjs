import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import { GET as getFlightRoute } from './api/flight-route.mjs';
import { GET as getLiveFlights } from './api/live-flights.mjs';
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
  'sailing-annexe-layout.ts','city-site-footprint-index.json','kbr-perimeter-index.json','koti-abids-footprints.json','kukatpally-index.json','metro-nearby-index.json','station-context-index.json',
  'heritage-ground-survey.json','heritage-addition-footprints.json','surveyed-precinct-ownership.json','surveyed-retired-footprints.json',
  'mahindra-boundary-footprints.json','mahindra-campus-footprints.json','bits-campus-footprints.json','osmania-expansion-footprints.json','musi-footprints.json','nizampet-footprints.json','thammidikunta-retired-footprints.json','tech-precinct-index.json','west-campus-index.json','workyard-index.json',
]);

const vegetationData=new Set(['vegetation-meshes.json','shade-trunk.json','braou-canopy.json']);
const transportRenderers=new Set([
  'motion.ts','road-vehicle-art.ts','live-transport.ts','observed-aircraft.ts',
  'airport-activity.ts','airport-pavement.ts','airport-service.ts','airport-taxi.ts','airport-flight-demo.ts',
]);

function westernMapRevision() {
  const directory = new URL('./public/data/extensions/iit-hyderabad/', import.meta.url);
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

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (command === 'serve') {
    for (const key of transportEnvKeys) {
      if (process.env[key] === undefined && env[key] !== undefined) process.env[key] = env[key];
    }
  }

  return {
    define: {
      'import.meta.env.WEST_MAP_REVISION': JSON.stringify(command === 'build' ? westernMapRevision() : ''),
      'import.meta.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG': JSON.stringify(env.VERCEL_OBSERVABILITY_CLIENT_CONFIG ?? ''),
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.endsWith('/three/build/three.core.js')) return 'three-core';
            if (id.endsWith('/three/build/three.module.js')) return 'three-webgl';
            const source=id.lastIndexOf('/src/');
            if (source<0) return;
            const file=id.slice(source+5);
            if (siteFootprintData.has(file)) return 'map-site-footprints';
            if (vegetationData.has(file)) return 'map-vegetation-data';
            if (transportRenderers.has(file)) return 'map-transport';
            if (file==='express-service-roster.json'||file==='express-rail-corridors.json') return 'express-rail-data';
            if (file==='showroom-places.ts'||file==='showroom-survey.json') return 'map-showrooms';
            if (file==='raidurg-venue-places.ts'||file==='hitec-campus-places.ts'||file==='raidurg-neighbor-layout.ts'||file==='hotel-district-places.ts'||file==='hills-public-sites-places.ts'||file==='banjara-roadside-places.ts'||
              ['jubilee-venue-places.ts','jubilee-venue-index.json','jubilee-venue-corrections.json'].includes(file)) return 'map-west-site-catalog';
            if (file==='uoh-campus-index.json'||file==='uoh-campus-places.ts'||file==='uoh-campus-footprint-corrections.json') return 'map-uoh-catalog';
            if (file==='osmania-campus-infill-index.json'||file==='osmania-campus-infill-places.ts') return 'map-osmania-catalog';
            if (file==='city-life-places.ts'||file==='city-life-footprints.json'||file==='metro-nearby-places.ts'||file==='campus-site-places.ts'||file==='falaknuma-map-corrections.json') return 'map-campus-base-catalog';
            if (file==='manuu-campus-index.json'||file==='manuu-campus-places.ts'||file==='manuu-map-corrections.json'||file==='manuu-neighbourhood-places.ts'||file==='manuu-neighbourhood-index.json') return 'map-manuu-catalog';
            if (file==='iiit-campus-building-index.json'||file==='iiit-campus-places.ts'||file==='iiit-campus-corrections.json') return 'map-iiit-catalog';
            if (file==='campus-infill-places.ts'||file==='campus-infill-index.json'||file==='boulder-ownership.json') return 'map-campus-infill';
            if(file==='commercial-places.ts'||file==='commercial-footprints.json')return 'map-commercial-places';
            if (file==='city-site-places.ts') return 'map-site-catalog';
            if (file==='western-streetscape-places.ts'||file==='kbr-perimeter-places.ts'||file==='gudimalkapur-places.ts'||file==='tech-precinct-places.ts'||file==='sunnam-cheruvu-place.ts') return 'map-west-site-catalog';
            if (file==='sunnam-cheruvu-layout.ts') return 'map-west-site-catalog';
            if (file==='places.ts') return 'map-places';
          },
        },
      },
    },
    plugins: [
      siteMetadata(env),
      {
        name: 'hyderabad-local-transport-endpoints',
        configureServer: addTransportEndpoints,
        configurePreviewServer: addTransportEndpoints,
      },
    ],
  };
});
