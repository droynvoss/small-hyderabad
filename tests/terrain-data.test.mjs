import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { project } from '../src/geo.mjs';
import { elevationSamples, unpackGzip } from '../src/map-data.mjs';

const data = new URL('../public/data/', import.meta.url);

test('the bundled Copernicus grid encodes local terrain with north-up registration', async () => {
  const terrain = JSON.parse(await readFile(new URL('terrain.json', data), 'utf8'));
  const packed = await readFile(new URL(terrain.demUrl, data));
  const raw = await (await unpackGzip(new Response(packed))).arrayBuffer();
  const heights = elevationSamples(raw, terrain.width, terrain.height, terrain.demEncoding);
  assert.ok(terrain.maxElevationMeters - terrain.minElevationMeters > 200);

  const at = (lon, lat) => {
    const [x, z] = project(lon, lat);
    const column = Math.round((x - terrain.xMin) / (terrain.xMax - terrain.xMin) * (terrain.width - 1));
    const row = Math.round((z - terrain.zMin) / (terrain.zMax - terrain.zMin) * (terrain.height - 1));
    return terrain.elevationOffsetMeters +
      terrain.elevationUnitMeters * heights[row * terrain.width + column];
  };
  const lake = at(78.473, 17.428);
  const airport = at(78.429, 17.239);
  assert.ok(lake > 500 && lake < 530, `Hussain Sagar elevation: ${lake} m`);
  assert.ok(airport > lake + 60, `RGIA terminal elevation: ${airport} m`);
});
