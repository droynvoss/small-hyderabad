# Small Hyderabad rendering roadmap

Work on dev in this order. Keep the isometric camera, the WebGL renderer, recognisable landmarks and the city's existing daylight palette. Record decisions and the next experiment here after each pass. Keep reference projects and benchmark captures outside version control.

## First checkpoint

The first pass runs on the existing Three.js renderer with no new dependencies or map assets. Missing previews near the camera now take priority over upgrades. Traffic uploads only changed ranges of paint and opacity. The first lighting experiment adds a little warmth near the base of shaded masonry.

The new sun-aware bounds reduced visible building-shadow batches in a fixed Begumpet view from 15 to 8 by day and 15 to 11 at sunset. The longer sunset shadows still covered almost as many triangles. These counts only measure building shadows.

In headless Chrome at 1080 × 740, road updates averaged 19–25 ms per call during combined panning and zooming in Begumpet, versus 10–11 ms in close pans. Compare the same route from a settled view, preserving vehicle density, signal behaviour and track alignment.

Two runs per build against `22962d9` gave mixed results. The p95 draw intervals in milliseconds were 89 and 76 before, 82 and 78 after for close pans. With zoom they were 127 and 112 before, 136 and 104 after. The first zoom runs differed in loaded geometry. Repeat on hardware before drawing conclusions about frame time.

## Traffic and destination checkpoint

- Road poses reuse the lane tangent, road width and contact shadow direction. A coarse lookup skips distant turn conflicts. Nearby vehicles still run the exact tests.
- A local CPU replay used production routes around Begumpet with a synthetic slope, fixed clock and no building obstructions. The two versions agreed on vehicle counts and all 200,882 instance transforms across 420 frames. Median motion time fell from 5.64 to 5.27 ms during close pans and from 15.50 to 15.21 ms during combined pan and zoom. The latter p95 stayed near 27.5 ms. These timings exclude rendering.
- Desktop flights can use idle time to build the selected district offscreen. The centre tile yields to browser input between batches where supported. Mobile keeps its existing in-flight behaviour. The normal mount and fade still control visibility.
- In local headless Chrome, the first search from Begumpet to Hyatt Hyderabad Gachibowli reached the street readiness threshold after 3.84 s before this change and 3.02 and 3.14 s in two runs after. The camera arrived in about 1.23 s. Replacing Charminar with Greenpark after 280 ms reached the second location with the roads ready. No traffic appeared before the readiness gate. Search p95 frame intervals remained high at 128 and 132 ms versus 112 ms in the initial run. Treat these as observations on one machine.

## Waterfront and regional streets checkpoint

The centre road or railway batch now yields back to browser input between work slices when the camera is settled and the browser supports it. The same two local searches reached street readiness at 2.08 and 2.03 s. Their p95 frame intervals were 116 and 110 ms, with peaks over 150 ms. Both reversals to Greenpark had streets ready on arrival. Neither run displayed traffic before the gate opened. Readiness improved in this sample, but long frames remain.

