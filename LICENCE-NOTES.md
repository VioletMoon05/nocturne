# Nocturne licence notes

Blendi’s original game code, shaders, artwork and writing are covered by the [Patch licence](LICENSE). See [Patch’s terms](https://patch.gg/terms). Third-party materials keep their own terms. The project licence does not grant a right to redistribute the complete game as a collection of source assets.

## Files outside Git

The [restoration guide](MISSING_ASSETS.md) lists the 28 local inputs needed for a complete build. Keep them out of Git and Git LFS, including in a private repository. Keep compiled builds and source maps out of the source tree you share.

| Material | Origin and use |
| --- | --- |
| `people/streetCurves.js`, `people/clubCurves.js` | Five [Adobe Mixamo](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) performances, fitted to the game’s costumes and sampled into arrays. Adobe permits game use and [restricts distribution of the underlying performance files](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400). Treat these sampled modules as private motion data. |
| `assets/arcade/stride.mp3`, `assets/arcade/report.mp3`, `assets/cupola.mp3` | Fifteen recordings from [Sonniss GameAudioGDC](https://sonniss.com/gameaudiogdc/) mixed with additional sound. The [bundle licence](https://sonniss.com/gdc-bundle-license/) covers use in a finished game. It restricts distribution as sound effects, even after editing, and prohibits AI development and training use without express permission. These banks are embedded in the playable build. |
| 22 fitted figures and `people/tramSittings.glb` | Fashion studies made from supplied reference frames with Nano Banana 3 through fal, then converted with [Meshy 7.5](https://fal.ai/models/meshy/v7.5/image-to-3d). The production team fitted custom rigs, clothing, facial controls and levels of detail, and packed seven seated portraits into a shared atlas. The models contain no animation tracks. The browser build streams lossless runtime costume buffers. This packaging saves bandwidth. It does not prevent a client from extracting the contents. [Meshy’s guidance](https://help.meshy.ai/en/articles/16102098-can-i-use-meshy-assets-commercially) also considers the rights in reference images. Permission to distribute these reference-derived designs as reusable models remains unverified. Keep them private unless cleared or replaced. |

## Code, type and motion in source

| Material | Origin and terms |
| --- | --- |
| City, actors, vehicles, renderer, controls, music and synthesis | Created for Nocturne. This includes the arrangements of *After the Last Tram*, *Midnight Turn* and *Twelve on the Meridian*, the procedural room tone, record crackle and tyre noise. |
| [Three.js](https://github.com/mrdoob/three) 0.187.0 | MIT, © 2010–2026 three.js authors. |
| [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) and [Josefin Sans](https://github.com/ThomasJockin/JosefinSansFont-master) | Latin variable fonts from Fontsource, © 2015 The Cormorant Project Authors and © 2010 The Josefin Sans Project Authors. Both use the SIL Open Font License 1.1. Josefin Sans is a reserved font name. |
| `people/sequence.js` and `people/wave.js` | [CMU Graphics Lab Motion Capture Database](https://mocap.cs.cmu.edu/), via [Bruce Hahne’s BVH conversion](https://github.com/Shriinivas/cmubvh). Sequences 18_08, 19_08, 140_07, 07_01, 09_01 and 141_16 were filtered, retargeted and resampled. [CMU’s FAQ](https://mocap.cs.cmu.edu/faqs.php) permits modification and redistribution. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. |

The build collects Three.js and font copyright and licence texts from the installed packages into `dist/notices.txt`. Keep the notices with the build.

## Images and models in source

| Files | Origin |
| --- | --- |
| `people/monarch.glb` | A roadster made for Nocturne from a production concept image using the Meshy 7.5 image-to-3D API through fal. Scale, axes and geometry were finished in Blender and the file packed with glTF Transform. The model contains no character rig or animation. |
| `city/playbills.jpg`, `porters.jpg`, `opalstone.jpg`, `bluestone.jpg` | Cinema and travel posters and stone studies made for the production with Nano Banana 3 through [fal](https://fal.ai/terms). Original reference posts, videos and soundtracks stay outside the project. |
| `city/casting.webp`, `curbPrint.webp`, `eaves.webp`, `madison.webp`, `rooms.webp`, `stone.webp`, `tenements.webp` | Procedural and drawn plates for windows, masonry, street kiosks, ironwork and interiors. |
| `city/masks.bin`, `render/inversion.bin`, `render/pavement.webp`, `radiance.webp`, `shelter.webp` | Generated for this city. The two binaries hold the Comedy and Tragedy reliefs and the fog volume. The three WebPs encode visibility, light and shelter data. |
| `play/atlas.svg`, `render/mark.svg`, `play/brass.webp` | Nocturne’s drawn street plan, emblem and in-game views. The title art is a still captured during play. |
| `city/matinee.mp4` | Silent footage captured in *Eldermere*, another game from the same production, for the Royale cinema. |

The palette and period atmosphere draw on [Out of Sync](https://www.instagram.com/share/BActckOYY2). Lighting, composition and vehicle transitions were studied in [Justin Nesbit’s environment work](https://www.justinnesbit.com/Black-Ops-3-Shadows-of-Evil), [Morg City concept art](https://www.codzombiestracker.com/maps/shadows-of-evil) and [Shikhar’s city preview](https://x.com/xikhar/status/2131710174582960467). Howcast’s [foxtrot steps](https://www.youtube.com/watch?v=LQCDkaDaMjI) and [underarm turn](https://www.youtube.com/watch?v=MxakBt0Aqjw) informed the ballroom choreography. These are references only.

### Scanned materials

The source scans from [Poly Haven](https://polyhaven.com/license) and [ambientCG](https://docs.ambientcg.com/license/) carry [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Nocturne crops the scans, remaps channels and combines surface detail for its shaders.

- **Paving** uses [Granite Tile](https://polyhaven.com/a/granite_tile), [Worn Asphalt](https://polyhaven.com/a/worn_asphalt) and Rob Tuytel’s [Marble 01](https://polyhaven.com/a/marble_01) in `city/graniteFlags.webp`, `roadMetal.webp` and `pavement-*.jpg`.
- **Walls, metal and upholstery** use [Grey Plaster 02](https://polyhaven.com/a/grey_plaster_02), [Granite Wall](https://polyhaven.com/a/granite_wall), [Metal Plate 02](https://polyhaven.com/a/metal_plate_02), [Blue Metal Plate](https://polyhaven.com/a/blue_metal_plate), [Marble006](https://ambientcg.com/view?id=Marble006), [Marble012](https://ambientcg.com/view?id=Marble012) and [Fabric030](https://ambientcg.com/view?id=Fabric030). The game maps are `city/ashlar.webp`, `bianco.webp`, `castPlate.webp`, `enamel.webp`, `nero.webp`, `silk.webp` and `stucco.webp`.
- **Tram and quay finishes** use [American Walnut Veneer](https://polyhaven.com/a/american_walnut_veneer) by Jenelle van Heerden, [Brown Leather](https://polyhaven.com/a/brown_leather) and [Leather White](https://polyhaven.com/a/leather_white) by Rob Tuytel, and [Poly Wool Herringbone](https://polyhaven.com/a/poly_wool_herringbone) and [Velour Velvet](https://polyhaven.com/a/velour_velvet) by colormass and Rico Cilliers. See `people/tramGrain.webp`, `tramTextiles.webp`, `city/quarterHide.webp` and `quarterWalnut.webp`.

## Recording credits

The 25 notes in `assets/band/` are trimmed and tuned alto saxophone, piano, plucked double bass and bowed violin recordings by Lawrence Fritts at the [University of Iowa Electronic Music Studios](https://theremin.music.uiowa.edu/MIS.html). The university makes the samples available for unrestricted use in projects.

The following recordings were supplied under CC0. Paths are relative to `assets/`. A CC0 layer in a composite does not change the licence of any other layer.

| Sound | Sources |
| --- | --- |
| `twelve`, `ember`, `salute`, `skyrocket` | [Kalomina](https://freesound.org/s/611469/) for the tuned clock bell, [unfa](https://freesound.org/s/613669/) and [Eightmate](https://freesound.org/s/789562/) for fireworks. |
| `cheers`, `coupe`, `crystal` | [dazza007](https://freesound.org/s/433721/) for the toast and [Vrymaa](https://freesound.org/s/734622/) for glasses. |
| `river/start`, `idle`, `cruise`, `lap`, `foam`, `horn` | craigsmith’s [launch](https://freesound.org/s/481133/) and [idle](https://freesound.org/s/481135/), [paulprit](https://freesound.org/s/593024/), [nomadas](https://freesound.org/s/690162/), [Pfannkuchn](https://freesound.org/s/360631/) and [TRP](https://freesound.org/s/573826/). |
| `arcade/shower`, `northStar` | City rain by [RyanKingArt](https://freesound.org/s/607228/). The liner whistle layers rain, river foam and harbour horn with synthesised reeds and echoes. |
| `arcade/low`, `power`, `coach` | Engines by [qubodup](https://freesound.org/s/187564/), [FreeCarSoundsGaming](https://freesound.org/s/535044/) and [domasx2](https://opengameart.org/content/racing-car-engine-sound-loops). Doors and impacts by [mincedbeats](https://freesound.org/s/630562/), [squareal](https://freesound.org/s/237375/) and [magnuswaker](https://freesound.org/s/592388/). |
| `arcade/drawer`, `hoist` | Wood by [Sheyvan](https://freesound.org/s/475332/) and [peridactyloptrix](https://freesound.org/s/218163/). |
| `arcade/soles` | Earlier shoe bank by [ragamuffin](https://freesound.org/s/118985/), [evsecrets](https://freesound.org/s/334457/) and [ralph.whitehead](https://freesound.org/s/565698/). The current footstep player uses the separate private stride bank. |
| `arcade/chorus` | craigsmith’s [efforts](https://freesound.org/s/481753/) and [reactions](https://freesound.org/s/438418/), with a gasp from [ranman22](https://freesound.org/s/677888/). |
| `voices/alarm-*`, `gasp-*`, `protest-*` | [Klangkobold](https://freesound.org/s/547964/), [DanJFilms](https://freesound.org/s/845164/), [kanyonwyvern](https://freesound.org/s/740310/), [ranman22](https://freesound.org/s/677888/), [esperar](https://freesound.org/s/171942/), [HenKonen](https://freesound.org/s/682137/) and [craigsmith](https://freesound.org/s/481753/). |
| `voices/horn-*`, `bell-a`, `door-a`, `clack-a` | [craigsmith](https://freesound.org/s/479993/), [smowens](https://freesound.org/s/118633/) and [wlabarron](https://freesound.org/s/509114/). |
| Additional layers in the three private banks | Stride uses [T.I.B](https://freesound.org/s/788707/), [kyles](https://freesound.org/s/454023/) and [ralph.whitehead](https://freesound.org/s/565698/). Report uses the two impact recordings and the river lap and foam. Cupola includes the hoist, rain, foam, fireworks and door clack. See the [complete list of licensed takes](MISSING_ASSETS.md#original-sonniss-takes). |
