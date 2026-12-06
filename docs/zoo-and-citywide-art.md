# Small Hyderabad citywide art and zoo pilot

December 5, 2026

## A painted city at three scales

The citywide paint uses the colour and scale hierarchy of Deccan miniature painting. Large landforms, water and district silhouettes establish the composition. Nearer in, the eye follows darker road ribbons, shore edges and building bases. At street and exhibit scale, contact shading, masonry and plant silhouettes carry the detail. The motifs are drawn with the map's own geometry and materials. Regional variation comes from terrain, building use and canopy shape. Surveyed landmarks keep their own palettes. [The Met’s Golconda painting study](https://www.metmuseum.org/perspectives/games-of-scale) · [Marbled Elephant](https://www.metmuseum.org/art/collection/search/825641)

| Scale | Shared WebGL treatment | What the zoo adds |
| --- | --- | --- |
| Park and district | Broad pigment, cool shadow ink, terraced contours and painted water edges give terrain and water a readable silhouette. | Tree belts make the safari, lake margin and visitor paths easier to pick out against the open grazing ground. |
| Walk and block | Facade tints, darker bases, roof edges and layered foliage identify edges and routes. | Plant masses, shade roofs, footpaths and fences distinguish individual enclosures. |
| Enclosure and street | The geometry and surface breakup read through the existing orthographic camera and solar lighting. | Coat patterns and species proportions, darker perch timber, shaded keeper shelters and barriers belong to the same scene. |

View-based detail avoids drawing every animal as a dense textured mesh at park zoom. The detail batches share a mesh per appearance and receive transforms and gait phase as instance data. The renderer considers habitat bounds before requesting a model and loads up to four models at once. A shared, feathered contact shadow grounds the animals without adding them to a dynamic shadow map. The simplified silhouettes and detailed meshes use the same ground positions, headings and size classes through the zoom transition. Shaders remain on the Three.js WebGL path. [Three.js InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html)

## Zoo scenery and imagery

The canopy starts from 1,117 crown candidates derived from the approximately 1 m CHMv2 canopy height raster. The bake masks buildings, lake surfaces and the area outside the zoo. The map rejects candidates that obstruct paths, rails or exhibits. Heights and canopy clusters come from the raster, while neem, tamarind, banyan and palm silhouettes are visual interpretations of the park's vegetation. The candidate data weighs about 25 kB. Meta and World Resources Institute, CHMv2 (2026), adapted for this map. Source imagery © 2016 Vantor. [Dataset](https://registry.opendata.aws/dataforgood-fb-forestsv2/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [CZA master plan and species list](https://cza.nic.in/uploads/documents/zoos/plan/english/Master%20Plan%20Nehru%20Zoological%20Park%2C%20Hyderabad.pdf#page=12)

