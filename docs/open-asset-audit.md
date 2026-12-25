# Open assets for close zoom

The baked animal, scooter and rickshaw GLBs in `public/models/painted` use one material apiece and have no animation clips. The map already uses those lighter meshes alongside procedural geometry. The comparisons below use the triangle counts from the local GLBs and the source publishers’ model metadata and previews. The Bengal tiger entry also uses an inspection of the downloaded GLB.

## Telangana bus fleet

`public/models/painted/bus-close.glb` combines Tevy’s CC0 [Non-step City Bus](https://tevy.dev/models/non-step-city-bus) and [Low-Floor City Bus](https://tevy.dev/models/city-bus) v1 LOD2. The adapted models use left-side boarding, custom roof equipment and a shared four-row texture for City Ordinary, Express, Pushpak and Green Metro Express. The timetable identifies airport services. Vehicle assignments on other routes are illustrative.

## Models and materials worth adapting

| Map asset | Open source | Visible improvement | Work to fit the map |
| --- | --- | --- | --- |
| Zoo Indian elephant, 3,682 triangles | [Elephant by SDPM Esare](https://sketchfab.com/3d-models/elephant-e0755e38063b4de0b152be78c6da99b5), 39,394 triangles, CC BY 4.0 | More defined Asian elephant head, ears, trunk folds, tusks and feet. | Strongest animal candidate. Retopologize a close tier, grade the skin to the map’s palette and confirm articulation before use on moving animals. |
| Road auto-rickshaw, 5,130 triangles | [Ahmedabad auto-rickshaw by Doron Altaratz](https://sketchfab.com/3d-models/indian-auto-rickshaw-ahmedabad-gujarat-india-9075b08e08b149f099f601c3a239cfa1), 116,743 triangles, CC BY 4.0 | LiDAR scan resolves the canopy, passenger bench, windscreen, fenders and front wheel from a real Indian vehicle. | Isolate the vehicle from the wall and pavement. Rebuild the window and wheels as separate parts, retain the measured proportions and paint a Hyderabad livery. |
| Procedural road buses | [Indian Bus by Parth](https://sketchfab.com/3d-models/indian-bus-67b7998f0f3341a8a96655f96adc1a77), 50,337 triangles, CC BY 4.0 | Detailed wheel hubs, framed windows and visible rows of seats. | Use as a geometry source for a conventional city-bus variant. Check the body against the matching Telangana buses and replace the livery and destination boards. Instance the optimized exterior and use interior detail at close zoom. |
| Procedural park and zoo trees | [Island Tree 01 by Rico Cilliers and Rob Tuytel](https://polyhaven.com/a/island_tree_01), about 4 million triangles in the source, CC0 | Separate trunk, forks, roots and foliage provide a much more legible near-camera silhouette. | Use the trunk and branch shapes as a donor for a small number of shade trees. Match local crown proportions and foliage to reference imagery. Bake textures and reduce branch geometry before using the models in the existing tree batches. |
| Procedural brick walls and paving on close landmark models | [Brick Wall 003 by Dimitrios Savva and Rob Tuytel](https://polyhaven.com/a/brick_wall_003) and [Pavement 04 by Jan Burghardt](https://polyhaven.com/a/pavement_04), CC0 | Real mortar recesses and subtle variations in the brick and paver surfaces. | Use small normal and roughness tiles alongside the map's controlled colors. Match the brick bond or paving pattern to site photographs before applying it. |
| Procedural pedestrians on market and park paths | [MakeHuman core assets](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md), CC0 | More believable body proportions, hands, faces, hair and a choice of body shapes. | Generate a small set of people, make locally appropriate clothes, bake the palette and animate a shared walk cycle. Check licenses separately for add-on clothes or hair. |

## Candidates that need a closer check

| Map asset | Open source | Check before using |
| --- | --- | --- |
| Zoo crocodile, 3,608 triangles | [Crocodile by Beerus](https://sketchfab.com/3d-models/crocodile-high-quality-a242e4634a234d3fb909c54b2c39d7b8), 22,154 triangles, CC BY 4.0 | The preview has very clear scales, scutes, teeth and jaw forms. Confirm the species and snout shape against the enclosure reference, and verify the file’s rig and clips before using it on an animated animal. |
| Zoo tiger, 3,930 triangles | [Bengal tiger by 3DAssets.dev](https://3dassets.dev/assets/exotic-wildlife-hd-bengal-tiger-cbb738df), 20,068 triangles, CC0 | The 402 KiB GLB has six materials, a texture, geometry for the markings and no rig. The publisher reports AI involvement. Check the head, feet and coat against photographs and the existing model before choosing it for a close pose. |
| KBR and zoo path edges | [Single Root by Jenelle van Heerden](https://polyhaven.com/a/single_root), 114,000 triangles, CC0 | Detailed bark and ground contact could improve exposed roots at a few camera-accessible sites. Crop it to the terrain and derive a smaller mesh before use. |

The current GLB loader keeps a single mesh with one standard material. A multi-part asset such as the tiger needs a baked material atlas or a loader that retains its full mesh hierarchy. The existing geometry gives each asset a useful distance tier. CC BY 4.0 sources require a creator credit, license link and indication of modifications. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Close models in the map

The three Sketchfab downloads in the first table require authenticated access. These are the source files used in this pass.

| In the map | Source and license | Adaptation |
| --- | --- | --- |
| Elephant Odyssey | [Mint Asian Elephant](https://mint.gg/free-3d-models/asian-elephant), CC0 | Rebuilt the close mesh at 9,208 triangles from the same original used to produce the earlier proxy. Repainted the skin and kept ground contact, enclosure movement and the existing procedural gait. |
| Moving auto-rickshaws | [Mint Auto Rickshaw](https://mint.gg/free-3d-models/auto-rickshaw), CC0 | Rebuilt the close mesh at 8,158 triangles with a warmer yellow body and dark trim. Aligned the wheelbase footprint to the existing road pose. |
| Red city buses and Jubilee Bus Station activity | [Mint Red City Bus](https://mint.gg/free-3d-models/red-city-bus), CC0 | Recolored the geometry in muted fleet colors, matched the existing bus length and reduced it to 7,530 triangles. The close mesh follows the existing road and bay transforms. |
| Selected mature KBR and zoo trees | [Poly Haven Island Tree 01](https://polyhaven.com/a/island_tree_01), CC0 | Extracted and simplified the scanned trunk and forks to 712 triangles, then fitted them to the local trees. The existing canopy shapes still determine the tops and spread. |

Hyderabad street photographs guided the yellow and black auto-rickshaw and cream and red bus paint. [Hyderabad auto-rickshaws](https://commons.wikimedia.org/wiki/Category:Auto-rickshaws_in_Hyderabad,_India) · [TSRTC City Ordinary bus](https://commons.wikimedia.org/wiki/File:TSRTC%27s_City_Ordinary_Bus.jpg)

## Additional Hyderabad models available online

| Source | Listed rights and availability | Potential use |
| --- | --- | --- |
| [Birla Mandir by bhagathartworks](https://sketchfab.com/3d-models/birla-mandir-hyderabad-860aac06b215421f81466935cd8304dd) | CC BY 4.0, downloadable with sign-in, 38,411 triangles | Compare the stepped tower and roof ornament against the temple already in the map. |
| [State Life Insurance Building by Abdulsalam1](https://sketchfab.com/3d-models/state-life-insurance-building-hyderabad-4e1aad285f31416599d4d4ad789e58c2) | CC BY 4.0, downloadable with sign-in, 3,716 triangles | The State Life regional address is on Thandi Sarak in Hyderabad, Sindh. [State Life contact directory](https://www.statelife.com.pk/index.php/en/page/contacts-us) |
| [Charminar by Shreyas](https://sketchfab.com/3d-models/charminar-bb880d064036496ca14ebac08a243af0) and [Charminar by Dolores](https://sketchfab.com/3d-models/charminar-hyderabad-82603f1fe3ed4c31b37786e2bc2b63b0) | CC BY 4.0, downloadable with sign-in, 647,728 and 58,116 triangles | Supplemental arch, balcony and minaret detail for the existing precinct. The Shreyas listing specifies 8K textures. |
| [Stylized Charminar by RakeshCreates](https://sketchfab.com/3d-models/charminar-stylized-low-poly-3d-model-a6f7c32217e946c2b5e26a5ba7abb237) | CC BY-NC 4.0, downloadable with sign-in, 10,363 triangles | A separate noncommercial style study for the landmark silhouette. |
| [Golconda Fort by 巡洋舰](https://www.nexprint.com/en/models/G5157876) | Nexprint lists Creative Commons Attribution and a printable download | Check the physical profile for landmarks and compare it with survey imagery before using it as geometry. |
| [Qutb Shahi Idgah by Lipi](https://sketchfab.com/3d-models/qutb-shahi-idgah-99f57e1a7e9f4b8986fa4b6e9cd6ff59) and [Qutb Shah’s tomb from Hexagon](https://geocloud.hexagon.com/?p=8608&post_type=dataset) | Public viewers. A reuse license and suitable downloads remain unverified | Architectural reference for stucco arches, wall setbacks and dome proportions. |
| [Cyber Tower by maheshkota.game](https://sketchfab.com/3d-models/cyber-tower-hyderabad-c199a669c1ae40cc8959982b5d6d5e07) | Public viewer, 23,096 triangles. No license or download shown | A visual comparison for the map’s existing high-rise. |

The public previews with no stated license are leads for reference or permission. The app serves its model files directly, so redistribution rights matter independently of whether a model is free to view.

## Terrain, plants and landmark updates

| In the map | Source and changes |
| --- | --- |
| Land cover and university canopy | The 10 m WorldCover paint now extends below the older district surveys. Blended classes share the feathered terrain atlas, and an equal-month 2025 Sentinel-2 composite supplies the continuous color variation from dry ground into greener terrain. Meta and World Resources Institute canopy-height samples at Ambedkar Open University supply heights and placements for the existing tree renderer. [ESA WorldCover](https://esa-worldcover.org/en/data-access) · [Meta and WRI canopy dataset](https://registry.opendata.aws/dataforgood-fb-forestsv2/) |
| Selected mature trees and understory | Baked mesh colors and reduced geometry from Mint's CC0 banyan and bush models. The closer tree variants use shaped foliage and branches in the existing tile batches. [Mint Banyan Tree](https://mint.gg/free-3d-models/banyan-tree) · [Mint Round Green Bush](https://mint.gg/free-3d-models/round-green-bush) |
| Birla Mandir | Added the recessed arcade beneath the entry terrace and removed a duplicate survey block inside the existing marble terrace at Naubat Pahad. [Publisher preview](https://sketchfab.com/3d-models/birla-mandir-hyderabad-860aac06b215421f81466935cd8304dd) · [Site photographs](https://commons.wikimedia.org/wiki/Category:Birla_Mandir,_Hyderabad) |
| Charminar | The Dolores preview showed diamond detail on the upper balcony bands and around the minarets. These were added to the map’s existing geometry. The arch surrounds highlighted by Shreyas are already present in the map. [Dolores preview](https://sketchfab.com/3d-models/charminar-hyderabad-82603f1fe3ed4c31b37786e2bc2b63b0) · [Shreyas preview](https://sketchfab.com/3d-models/charminar-bb880d064036496ca14ebac08a243af0) |
| Qutb Shahi Idgah | Built and placed the prayer wall, its seven bays, end domes and battlements in the Qutb Shahi Heritage Park. [Conservation report](https://static.the.akdn/53832/1641881097-2015_annual_report-qutb_shahi_heritage_park.pdf#page=46) · [Lipi preview](https://sketchfab.com/3d-models/qutb-shahi-idgah-99f57e1a7e9f4b8986fa4b6e9cd6ff59) |
| Cyber Towers | Added the diagonal braces on the upper glazed face of the existing tower. [Model preview](https://sketchfab.com/3d-models/cyber-tower-hyderabad-c199a669c1ae40cc8959982b5d6d5e07) · [Building photographs](https://commons.wikimedia.org/wiki/Category:Cyber_Towers) |

### Airline lettering

The passenger and cargo selections are based on [Hyderabad routes](https://www.flightconnections.com/flights-from-hyderabad-hyd) and the [GMR cargo schedule](https://gmrhydcargo.in/airline-schedule.php). Each carrier shares its paint across flights. The two fuselage sides use separate lettering orientations on a single texture. The same AirAsia lettering serves Thai AirAsia, and Lufthansa Cargo uses the Lufthansa wordmark.

The following Wikimedia files supplied lettering and emblem outlines. See each file page for its source and copyright status. Airline marks remain the property of their respective owners. Other names and small service captions are approximations.

To regenerate `src/airline-wordmarks.json`, save the original files below under their displayed names in `.cache/wordmarks/` and run `node scripts/build-airline-wordmarks.mjs`. The script isolates the lettering, simplifies the outlines to map scale and adapts the initial S for SpiceJet's fuselage. No logo or font downloads occur in the map.

- [Air India 2023.svg](https://commons.wikimedia.org/wiki/File:Air_India_2023.svg)
- [Akasa Air logo.svg](https://commons.wikimedia.org/wiki/File:Akasa_Air_logo.svg)
- [SpiceJet Logo.gif](https://commons.wikimedia.org/wiki/File:SpiceJet_Logo.gif)
- [IndiGo Airlines logo.svg](https://commons.wikimedia.org/wiki/File:IndiGo_Airlines_logo.svg)
- [Air India Express logo.svg](https://commons.wikimedia.org/wiki/File:Air_India_Express_logo.svg)
- [British Airways 1997 wordmark.svg](https://commons.wikimedia.org/wiki/File:British_Airways_1997_wordmark.svg)
- [Etihad-airways-logo.svg](https://commons.wikimedia.org/wiki/File:Etihad-airways-logo.svg)
- [Qatar Airways logo.svg](https://commons.wikimedia.org/wiki/File:Qatar_Airways_logo.svg)
- [Singapore Airlines Logo.svg](https://commons.wikimedia.org/wiki/File:Singapore_Airlines_Logo.svg)
- [Emirates logo.svg](https://commons.wikimedia.org/wiki/File:Emirates_logo.svg)
- [Lufthansa wordmark.PNG](https://commons.wikimedia.org/wiki/File:Lufthansa_wordmark.PNG)
- [KLM logo.svg](https://commons.wikimedia.org/wiki/File:KLM_logo.svg)
- [AirAsia New Logo (2020).svg](https://commons.wikimedia.org/wiki/File:AirAsia_New_Logo_%282020%29.svg)
- [Cathay Pacific Ltd. logo.svg](https://commons.wikimedia.org/wiki/File:Cathay_Pacific_Ltd._logo.svg)
- [Thai Airways logo.svg](https://commons.wikimedia.org/wiki/File:Thai_Airways_logo.svg)
- [Fly Dubai logo 2010 05.svg](https://commons.wikimedia.org/wiki/File:Fly_Dubai_logo_2010_05.svg)
- [Flynas Logo.svg](https://commons.wikimedia.org/wiki/File:Flynas_Logo.svg)
- [Air Arabia Logo.svg](https://commons.wikimedia.org/wiki/File:Air_Arabia_Logo.svg)
- [Saudia wordmark logo.svg](https://commons.wikimedia.org/wiki/File:Saudia_wordmark_logo.svg)
- [Ethiopian Airlines Logo.svg](https://commons.wikimedia.org/wiki/File:Ethiopian_Airlines_Logo.svg)
- [Malaysia Airlines lettering and wau](https://en.wikipedia.org/wiki/File:Malaysia_Airlines_Logo.svg) split into separate outlines for both sides of the aircraft.
- [Kingfisher 2011 wordmark](https://en.wikipedia.org/wiki/File:Fly_kingfisher_logo_2011.png) and [VT-DKH in storage](https://commons.wikimedia.org/wiki/File:Kingfisher_Airlines_ATR_72-500_(72-212A)_VT-DKH.jpg) for the stripped tail and weathering.
- [Airbus 1986–2010 logo.svg](https://commons.wikimedia.org/wiki/File:Airbus_1986%E2%80%932010_logo.svg) and [F-WWOW at Begumpet](https://www.jetphotos.com/photo/6391492) as a lettering reference
- [Boeing full logo.svg](https://commons.wikimedia.org/wiki/File:Boeing_full_logo.svg)
- [Boeing 777 logo.svg](https://commons.wikimedia.org/wiki/File:Boeing_777_logo.svg)
- [Star Air India logo.png](https://commons.wikimedia.org/wiki/File:Star_Air_India_logo.png)
- [Jazeera Airways logo.svg](https://commons.wikimedia.org/wiki/File:Jazeera_Airways_logo.svg)
- [VietJet Air logo.svg](https://commons.wikimedia.org/wiki/File:VietJet_Air_logo.svg)
- [Flyadeal Logo.svg](https://commons.wikimedia.org/wiki/File:Flyadeal_Logo.svg)
- [Logo AeroLogic.svg](https://commons.wikimedia.org/wiki/File:Logo_AeroLogic.svg)

- [Alliance_Air_logo_2017.png](https://en.wikipedia.org/wiki/File:Alliance_Air_logo_2017.png)
- [Kuwait_Airways_logo.svg](https://en.wikipedia.org/wiki/File:Kuwait_Airways_logo.svg)
- [Salam_Air_Logo.svg](https://en.wikipedia.org/wiki/File:Salam_Air_Logo.svg)
- [SriLankan_Airlines_Logo.svg](https://en.wikipedia.org/wiki/File:SriLankan_Airlines_Logo.svg)
- [Nok_Air_logo.svg](https://en.wikipedia.org/wiki/File:Nok_Air_logo.svg)
- [Centrum_Air_Logo.svg](https://en.wikipedia.org/wiki/File:Centrum_Air_Logo.svg)
- [Vietnam_Airlines_logo_2015.svg](https://en.wikipedia.org/wiki/File:Vietnam_Airlines_logo_2015.svg)
- [Oman_Air_logo.svg](https://en.wikipedia.org/wiki/File:Oman_Air_logo.svg)
- [Turkish_Airlines_logo_2019_compact.svg](https://en.wikipedia.org/wiki/File:Turkish_Airlines_logo_2019_compact.svg)
- [Quikjet_Airlines_logo.svg](https://en.wikipedia.org/wiki/File:Quikjet_Airlines_logo.svg)
- [Blue_Dart_logo_transparent.png](https://en.wikipedia.org/wiki/File:Blue_Dart_logo_transparent.png)
- [AirAsia_Logo.svg](https://en.wikipedia.org/wiki/File:AirAsia_Logo.svg)
- [Qatar_Airways_Logo.svg](https://en.wikipedia.org/wiki/File:Qatar_Airways_Logo.svg)
- [Singapore_Airlines_Logo_2.svg](https://en.wikipedia.org/wiki/File:Singapore_Airlines_Logo_2.svg)
- [Lufthansa_Logo_2018.svg](https://en.wikipedia.org/wiki/File:Lufthansa_Logo_2018.svg)
- [Gulf_Air_Logo_2018.svg](https://en.wikipedia.org/wiki/File:Gulf_Air_Logo_2018.svg)
- [Logo_of_Saudia.svg](https://en.wikipedia.org/wiki/File:Logo_of_Saudia.svg)

Placement references include the [Alliance Air ATR 72](https://commons.wikimedia.org/wiki/File:VT-AIV.jpg), [AirAsia A320](https://cdn.plnspttrs.net/15120/9m-rav-airasia-airbus-a320-216-wl_PlanespottersNet_1764800_0099b68b6e_o.jpg) and [British Airways 787](https://commons.wikimedia.org/wiki/File:British_Airways_B787-9_Landing_at_Toronto_Pearson_Int%27l_Airport_as_BA93_from_London_Heathrow.jpg). The display uses representative schemes without an individual registration.

## Road, rail, street and zoo candidates

| Requested asset | Candidate and reuse terms | Fit for Hyderabad |
| --- | --- | --- |
| Indian trucks | [TATA TRUCK by Shreyansh Chaurasia](https://sketchfab.com/3d-models/tata-truck-52bb6a5e030c4fde8c3e0ee977447f4f), CC BY. | Use the cab silhouette with locally photographed bodywork and paint. |
| Indian cabs and cars | [BHP3D catalog](https://sketchfab.com/BHP3D) previews the Swift Dzire, Eeco and Tiago. The publisher discusses game and mod extraction. | Check the original creators' rights before using the meshes. The Dzire, Eeco and similar hatchbacks are good subjects for original fleet variants. |
| Hyderabad Metro | [Lokeshkumar Pandalaneni’s Hyderabad Metro exterior and interior](https://www.artstation.com/artwork/ndwPre), author portfolio preview. | Good visual reference for the Hyderabad fleet. A reusable copy requires the artist’s terms and files. |
| Indian railway track and ballast | [Tevy concrete-sleeper track, three GLB detail tiers](https://tevy.dev/models/rail-track-straight), CC0. | Keep the map’s route paths. Adapt reusable rail, clip and sleeper geometry to the appropriate gauge and fit it to the terrain. |
| WAP-4, WAP-7, WAG-9 | [Rail Island WAP-4](https://factory.railisland.com/model/proc-vehicle-ir-wap4/) and [WAP-7/WAG-9](https://factory.railisland.com/model/proc-vehicle-ir-wap7/), CC0 GLBs. [Prabhu Ram's detailed WAP-4](https://sketchfab.com/3d-models/wap-4-indian-electric-engine-locomotive-ed30919c961142c1a77c931dc13ad5bd), CC BY. | Distinct passenger and freight locomotives for future identified mainline or labeled illustrative railway scenes. |
| LHB and express coaches | [Rail Island LHB coach](https://factory.railisland.com/model/proc-vehicle-ir-lhb-coach/), CC0, with Rajdhani, Shatabdi, Humsafar and Tejas liveries. [Rail Island IR MEMU](https://factory.railisland.com/), separately listed. | Choose the coach for the documented service. An LHB coach is unsuitable for ordinary MMTS trains. |
| Petrol tank wagon | [kernelCAD tank wagon](https://kernelcad.com/catalog/railway/tank-wagon/), generic CC0 GLB, and [Indian Railways BTPN reference](https://rb.indianrailways.gov.in/public/ourOrganization/public/pdf/4%20-%20ER%20-%20Artefacts%202024_9b39131d_1759308222979.pdf#page=8). | Adapt the donor's tank and chassis to the local silhouette and markings. |
| Stalls, carts and shops | [raerae_007 Indian Street sampler](https://raerae-007.itch.io/indian-street-low-poly-free-sampler), free chai stall and small props. The author asks users to avoid redistributing the source files. | Match stall dimensions, cart construction and shop frontage to neighborhood photography. Use the sampler as reference until web redistribution terms are confirmed. |
| Water tanks and fences | [Nayan Pachori’s Indian village water tank](https://sketchfab.com/3d-models/old-water-tank-of-an-indian-village-38fe175574ec49c98feb0d7844fa7d1b), CC BY. [Innerscene iron fence panel](https://www.innerscene.com/tools/library/3d-parts/iron-fence-panel-2400-x-1200-scrolls-and-collars-e9a5a38b), CC0. | Fit tanks and fences to boundaries and structures visible in imagery. |
| Indian sandalwood and shrubs | [Xfrog Asian Vegetation and AS18 Indian Sandalwood preview](https://sketchfab.com/xfrog/collections/asian-vegetation-df3b45a593d8405d95edc12956e5375a), rights to reuse AS18 unverified. [Poly Haven Shrub 02](https://polyhaven.com/a/shrub_02), CC0. | Xfrog gives a species-specific reference. Poly Haven provides a separate, reusable shrub source. |
| Indian rhinoceros | [Planeta Elefante’s Indian rhinoceros](https://sketchfab.com/3d-models/indian-rhinoceros-dd9e26696bd84211ae4b09f0d5dfb162), CC BY. | Check the single horn, skin folds and stance. Bake the skin and verify gait articulation before placing it in the enclosure. |

## Aircraft used by the flight renderer

| Aircraft | Geometry in the map |
| --- | --- |
| Airbus A320, A350 and A380, Boeing 737 and 787 | [amvlab](https://github.com/amvlab/aircraft-models/tree/91d835e8e851b2317fe79af291c9fed6153fd525), CC BY 4.0. The 737 also serves as the basis for the MAX. |
| Airport ground vehicles | Tevy [baggage tractor](https://tevy.dev/models/baggage-tractor), [pushback tug](https://tevy.dev/models/pushback-tug), [stairs](https://tevy.dev/models/airstair-truck), [fuel truck](https://tevy.dev/models/fuel-truck), [van](https://tevy.dev/models/delivery-van) and [bus](https://tevy.dev/models/non-step-city-bus), CC0. Save each `https://tevy.dev/models/<slug>/v1/lod2.glb` as `.cache/<slug>.glb` and run `node scripts/build-apron-fleet.mjs`. Exterior colours are baked offline. The tanker chassis also carries a freight box and a catering lift. |
| Airport fire engines | [Airport Crash Tender](https://polyfork.dev/asset/airport-crash-tender-2422ba) by Polyfork, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Run `node scripts/build-airport-tender.mjs` with the [source GLB](https://polyfork.dev/cdn/airport-crash-tender-2422ba.glb) path to flatten, weld and quantize the mesh. Scaled and instanced at both stations. |
| Airbus A321 and A330-300, ATR 72, Dash 8 Q400, Boeing 747-400, 757-200, 767-300 and 777-300ER, Embraer ERJ 135 (adapted for the Legacy 600/650), ERJ 145 and E175 | [Bluebell CSL](https://github.com/oktal3700/bluebell/tree/71d530a6dabf6165a2a4f13455942000aa0bb2b0), CC0. |
| Learjet 40/45/70/75, Hawker and King Air | Henry Tomkiewicz's [Bluebell GA geometry](https://github.com/oktal3700/bluebell/tree/71d530a6dabf6165a2a4f13455942000aa0bb2b0/BB_GA) (CC0). Adapted LJ45, H25B and BE20 meshes with fitted glazing, separate gear and original paint. No Bluebell textures. |
| Challenger and large business jets | [Bluebell CRJ200](https://github.com/oktal3700/bluebell/tree/71d530a6dabf6165a2a4f13455942000aa0bb2b0/BB_Jets/CRJ2) (CC0) scaled as a representative rear-engine airframe. |
| Citation and light business jets | [1990 Cessna Citation](https://sketchfab.com/3d-models/1990-cessna-citation-texture-detailed-exterior-a78839624fe64900a8352cb23462350a) by BlenderCommunityHead via [God's Eye View](https://github.com/bilawalsidhu/gods-eye-view/blob/e7707d9a0f34d9fbffc300023c319f95caa5be30/public/models/README.md), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Reduced, mirrored and repainted with new glazing and gear. |
| Cessna 172 | e737's CC BY 4.0 model with new glazing, paint and moving propeller (scaled for the 150, 152 and 182), adapted from the [God’s Eye View archive](https://github.com/bilawalsidhu/gods-eye-view/blob/e7707d9a0f34d9fbffc300023c319f95caa5be30/public/models/README.md). |
| Dassault Rafale | Original display geometry based on [Dassault Aviation photographs](https://www.dassault-aviation.com/en/defense/rafale/a-fully-optimized-airframe/). The shared renderer selects it on an observation with the RFAL type code. No local station assignment was verified. [Andertan's detailed CC BY candidate](https://sketchfab.com/3d-models/dassault-rafale-fabb8472bc2e413282c80406b13ff1a7) remains available from Sketchfab. |

Route silhouettes use rounded coordinates from [OurAirports](https://ourairports.com/data/) for scheduled Indian airports, major international airports and selected regional and freight hubs. No per-flight identifiers are stored.

The offline `scripts/build-airframes.py` pipeline clips each airliner mesh, mirrors one side, rebuilds the vertical fin and cuts recessed windows. Executive aircraft use fitted windshield and cabin patches with filtered glazing in the same paint texture. The live layer and RGIA demo share a model factory that paints representative liveries from local shapes and airline lettering at runtime.

The airline markings share a continuous side projection across the fuselage and fin. Visual references include the [IndiGo A321neo side view](https://commons.wikimedia.org/wiki/File:VT-IUA_INDIGO_AIRBUS_A321-271NX_(51189999334).jpg) and [Air India Express launch photographs](https://ihaviationandtravel.com/2023/10/18/air-india-express-unveils-new-livery/). The drawn weave represents one of the textile styles. No photographs or third-party simulator textures are distributed.

## Road, rail, street and zoo models integrated

| In the map | Geometry and placement |
| --- | --- |
| Trucks on major roads | [Rail Island Factory Tata LPT 1613](https://github.com/rail-island/rail-island-factory/tree/307dffe9183469fd39dd72c1fa2d2ae51404bb1d/assets/tata-lpt). Exported the publisher's model, reduced it to 2,300 triangles and fitted it to the existing lane and grade system. |
| Cabs in the road fleet | [Mint Yellow Taxi Cab](https://mint.gg/free-3d-models/yellow-taxi-cab), CC0, repainted with an ivory body and scaled to a local compact sedan. The exact BHP3D car meshes remain reference material because the original game-asset rights are unverified. |
| Secunderabad Junction | [Rail Island WAP-4](https://factory.railisland.com/model/proc-vehicle-ir-wap4/), [WAP-7 and WAG-9](https://factory.railisland.com/model/proc-vehicle-ir-wap7/), and [LHB coaches](https://factory.railisland.com/model/proc-vehicle-ir-lhb-coach/), CC0. The WAP-4 yard consist uses [Rail Island Factory ICF general and sleeper coaches](https://factory.railisland.com/model/proc-vehicle-ir-icf-coach/) with a navy body and sky-blue window band, also CC0. The ICF variant retains the barred windows, doors, roof hatches, bogies and couplers. The [original generator](https://github.com/rail-island/rail-island-factory/blob/307dffe9183469fd39dd72c1fa2d2ae51404bb1d/generator/inIcfCoach.ts) was exported, simplified and merged into one vertex-coloured mesh per coach class. MMTS retains its commuter train models. |
| The Old City market and Gulzar Houz | [Mint Wooden Market Stall](https://mint.gg/free-3d-models/wooden-market-stall) and [iron fence panels](https://mint.gg/free-3d-models/wrought-iron-fence-section), CC0. The props use muted colors, smaller market footprints and fence proportions matched to the existing fountain enclosure. |
| Close foliage and Botanical Garden | [Mint mango](https://mint.gg/free-3d-models/mango-tree) and existing CC0 banyan variants supplement the branching canopy geometry. The illustrative garden planting uses an original small sandalwood model based on [IISc Herbarium JCB](https://indiaflora-ces.iisc.ac.in/FloraKarnataka/herbsheet.php?cat=1&id=3990); the Xfrog AS18 download remains unverified. |
| Rhinoceros enclosure | Higher-detail adaptation of the existing [CC0 Mint black rhinoceros donor](https://mint.gg/free-3d-models/black-rhinoceros). It has a reshaped single horn, heavier neck and pronounced shoulder and hip folds. The exact shortlisted Planeta Elefante download remains pending. |

At RGIA, ground movement on the observed layer starts from a recent runway-aligned approach or a confirmed arriving aircraft's last surface report. The airport renderer plans the remaining visual path using mapped taxiways and stands. Fresh reports take priority. When the path ends, the aircraft becomes untracked parked scenery at its gate, and the previous report cannot place it back on the runway. Begumpet uses ADS-B observations for moving planes. Short landing gaps are estimated for up to 55 seconds on runway 09/27 and its surveyed exits. Parked Begumpet aircraft, the historical colors at RGIA and the three display jets near Hakimpet are scenery.

RGIA scenery references [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9), whose cargo-area metadata identifies Vantor WorldView-3 imagery acquired on 15 February 2026. The [AAI cargo apron chart](https://aim-india.aai.aero.in/eaip/eaip-v2-04-2025/eAIP/VOHS-PDC-CARGO.pdf), [east remote apron chart](https://aim-india.aai.aero.in/eAIP_Archive/07-08-2025/eAIP/VOHS-PDC-EAST-RMT-APN.pdf), and [GHIAL Cargo Terminal 2 announcement](https://www.hyderabad.aero/in-the-news/hial-in-the-news/ghial-launches-state-of-the-art-cargo-terminal-2-at-hyderabad-international-airport) provide the facility and apron references. The warehouses, tower, navigation equipment, and loading details are authored Three.js geometry. Historical aircraft represent a sample fleet on mapped parking areas.

The revised control tower follows the supplied photograph. The forecourt and Kartainment footprints follow the satellite mosaic. The raised departures road, arrivals lanes, two-level Aero Plaza, and Pushpak pickup at point D follow [GMR engineering](https://www.gmrgroup.com/airports-and-aero-services/airport-services/engineering-technical-services/our-portfolio), [Aero Plaza](https://www.gmrgroup.in/blog/Aeroplaza-launched-for-fun-foodies-at-gmr-hyderabad-international-airport.aspx), and [airport ground transport](https://www.hyderabad.aero/travellers/to-and-from-airport). The perimeter model follows the mapped OpenStreetMap aerodrome outline and [AAI aerodrome chart](https://aim-india.aai.aero.in/eaip/eaip-v2-04-2025/eAIP/VOHS-ADC.pdf). Street-level views informed [Cargo Rotary](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=17.24068,78.42196) and the [terminal garden](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=17.23733,78.42900). Charging-bay markings, parking furnishings, and cargo truck traffic are illustrative.

Skyroot's Max-Q exterior uses the hangar outline and roof lettering from the [Esri satellite mosaic](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9), the façade in [Skyroot's headquarters photograph](https://www.skyroot.in/about-skyroot), and the [mapped Max-Q parcel](https://www.google.com/maps/place/Skyroot+Aerospace+HQ+(Max-Q+Campus)/data=!4m6!3m5!1s0x3bcbbb00710f18f9:0xc9d53da33eceb62e!8m2!3d17.2374806!4d78.4521903!16s%2Fg%2F11wbkj97nt). It is a separate landmark from Infinity Campus.

The RGIA pavement review used the [Esri World Imagery mosaic](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) and the [AAI aerodrome plan](https://aim-india.aai.aero.in/eaip/eaip-v2-04-2025/eAIP/VOHS-ADC.pdf). The northern extension was still wooded or under construction in the February 2026 imagery. Its future apron polygons and taxiway extensions are omitted from the present-day scene. The terminal roof bands, skylight rows, and static aircraft positions were traced from the imagery. Aircraft types and liveries are representative.

The [arrival rotary](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=17.24078,78.42612), [departures rotary](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=17.24057,78.43260), and [east Airport Approach Road](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=17.24057,78.43560) informed the stone terraces, curb paint, palms, and roadside billboard forms. [Aero Plaza project photography](https://www.kmvprojects.com/building-factories/gmr-aero-plaza%2C-hyderabad), [the terminal entry panorama](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=17.23677,78.4301), [the indoor concourse panorama](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=17.23495,78.42952), and [the airport's indoor map](https://www.hyderabad.aero/rgia/airport-facilities/airport-terminal-maps) informed the modeled arcade and frontage. Billboard artwork is illustrated. The panoramic imagery is used as reference.

The continuation reserves compatible stands, dependent runway time, and space along taxi paths for each tracked arrival. Each stand service crew uses its own bus routes. When live sources are unavailable, a separate six-aircraft scene starts with staggered runway slots.

### RGIA woodland and Aerocity buildings

The Esri World Imagery crops (Vantor WorldView-3, 15 February 2026) supplied the tree belts, freight circulation, Amity grounds, Novotel wings and courtyard, and Safran factory roof outlines. [Amity Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=17.2449,78.4396) and the [campus opening photographs](https://www.linkedin.com/posts/atulchauhan_proud-to-announce-the-commencement-of-our-activity-7359465236279562240-FtM2) supplied the academic elevations, planting, and entry canopies. [Accor exterior photographs](https://all.accor.com/hotel/6687/index.en.shtml) and the [Novotel lobby panorama](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=17.24253,78.45462) supplied the hotel finishes. The [Safran site photography](https://www.safran-group.com/download/media/418114#page=12), [Electrical & Power location](https://www.safran-group.com/locations/india/safran-electrical-power-india-2077467), and [engine maintenance facility inauguration](https://www.pmindia.gov.in/en/news_updates/pm-inaugurates-the-safran-aircraft-engine-services-india-saesi-facility-at-hyderabad-via-video-conferencing/) supplied the industrial elevations and locations. Imagery is used as a modelling reference.

The two solar fields near the western approach are traced from the wider satellite crop. The [operator’s solar plant page](https://www.gmrgroup.com/energy/renewable-energy/solar-hyderabad) documents both phases.

The Novotel grounds pass traces the planted perimeter and the two drive openings from the February 2026 orthophoto. The [GMR frontage photograph](https://www.gmraerocityhyd.com/wp-content/themes/gmr/downloads/industrial-and-warehousing.pdf#page=9) informed the red-brown arrival gateway and monument sign. The [Accor terrace photograph](https://www.ahstatic.com/photos/6687_rosrp_05_p_1024x768.jpg) informed the low masonry-and-metal frontage, arrival paving, and lit garden edges. The screened rear wall sections are approximate.

### Scheduled main-line express trains

The railway view estimates the motion of the express services below using the local India Standard Time stop times and operating days. Entry and exit times at the edge of the mapped track are estimated from neighbouring calls. Terminal boarding and unloading use three-minute holds. WAP-4 and WAP-7 artwork represents equipment in the corridor. Individual locomotive assignments and platform dispatch can vary, and stations use mapped main-line tracks.

| Service | Formation | Timetable |
|---|---|---|
| 17045/17046 Charlapalli–Anakapalle | 24 ICF | [Railway Board CC-115, table 3](https://rb.indianrailways.gov.in/uploads/directorate/coaching/Coaching_Circulars/2026/CC-115-2026-INTRO-27%20PAIRS-EXTN-02%20PAIRS%20%281%29.pdf#page=2) |
| 17071/17072 Hyderabad–Belagavi | 22 LHB | [SCR PR 118](https://scr.indianrailways.gov.in/documents/press-release/preview/1707) |
| 17073/17074 Secunderabad–Belagavi | 24 ICF | [SCR PR 119](https://scr.indianrailways.gov.in/documents/press-release/preview/1708) |
| 17075/17076 Charlapalli–Belagavi | 24 ICF | [SCR PR 120](https://scr.indianrailways.gov.in/documents/press-release/preview/1709) |
| 12795/12796 Vijayawada–Lingampalli Intercity | 22 LHB | [SCR PR 335](https://scr.indianrailways.gov.in/documents/press-release/preview/1781) |
| 12785/12786 Kacheguda–Ashokapuram | 22 LHB | [SCR PR 199](https://scr.indianrailways.gov.in/documents/press-release/preview/1723) |
| 20833/20834 Visakhapatnam–Secunderabad Vande Bharat, East Coast Railway | 20 cars | [20833](https://erail.in/train-enquiry/20833) · [20834](https://erail.in/train-enquiry/20834) · [SCR formation update](https://www.youtube.com/watch?v=SHfP8g8ecsc) |
| 20101/20102 Nagpur–Secunderabad Vande Bharat, Central Railway | 8 cars | [20101](https://erail.in/train-enquiry/20101) · [20102](https://erail.in/train-enquiry/20102) |
| 18045/18046 Shalimar–Charlapalli East Coast Express, South Eastern Railway | 21 LHB | [18045](https://erail.in/train-enquiry/18045) · [18046](https://erail.in/train-enquiry/18046) |
| 12603/12604 Chennai Central–Charlapalli Superfast, Southern Railway | 22 LHB | [12603](https://erail.in/train-enquiry/12603) · [12604](https://erail.in/train-enquiry/12604) |
| 20915/20916 Charlapalli–Indore Humsafar, Western Railway | 19 LHB | [20915](https://erail.in/train-enquiry/20915) · [20916](https://erail.in/train-enquiry/20916) |

The Vande Bharat cabs and coaches adapt the [Rail Island Factory Vande Bharat EMU](https://factory.railisland.com/model/proc-vehicle-ir-vande-bharat/) ([source model](https://github.com/rail-island/rail-island-factory/blob/307dffe9183469fd39dd72c1fa2d2ae51404bb1d/generator/inVandeBharat.ts), [CC0](https://creativecommons.org/publicdomain/zero/1.0/)). The blue-and-white and saffron-and-grey sets each include cab, intermediate, and pantograph cars. The map uses saffron and grey for 20833/20834 ([20-car rake footage](https://www.youtube.com/watch?v=KCoMtDFsYTQ)) and blue and white for the replacement 8-car 20101/20102 set ([Sirpur Kagaznagar station photo](https://www.v6velugu.com/nagpur-secunderabad-vande-bharat-train-halting-has-started-at-kagaznagar-railway-station)) and the 16-car 20703/20704 set ([footage after the coach expansion](https://www.youtube.com/watch?v=XL_nmQToRPs)). Long-distance stop times and days were checked on 6 December 2026.

The [Railway Board formation circular](https://rb.indianrailways.gov.in/uploads/directorate/coaching/Coaching_Circulars/2026/CC-115-2026-INTRO-27%20PAIRS-EXTN-02%20PAIRS%20%281%29.pdf#page=13) documents the Belagavi formations. The geometry uses the OpenStreetMap rail alignments already distributed in the map, including the direct Charlapalli–Moula Ali–Secunderabad main line. [NTES](https://www.cris.org.in/loadpage?page=proNTES) serves passengers' running-status requests. Live train estimates from services such as [RailRadar](https://railradar.in/) are a separate authenticated data source.

The adjacent [GMR Convention Centre](https://www.hyderabad.aero/business/gmr-hospitality-and-retail-limited) uses the main hall and south wing footprints from the orthophoto. The roof arrays follow the February 2026 image and the recessed glazed entrance, white canopy, and hall cladding follow the [original contractor photograph](https://vijaynirman.com/wp-content/uploads/2020/01/VNCPL-General-Corporate-Presentation.pdf#page=40).


The [Pune–Hyderabad Shatabdi](https://erail.in/train-enquiry/12025) uses blue-and-silver LHB chair cars and separate generator and Vistadome cars. The [Indore Humsafar](https://indiarailinfo.com/train/timeline/81930/0/0/2) models its teal AC coaches and red sleepers within the same train. These adaptations reuse the [CC0 Rail Island Factory LHB coach generator](https://github.com/rail-island/rail-island-factory/blob/307dffe9183469fd39dd72c1fa2d2ae51404bb1d/generator/inLhbCoach.ts). The generator-car and Vistadome bodies are modeled from service photographs and retain the CC0 bogies. [Generator-car photo](https://indiarailinfo.com/train/-train-hyderabad-pune-shatabdi-express-12026/21667/834/76) · [Vistadome footage](https://www.youtube.com/watch?v=kPqZi8UZTF4) · [Humsafar coach photos](https://d.indiarailinfo.com/train/gallery/videos-pictures-lingampalli-indore-humsafar-express-20915/81930/76/8)

### Hyderabad regular express roster

Reviewed 6 December 2026. The roster reconciles 15 current [RailJournal station boards](https://radar.railjournal.in/stations/SC/), individual service timetables and the [August 2026 GTFS snapshot](https://mobilitydatabase.org/feeds/gtfs/mdb-2867). It includes 321 regular train numbers, including both Raichur MEMU Express directions, and drops retired numbers and temporary specials. Operating days shift to Hyderabad when the train reaches the mapped section after midnight. Map-edge passages are estimates and are omitted from passenger stops. SCR's [seasonal HITEC City notice](https://hyderabadmail.com/scr-temporary-train-stoppage-hi-tech-city-festival-season-2026-27/) and [December notice](https://scr.indianrailways.gov.in/documents/press-release/preview/1795) set dated calls. The current eRail routes for [12025](https://erail.in/train-enquiry/12025), [12701](https://erail.in/train-enquiry/12701), [20967](https://erail.in/train-enquiry/20967) and their checked counterparts show HITEC City in place of a Lingampalli passenger call during that window. The simulation follows those dated sequences, and keeps the regular Lingampalli calls in the base timetable. Express speed is derived from the animated distance using 10 metres per map unit. Exceptionally long timetable gaps use estimated holds on approach to the next stop.

The [Lallaguda yard chord opened in July 2026](https://www.linkedin.com/posts/rvnl_rvnl-railvikasnigamlimited-indianrailways-activity-7478513158861570048-1ngu). The alignment follows mapped approaches. A roughly 256 m yard connection uses approximate switch geometry because the reference imagery predates commissioning.

Close-up consists use published coach-class order where available, illustrated with locally adapted models from the same CC0 Indian Railways source as the existing painted fleet. [Garib Rath uses red-and-grey LHB economy stock](https://swr.indianrailways.gov.in/documents/press-release/preview/1400). Amrit Bharat uses orange/grey LHB coaches and [matching push-pull locomotive pairs](https://elocos.railnet.gov.in/AmritBharat/LocoPlanning.aspx). Humsafar services mix patterned teal AC cars with standard sleeper or service stock where applicable. DEMU and MEMU use representative SCR-era bodies and liveries. Routine substitutions, exact locally assigned engine numbers, and individual coach repaints are outside the timetable data.

### The Real Van Gogh Immersive Experience

The miniature is an open cutaway of the temporary [HITEX exhibition, 29 March to 5 May 2024](https://hitex.co.in/events/the-real-van-gogh-immersive-experience/index.html). Contemporary [Hyderabad venue photos](https://www.deccanchronicle.com/lifestyle/booksart/real-van-gogh-immersive-art-experience-arrives-in-hyderabad-888734) and [coverage of the projection room and shop](https://telanganatoday.com/hyderabad-the-real-van-gogh-immersive-experience-extended-till-april-14) guided the gallery and visitor details. Placement is an illustrated arrangement within the mapped forecourt.

One local WebP atlas packs public-domain reproductions of [The Starry Night](https://commons.wikimedia.org/wiki/File:TheStarryNightByVincentVanGogh.jpg), [Sunflowers](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Sunflowers_(1888,_National_Gallery_London).jpg), [Wheatfield with Crows](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_(1853-1890)_-_Wheat_Field_with_Crows_(1890).jpg), and the National Gallery of Art's [CC0 Self-Portrait](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh,_Self-Portrait,_1889,_NGA_106382.jpg).

### Construction and immersion scenes

Mint CC0 source models, converted to indexed GLBs with baked vertex colour and simplified geometry.

- [Mobile crane](https://mint.gg/free-3d-models/mobile-crane) with the transport boom removed for the working jib
- [Excavator](https://mint.gg/free-3d-models/yellow-excavator), [wheel loader](https://mint.gg/free-3d-models/wheel-loader) and [tipper](https://mint.gg/free-3d-models/dump-truck) with separate moving assemblies for the excavator and tipper
- [Seated Ganesha](https://mint.gg/free-3d-models/ganesha-idol-statue) with three cloth colour treatments

### Hyderabad Metro coaches

[Tevy Metro Train Car v1](https://tevy.dev/models/metro-train-car) is released under CC0 1.0. The [LOD2 GLB](https://tevy.dev/models/metro-train-car/v1/lod2.glb) has SHA-256 `a3e805c15c7cbefd764e0511d43ac4f69acf7cf7457f51bbb1a43db77ccb79a4`. The local `src/metro-car.json` stores one bogie frame quantized to centimetres. The custom body follows [Hyderabad Metro’s rolling stock specifications](https://www.ltmetro.in/about-us/project-highlights/rolling-stock) and [cab](https://commons.wikimedia.org/wiki/File:Hyderabad_metro.jpg) and [side](https://commons.wikimedia.org/wiki/File:Hyderabad_metro_rail_.jpg) photographs. Each three-car set shares a 21.7 m coach pitch, a 2.9 m nominal body width and four pairs of saloon doors per side. No external model download is required at runtime.
