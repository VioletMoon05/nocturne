# Restoring Nocturne’s private assets

A fresh checkout needs **28 local files** for a complete build. [The manifest](tools/required-assets.json) gives every repository-relative path and the SHA-256 of its exact contents. The files stay out of Git, including Git LFS. The [licence notes](LICENCE-NOTES.md) explain which materials can travel with the source.

| Group | Files | Where they are used |
| --- | ---: | --- |
| Mixamo | 2 | The street walks, weight shift, bow and club conversation. Static imports in `people/motion.js` and `people/conversation.js` need both modules to start. |
| Cast | 23 | Six principal figures, sixteen supporting figures and the combined portraits of seated passengers and motorists. |
| Sonniss | 3 | Shoe contacts, impact cues and the South Foundry machinery. The band, street voices, weather and river have separate recordings. |

The production build packs each cast member into a lossless runtime buffer and embeds the three sound banks in game code. These files are never inputs to the source repository. A browser must receive playable data, so packing is no guarantee of secrecy. Keep raw references and working files out of both source and release.

## Rebuild the same edition

1. Use an authorised local copy of the finished production assets. Copy just the files named in the manifest from the game’s source root into this checkout, preserving the paths, case and bytes. For example, `people/streetCurves.js` goes beside `people/motion.js`. Preserve line endings in the two JavaScript files. Keep raw downloads, working sessions and reference frames elsewhere.
2. From the checkout root, run `npm ci`, then `npm run preflight -- --exact`. Resolve missing files or hash mismatches from the same production revision. An FBX, an uncut WAV or a Git LFS pointer cannot substitute for a finished input.
3. Run `npm run build`. Check a walk, a conversation in the Opal Room, the people on Line 24, wet and dry footsteps, a street impact and a full cycle of the foundry pour. Keep `dist/` out of Git.

For a new edition, supply work you have permission to use. The regular `npm run preflight` and build accept well-formed replacements at the same paths and flag differing hashes. Keep the original hashes while testing. The formats below describe how to fit replacements. The offline fitting and mixing sessions are private, so the public downloads alone will not reproduce these hashes.

## Movement