| Scene | Visible reference and how it informed the model |
| --- | --- |
| Giraffe paddock | Corrugated gabled shade and chain link from the ground photograph. Aerial imagery shows the public trail through the old modeled footprint, so the modeled fence now stays on its north side. [Ground photograph](https://timesofindia.indiatimes.com/city/hyderabad/lack-of-security-cover-makes-zoo-a-prey-for-smugglers/articleshow/69315342.cms) · [World Imagery](https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer) |
| Elephant yard | Concrete bathing wall and posts, a rocky approach and planting along the enclosure edge. [Elephant yard photograph](https://indianexpress.com/article/cities/hyderabad/hyderabad-zoo-elephant-death-behaviour-care-practices-9644616/) |
| Hippos and big cats | Sandy hippo bank and rust-coloured retaining walls, red shelter entrances and shaded rock ledges in the cat yards. [Hippo photograph](https://commons.wikimedia.org/wiki/File:Hippopotamus_at_Nehru_Zoological_park,_Hyd.jpg) · [White tiger enclosure photograph](https://www.thehansindia.com/news/cities/hyderabad/nehru-zoo-park-remains-a-safe-haven-for-big-cats-556494) |
| Aviary and reptile area | Curved aviary hoops and the sculpted red rock at the reptile entrance. [Aviary photograph](https://independent-travellers.com/india/hyderabad/nehru_zoological_park/187.php) · [Reptile portal photograph](https://independent-travellers.com/india/hyderabad/nehru_zoological_park/206.php) |

The photographs informed new geometry and materials. Exact fence lines, keeper structures and individual tree species still have gaps in coverage. The visitor groups follow the mapped public paths, with the existing miniature train and safari circuit running separately.

## Animal models

The Central Zoo Authority's master plan and inventory identify the animals represented here. The park photos and zoological references guide visible differences such as the Asiatic lion's smaller mane, the rhino's shoulder folds and single horn, and the white stockings of the gaur. Counts, sex mixes and behaviour in the scene are illustrative. [CZA master plan](https://cza.nic.in/uploads/documents/zoos/plan/english/Master%20Plan%20Nehru%20Zoological%20Park%2C%20Hyderabad.pdf) · [Zoo adoption list](https://hyderabadzoo.com/adoption/) · [CZA 2023–24 inventory](https://www.cza.nic.in/uploads/documents/inventory/inventoryreport2324.pdf) · [Chester Zoo’s Asiatic lion reference](https://www.chesterzoo.org/animals/asiatic-lion) · [Wildlife Institute of India’s rhino studbook](https://digitalrepository.wii.gov.in/server/api/core/bitstreams/1c090a99-b2ad-4167-b732-a8830364646f/content)

| Map animals | Mesh ancestry and changes |
| --- | --- |
| Tiger, white tiger, elephant, giraffe and hippo | Retained the existing painted GLBs. White tigers use the Bengal tiger mesh with a separate coat treatment. |
| Lion and lioness | Adapted the [lion](https://mint.gg/free-3d-models/african-lion) and [lioness](https://mint.gg/free-3d-models/african-lioness) meshes, reshaping the male's mane and belly profile towards the Asiatic lion. |
| Sloth bear, leopard, macaque and ostrich | Painted and rescaled the [sloth bear](https://mint.gg/free-3d-models/sloth-bear), [leopard](https://mint.gg/free-3d-models/leopard), [rhesus macaque](https://mint.gg/free-3d-models/rhesus-macaque) and [ostrich](https://mint.gg/free-3d-models/ostrich). |
| Rhino, gaur and deer | Used [black rhinoceros](https://mint.gg/free-3d-models/black-rhinoceros), [Cape buffalo](https://mint.gg/free-3d-models/cape-buffalo) and [fallow deer](https://mint.gg/free-3d-models/fallow-deer) shapes as the basis for painted local approximations. Sculpted the rhino's neck and shoulder folds, the gaur's hump and horn angle, and narrowed the deer's antlers. |
| Hyena, rhea, otter, crocodile and waterbird | Added a striped coat to a [hyena](https://mint.gg/free-3d-models/spotted-hyena) base, reshaped and recoloured the ostrich for the rhea, and adapted [river otter](https://mint.gg/free-3d-models/river-otter), [American alligator](https://mint.gg/free-3d-models/american-alligator) and [pelican](https://mint.gg/free-3d-models/brown-pelican) geometry for the named exhibits. |

The 14 additional GLBs use 384 px painted texture plates and quantized geometry. Each keeps roughly 3,500–4,200 triangles and a single matte material. They are adaptations of Mint's CC0 assets. Motion is procedural and is still a simplified gait, especially for the crouching macaques and the species shown near water. The source animals used as a base vary in anatomical fidelity. [Mint model library](https://mint.gg/free-3d-models) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

## Comparison views

| View | Camera target (longitude, latitude) | View span |
| --- | --- | ---: |
| Park overview | 78.44532, 17.35083 | 130 |
| Singos Tank and the carnivore loop | 78.44626, 17.35002 | 42 |
| Giraffe paddock | 78.44792, 17.35400 | 14 |

The same map bearings, tilt and daylight mode are used for the previous build and the pilot. The blue-green shadow ink is also checked at Secunderabad by day and night, where the contrast needs to hold across a district without competing with the lit buildings. The rendered regressions cover the Exotic Aviary, Singos Tank, Mir Alam Tank arches, Jubilee Bus Station frontage and the Greenlands road merge. Browser captures use software WebGL and record appearance and loading, with frame pacing on a physical device unmeasured.