I compared the New York waterfront and the four Lucerne surface studies in the [City Kit film and prompt](https://themini.world/city-kit/). Keep geometry and the camera fixed while comparing surface finishes. Look for the point where a reflection touches its object, broken highlights on the water, and legible materials without a global tint. The [deck.gl refinement strategy](https://deck.gl/docs/api-reference/geo-layers/tile-layer#refinementstrategy) informs how to retain a useful preview while detail loads. The [many.town prompt](https://github.com/many-town/many-town/blob/main/PROMPT.md) informs the survey checklist in phase 4. Keep measured dimensions separate from inferred finishes.

## Facades and boats checkpoint

The sky tint on glass uses the existing pigment texture and the angle of the wall. Recess shading uses the window mask and the direction of existing face edges. These are illustrations of reflected light and contact shade. The pass adds no screen capture or global colour adjustment. Compare the upper and lower panes at WaveRock by day and night and check the lighter signs in Abids and Charminar.

At Durgam Cheruvu, retain the dock positions and sailing route. The sail cuts, paint, seats, mooring lines and contact shade are illustrative. Separate the waterline from the moving rig so the wake stays on the lake. Keep the full activity group under 1,200 triangles and at most 17 meshes, including the jetty shade. The pedal boats remain in the existing static artwork batch. All four Hussain Sagar motorboats kept level wakes over 120 sampled positions.

In desktop Chrome, the same close jetty view went from 93 to 90 draws and 429,949 to 429,687 triangles, holding at 12 textures. Two pan and zoom passes before and after had 17 ms median drawn-frame intervals and 19 and 18 ms p95. The paired Begumpet pan and zoom runs measured 96 and 73 ms p95 before, 93 and 64 ms after. An intermediate run exceeded 300 ms and the slowdown did not reproduce in either of two repeats. Close pans measured 56 and 38 ms before, 59 and 44 ms in the final sequence and 24 and 27 ms in isolation. The variance rules out a reliable speedup claim.

## KBR canopy checkpoint

The [City Kit tree prompt](https://themini.world/city-kit/) inspired the overlapping tufts and whole-crown lighting. Follow [many.town’s distinction between evidence and inference](https://github.com/many-town/many-town/blob/main/PROMPT.md#L130-L143) and [deck.gl’s guidance on buffer reuse](https://deck.gl/docs/developer-guide/performance#minimize-data-changes). Keep the 4,248 fitted positions in the KBR comparison. The survey gives scale and coverage. Branching, crown shapes and leaf colours are illustrative. The close forest mesh now uses 81 triangles per tree, down from 111. Indexed tufts share vertices, and the dapple reuses the existing pigment texture. The two tree levels overlap between spans 70 and 94. Their world transforms match. A sloping contact shadow replaces the bright polygon around each trunk.

At the pond, total submitted triangles fell from 447,785 to 434,351 at span 15. Shadow batches added two draws for 95 total, with eight textures unchanged. Close pans held at a 17 ms median and a 19 ms p95. In a same-browser comparison at span 68, the settled view used 1,151,918 triangles instead of 1,258,791 with 415 draws in both. Combined pan and zoom gave p95 draw intervals of 72 and 63 ms before, 34 and 33 ms after. Separate launches produced 32–33 ms before and 62–63 ms after, with large swings in road update time as well. These are headless desktop samples, insufficient to claim a frame rate improvement.

## Street scale and water checkpoint

Keep a standing adult near 1.76 m at street level. Compare moving traffic with parked vehicles and check standing passengers as service density changes. Check the same junction at day and night for the blended ramp surface and pavement clearance. The gathering uses the existing walker batches and one local mesh.

## Return visits and geometry

Bound the inactive tile cache even when the next view needs no new meshes. Reserve up to half of it for recently focused districts. Repeated box details share indexed buffers during assembly, and completed road batches release their temporary arrays as they finish.

Across three circuits of five destinations in local Chrome, the median of the five per-stop p95 frame intervals went from 120 to 102 ms on first visits and 90 to 86 ms on the final circuit. Evicting strictly by recency increased median street readiness on return from 0.94 to 1.62 seconds. Keeping focused tiles brought it back to 0.95 seconds. Resident tiles fell from 17 to 12 at the last stop. Peak JS heap was essentially unchanged at 933–934 MiB. These are single-run comparisons. Some individual stops still stalled.

## Street loading and camera movement

- Build the selected district's base geometry during spare browser time, even if a previous district is waiting for its shaders. Keep unfinished meshes out of the scene. During a desktop flight, allow extra work near arrival only while frames keep up. A frame over 34 ms pauses the extra work for 130 ms.
- Compute normals and bounds directly from packed map geometry. Skip offscreen road draws and flag updates. Break up large woodland, park and exhibition builds and prepare the instanced passenger shader before showing the first crowd.

One paired local Chrome run at 1080 × 740 started at Begumpet and visited Durgam Cheruvu, Nampally, Hyatt Gachibowli, Greenpark and Hussain Sagar twice. Median street readiness on the first circuit changed from 1.61 to 1.65 s. The starting district around Greenpark was already cached on the baseline return and had to reload on the second build. Across the four new destinations, the median changed from 1.82 to 1.72 s. This measures navigation after startup.

The median of per-stop p95 draw intervals changed from 88 to 79 ms on the first circuit and 82 to 60 ms on repeat visits. Durgam Cheruvu still hit 214 ms on first approach. In Begumpet, combined pan and zoom p95 rose from 68 to 81 ms and pan alone from 67 to 69 ms, even as peak intervals fell from 135 to 110 ms and 111 to 103 ms respectively. Earlier runs varied enough to reverse some results. Repeat on hardware before claiming a sustained improvement.

## Street views, school grounds and rail crossings

Cull facade batches and projected shadows with their world bounds. The shadow bounds follow the sun, including terrain slope. The first five-stop comparison gave mixed results. Median warm-stop p95 intervals fell from 115 to 36 ms, while median first-visit street readiness went from 1.53 to 1.99 s. An isolated repeat measured 101 ms and 2.03 s respectively. Gesture timings still varied substantially. Road and vehicle grade sampling now uses a shared 2D grid, so distant crossings are skipped.

At Hyderabad Public School, check the four gates, Shaheen steps and canal wall against the same road and water data. For railway crossings, intersect both tiled streets and regional roads with each track, cluster parallel spans and inspect [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) before assigning the grade. Aerial views can establish which way is above the other at many crossings. They cannot certify individual barriers or operating hours. Recheck the industrial sidings around Lallaguda and Moula Ali and minor access paths with dated street-level references. Keep survey imagery and tools out of the build.

The crossing inventory now accounts for 503 active road–track intersections after runtime road corrections. There are 177 road-over-rail hits, 250 road-under-rail hits, 46 gated hits and 30 yard or plain crossing hits. Parallel tracks count separately. Neredmet gets its clearance from the elevated tracks alone. Four obsolete Safilguda hits are excluded. Confirm the two residential breaks near Malkajgiri and the northern approach with street imagery before assigning pedestrian access.

On a local Chrome desktop circuit, the largest new buffer upload per render fell from 17.1 to 8.2 MiB. Splitting the school masonry and packing normals and colours reduced bytes but peak allocation calls rose from 565 to 704. Median first-visit street readiness went from 2.27 to 1.50 s across five destinations. Repeat visits held near 0.95 s. The median of six Begumpet gesture p95 intervals went from 114 to 79 ms. These are single before/after runs and include driver variability.

## January 2 comparison with main (9ffdc53)

The renderer now starts preparing a distant destination during idle time even from the city overview. It retries a missed idle slot. Traffic can reuse poses at intermediate zoom while the view is moving. On context restore, reacquire the shader completion extension before polling programs.

Two local desktop Chrome runs per revision used a 1080 × 740 viewport, reversing the order for the second pair. Each run covered six Begumpet zoom and pan gestures, then first and repeat visits to Durgam Cheruvu, Nampally, Hyatt Gachibowli, Greenpark and Hussain Sagar. Street readiness means the camera arrived, road coverage exceeded 98% and traffic had road data. It excludes startup and the last decorative details.

| Measure | Main | Dev |
| --- | ---: | ---: |
| Median first visit to ready streets | 2.67 s | 1.17 s |
| Median return to ready streets | 1.59 s | 0.94 s |
| Median of gesture p95 draw intervals | 114 ms | 77.5 ms |
| Longest gesture draw interval | 619 ms | 280 ms |
| Median of return visit p95 frame intervals | 40.2 ms | 46.0 ms |

The second main run had smoother gestures than the second dev run. Peak sampled JS heap ranged from 926 to 1,351 MiB on main and 991 to 1,057 MiB on dev. Treat timings and memory as observations from this machine. The 63 custom terrain samples below local grade match main exactly across 28 sites.

**Resume here.** Profile return visits and first-draw stalls at Nampally and Begumpet. Recheck simultaneous landmark and district uploads, especially near the first zoom. Measure on a real phone before adding tree species. Retain the 81-triangle close tree budget and confirm ambiguous crossings against recent street imagery.

## 1. Navigation and streaming · in progress

- [x] Cache shadow bounds for the projected sun direction. Keep moving aircraft separate.
- [x] Give missing buildings near the focus priority over upgrades to visible previews. Retain one representation until the next one is ready, including lit windows.
- [x] Skip redundant vehicle colour uploads.
- [x] Profile vehicle visibility, lane placement and road height sampling separately from buffer uploads.
- [x] Profile distant searches and rapid reversals. Verify that an abandoned destination cannot mount in the new view.
- [x] Check failed tile retries, road and rail readiness, long tasks and peak memory across repeated journeys.

## 2. Miniature lighting and materials · first experiment alongside phase 1

- [x] Try restrained ground bounce on shaded masonry, retaining cool sky light and the existing colour grade. Protect glass, painted signs, white roofs and night lights.
- [x] Introduce filtered variation in tile, folded metal and concrete finishes. Compare close views at Greenpark in Begumpet.
- [x] Use a shared two-channel wind texture for lakes, streams and ponds. Break up highlights at three scales. Keep bank masks fixed and filter small waves before they shimmer.
- [x] Test reflections of the Buddha island, Mir Alam Arch Bund and Durgam Cheruvu bridge on desktop. Reuse the projection while panning or zooming. Rebuild after rotation settles. Mobile uses the ripple shader alone.
- [x] Compare contact shade and facade depth at WaveRock, Begumpet, Abids and Charminar without a full-screen blur.
- [x] Refine dinghies, pedal boats, pier shadows and motorboat wakes within the existing drawing budget.

## 3. Landscapes · in progress

- [x] Test layered woodland crowns and terrain-following shade at KBR with shared, distance-sensitive meshes.
- [ ] Compare neem, banyan and flowering silhouettes at verified individual plantings. Preserve clearance and distant silhouettes.
- [x] Reduce reflection wobble near banks and shorten wakes as boats berth. Recheck Mir Alam Arch Bund, Durgam Cheruvu, Hussain Sagar and the Lumbini ferry lights.

## 4. Mapping tools · offline review

- [x] Retire the temporary frontage inspector after the approach review. Keep survey instrumentation out of browser builds. The production build checks for diagnostic modules and remaining geometry hooks.
- [x] Compare claimed and modelled footprints in both directions, heights, tenants, ownership and access. Run `node scripts/check-landmark-clearance.mjs --spatial`, then `python scripts/spatial-review.py .cache/spatial-review.jsonl` with DuckDB Spatial installed locally. See `.cache/spatial-review.review.json`.
- [x] Validate the same local-metre format with a read-only Small Kolkata sample. The local export covered 107 tiles, 675 profiles and 117 tenant links. No duplicate owners or missing hosts surfaced. One footprint and 36 heights need review. The sample lacked road and entrance data.

The Hyderabad survey includes villa walls, workshop sheds and stepped buildings above podiums. Across 3,830 sites, there were no duplicate owners, missing hosts or centreline crossings among 4,879 paths and 7,106 wall runs. Verify clear widths separately. Of 2,999 comparable sites, 433 have under 65% coverage in at least one direction. Another 429 comparisons were incomplete. Review the 473 height flags and the 243 sites without a nearby road match. Courtyards, raised floors and service lanes can explain differences. Verify gates against imagery before moving them.

## Repeatable comparisons

With Vite running, set `MAP_TEST_URL` to the local server and run `node scripts/measure-map.mjs`. Chrome records two circuits in `.cache/map-performance.json`. Cold means the first visit after booting at Begumpet. The prelink and capture timers measure CPU time submitting work. JS heap samples exclude GPU memory.

Durgam's first desktop reflection took 27 ms in the baseline. In the final run the renderer spent 5.7 ms preparing the target and linking its materials, then 2 ms submitting the capture. Both lakes reused their projections on return. Across five stops the final p95 frame intervals ranged from 35.5 to 137.2 ms on first visits and 19.4 to 28.3 ms on repeats. Earlier runs varied considerably. The last run peaked at 1,172 MiB of JS heap and ended at 613 MiB. Repeat before attributing any improvement in overall responsiveness.

Use matched cameras at Begumpet (close pan and combined zoom), Financial District (Hyatt and adjacent sites), Charminar (masonry), KBR (canopies), Hussain Sagar (water and dusk) and RGIA (overview and night lights). Include MGBS for the skywalk and a far-away search. Compare cold and warmed runs separately, using median and p95 intervals between drawn frames. Test a real phone before promoting any expensive effect. Run TypeScript, unit tests and relevant browser regressions per pass. Run the full map suite before release.

References for independently implemented ideas include [many.town](https://github.com/many-town/many-town), [deck.gl tile refinement](https://deck.gl/docs/api-reference/geo-layers/tile-layer) and [MiniWorld City Kit](https://themini.world/city-kit/).