The original performers came from [Adobe Mixamo](https://www.mixamo.com/). Obtain the motions with your own Adobe account or record equivalent performances. The five production takes were sampled at 30 frames per second. The take names below are local names. The game reads named JavaScript exports, each a flat, frame-major `Int16Array`. One unit is 4,096 integer steps. See `sample()` in [people/motion.js](people/motion.js) for interpolation.

| Module under `people/` | Export | Take and action | Frames × channels after fitting |
| --- | --- | --- | --- |
| `streetCurves.js` | `heels` | `promenade` · walk in heels | 28 × 37 |
| `streetCurves.js` | `topcoat` | `boulevard` · walk in a coat | 32 × 37 |
| `streetCurves.js` | `posture` | `waiting` · standing shift | 79 × 11 |
| `streetCurves.js` | `valet` | `welcome` · greeting bow | 34 × 6 |
| `clubCurves.js` | `remark` | `chat` · talking with gestures | 92 × 22 |

The walks store pelvis, chest and head angles, two hip displacements, then each side’s upper arm, forearm, thigh and shin directions and foot pitch. The left side comes first. The shift starts with two hip displacements followed by three sets of angles. The bow stores forward displacement, hip pitch, chest pitch and roll, then head pitch and roll. The conversation stores head and chest angles, then two arm directions and two hand controls per side.

## Fitted figures

All paths below are in `people/`. Each name takes a `.glb` extension. The fitted models carry geometry, textures and rig information. The five recorded movements above are separate.

| Loader | Files | Requirements for replacement art |
| --- | --- | --- |
| [couture.js](people/couture.js) and [gesture.js](people/gesture.js) | `bluehour`, `boulevard`, `carmine`, `goldenhour`, `noctambule`, `rouge` | A skinned figure with the expected bone hierarchy and attachment points. Check the face, hat, shoes, hands and costume rig for each role. |
| [companyWear.js](people/companyWear.js) | `amber`, `berry`, `bistro`, `canary`, `cornelian`, `driver`, `jules`, `lighthouse`, `midwinter`, `peacock`, `plume`, `porter`, `salon`, `scarlet`, `tweed`, `violet` | Near and distant skinned meshes, joint and crop metadata, and the `far` flag on the distant mesh. |
| [tramPortraits.js](people/tramPortraits.js) | `tramSittings` | Seven cropped meshes sharing an atlas, named `amber`, `porter`, `jules`, `plume`, `peacock`, `scarlet` and `violet`. Keep the crop data on each node. |

## Recordings

Source the original effects from the [Sonniss GameAudioGDC bundles](https://sonniss.com/gameaudiogdc/) under the [bundle licence](https://sonniss.com/gdc-bundle-license/), or make new, cleared sounds. These three mono MP3s are timed banks. Preserve the cue offsets when replacing a sound. The game mixes the rooms and stereo positions during play.

| Path | Layout |
| --- | --- |
| `assets/arcade/stride.mp3` | 64 cells of 0.4 s each. Eight variations each of walking, running, tile, carpet, timber, wet pavement, heels and metal, in that order. [strideSound.js](render/strideSound.js) reads 0.274 s starting 0.048 s into each cell. |
| `assets/arcade/report.mp3` | Ten cells of 1.25 s each. Visitor’s shot, police shot, glass, stone, vehicle, wound, near miss, fall, short circuit and water strike. See [avenueAudio.js](render/avenueAudio.js). |
| `assets/cupola.mp3` | 30.5 s. Fire loops from 0.5 to 9.5 s, the pour from 10.5 to 22.5 s. The stop, chain, steam and pawl begin at 23, 25, 27.6 and 29.85 s respectively. See [foundrySound.js](city/foundrySound.js). |

### Original Sonniss takes

| Bank | Bundle and library | Recordings |
| --- | --- | --- |
| Stride | 2017 part 8 · Tovusound, Edward – Foleyart Collection Add-On Extended Footsteps | `015_Foley_Footsteps_Asphalt_Boot_Walk_Fast_Run_Jog_Close.wav`, `237_Foley_Footsteps_Metal_Boot_Walk_Normal_Close.wav` |
| Stride | 2018 part 6 · The Sound Pack Tree, Footstep Loops | `1806 - Footsteps - Sneakers on Carpet - 90 fpm - Loop.wav`, `1879 - Footsteps - Wooden Stairs - Down - 80 fpm - Loop.wav` |
| Report | 2017 part 4 · Gamemaster Audio, Gun Sound Pack and Punch Sound Pack | `gun_revolver_pistol_shot_04.wav`, `punch_blocked_02.wav` |
| Report | 2017 part 4 · Gamemaster Audio, Bullet Impact Sounds | `bullet_flyby_fast_05.wav`, `bullet_impact_body_thump_02.wav`, `bullet_impact_concrete_brick_01.wav`, `bullet_impact_metal_heavy_08.wav` |
| Cupola | 2016 part 2 · Game Audio Factory, GAFSFX01 – Dark Materials | `GAF SFX01 - HORROR - Hammer Impact, huge.wav` |
| Cupola | 2018 part 3 · Gregor Quendel, Designed Fire | `Designed Fire - Impacts - Large, ignition 03.wav`, `Designed Fire - Swooshes - Burst, evolving 34.wav`, `Designed Fire - Textures - Rumbling, glitch.wav` |
| Cupola | 2019 part 5 · Rock The Speakerbox, Broken | `BROKEN - DESIGNED - MINE SHAFT Wood Metal Stress Very Long 06.wav` |

The [recording credits](LICENCE-NOTES.md#recording-credits) identify the additional CC0 layers. Keep all three finished banks with the playable game only. Do not distribute them as an effects library, as source files or as part of a remix kit.
