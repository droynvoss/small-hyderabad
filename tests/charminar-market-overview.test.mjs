import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { Raycaster, Vector3 } from 'three';
import { createServer } from 'vite';

test('Charminar overview paving is grounded and stays until the detailed street replaces it', async t => {
  const server = await createServer({
    root: fileURLToPath(new URL('../', import.meta.url)),
    configFile: false,
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  t.after(() => server.close());
  const { createMarketOverview } = await server.ssrLoadModule('/src/charminar-market-overview.ts');
  const { TerrainField } = await server.ssrLoadModule('/src/terrain.ts');
  const { marketLaneHeight, kamanLaneHeight, marketPlazaHeight } =
    await server.ssrLoadModule('/src/charminar-market-layout.ts');
  const data = new URL('../public/data/', import.meta.url);
  const meta = JSON.parse(await readFile(new URL('terrain.json', data), 'utf8'));
  const raw = gunzipSync(await readFile(new URL(meta.demUrl, data)));
  const terrain = new TerrainField(meta, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  const tile = JSON.parse(gunzipSync(await readFile(new URL('buildings/0_2.json.gz', data))));
  const detail = { value: 0 };
  const overview = createMarketOverview(terrain, tile.buildings, detail);

  // A portrait share view uses ~260 vertical world units. Before any site
  // detail is available the same paving should still be present.
  overview.update(260);
  assert.equal(overview.mesh.visible, true);
  const shader = {
    uniforms: {},
    vertexShader: '#include <common>\n#include <project_vertex>',
    fragmentShader: '#include <common>\n#include <alphamap_fragment>\n#include <alphatest_fragment>',
  };
  overview.mesh.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.availableCoverage.value, 1);
  assert.equal(shader.uniforms.siteCoverage, detail);
  assert.match(shader.fragmentShader, /threshold < siteCoverage \|\| threshold >= availableCoverage/);

  // Cast into each paved section of the actual terrain and tile. The detail
  // handoff uses these same light offsets from the rendered terrain.
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 4);
  for (const [x,z,height] of [[88.94,480.31,marketLaneHeight],
    [103.02,478.13,kamanLaneHeight],[104.56,473.45,kamanLaneHeight],
    [106.17,464.02,kamanLaneHeight],[102.42,483.03,marketPlazaHeight]]) {
    const surface = terrain.sampleSurface(x, z);
    ray.ray.origin.set(x, surface + 2, z);
    const hit = ray.intersectObject(overview.mesh, false)[0];
    assert.ok(hit, `paving at ${x}, ${z}`);
    assert.ok(Math.abs(hit.point.y - surface - height) < .001);
  }
  assert.ok(overview.mesh.geometry.attributes.position.count < 2400, 'one light mesh for the paving surfaces');

  overview.update(37);
  assert.equal(overview.mesh.visible, true, 'retain overview while the near model is late');
  detail.value = .5;
  overview.update(37);
  assert.equal(overview.mesh.visible, true, 'keep complementary mask during the fade');
  detail.value = 1;
  overview.update(37);
  assert.equal(overview.mesh.visible, false);
  detail.value = .5;
  overview.update(140);
  assert.equal(overview.mesh.visible, true, 'reverse zoom follows the same handoff');
  detail.value = 0;
  overview.update(420);
  assert.equal(overview.mesh.visible, false);
});
