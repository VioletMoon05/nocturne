# Nocturne: Game Mechanics Documentation

This document provides a detailed extraction of the Nocturne source code, focusing on game entities, control systems, graphics rendering, sound, and animations.

## 1. Game Entities & State Management (`people.js`)

### Hero Player Character
- **Created** at `rooftop` position: `(-1.29, 96, -5.08, PI)` 
- **Role**: `'hero'` cast member
- **Position vector** `p` tracked throughout gameplay
- **Speed** properties: `hero.speed`, `hero.walk`, `hero.stride`, `hero.stair`, `hero.stairRun`
- **Precision**: `hero.precision` (0-1 range, indicates tight control)
- **Aiming**: `hero.aiming` flag
- **Gestures**: `hero.gesture`, `hero.saluteTime`
- **Visual properties**: `hero.look`, `hero.nod`, `hero.forward`, `hero.strafe`

### State Management
The `state` object tracks all game conditions:
- `place`: Current location ('rooftop', 'street', 'lounge', 'ballroom', 'midnight', etc.)
- `driving`: Whether player is in a car
- `boating`: Whether player is on the river
- `dancing`: Whether at the ballroom
- `aiming`: Whether aiming mode active
- `midnightView`: Nighttime special mode
- `riding`: Elevator/lift riding
- `performing`: Playing piano

### Teleportation & Scene Transitions
```javascript
function teleport(place='rooftop', keepWorld=false, respawn=false)
```
- Handles scene transitions between locations
- Resets gravity, sill, ignition, local state
- Manages camera lens transitions
- Updates crowd, prints, and other systems

### Input System (`createInput`)
- Maps keyboard/gamepad codes to actions
- Handles `look`, `zoom`, `act` functions
- Manages `available()` checks for context-sensitive actions

## 2. Control System & Prompts

### Prompt Definitions (`play/pad.js`)
```javascript
const prompts = {
  WASD: 'ls',       // Left stick
  'W S': 'ls',
  'Shift + W': 'lb', // Left shoulder
  Shift: 'lb',
  Space: 'bottom',   // Bottom button
  C: 'top',          // Top button
  E: 'left',         // Left face button
  Enter: 'left',
  Esc: 'right',      // Right face button
  F: 'right',
  U: 'rb',           // Right shoulder
  'Click / X': 'rt', // Right trigger
  X: 'rt',
  Q: 'lt'            // Left trigger
}
```

### HUD Prompt Display (`main.js updateHUD()`)
The main prompt system generates context-sensitive hints:

**Base prompt:**
- `WASD · Drive` (when driving)
- `WASD · Move` (default/boating/flying)

**Conditional appends:**
- `Space · Jump` (when on foot, not in special modes)
- `C · First/Third person` (toggle view)
- `E · Return` / `C · View` / `W S · Altitude` (when flying)

**Dynamic hint system** (`state.hint` in `people.js status()`):
- **Driving**: `'E · Step out'` or `'Space · Brake · F · Horn'` or `'U · Roof'`
- **Boating**: Various river controls
- **Tram**: `'E · Alight at {station}'`, `'E · Request {station}'`, etc.
- **Ballroom**: `ballroom.hint()` - dance-specific prompts
- **Piano**: `'Esc · Leave the piano'` / `'WASD · Step away'`
- **Flying**: `flight.hint()`
- **Lift**: `'E · Ride to rooftop'` / `'E · Ride to street'`
- **Car**: `'E · Step out'` + variant-specific hints
- **General**: `'E · Approach piano'`, `'E · Listen to sax'`, `'Tip your hat'`, etc.

### Button Prompt Format
- `<kbd>Key</kbd>` for keyboard keys
- SVG glyphs for gamepad buttons (faces, d-pad, shoulders, triggers)
- Combined format: `Key · Verb` (e.g., `Space · Jump`, `E · Return`)

## 3. Graphics Rendering Pipeline

### Core Rendering (`main.js`)
- Three.js WebGL renderer with SRGB output
- Shadow mapping, ambient occlusion
- Post-processing effects

### Ink/Paint System (`render/ink.js`)
The complete material shader system with multiple rendering paths:

**Key defines/rendering paths:**
- `INK_LIT`: Full lighting with shadows, reflections
- `INK_FINISH`: Paint texture with fibers/nap
- `INK_SCAN`: Sampled surface finish
- `INK_WET`: Wet pavement/enamel effects
- `INK_DANCE`: Ballroom dance floor lighting
- `INK_PORTRAIT`: Portrait mode with special lighting
- `INK_CARMINE`: Red fabric rendering
- `INK_BROOCH`: Brooch/clasp rendering
- `INK_LACQUER`: Lacquered surfaces
- `INK_KEYTOP`: Piano key shadows
- `INK_VESSEL`: Ship/boat hull rendering
- `INK_DECK`: Deck plating
- `INK_INSTRUMENT`: Musical instrument rendering
- `INK_CELEBRANT`: Celebratory lighting
- `INK_COMPANY`: Company/organization branding

**Haze/fog system** (`HAZE_GLSL`):
- Analytic fog based on distance and height
- Cityscape vs street-level distinction
- West/east side differences
- Altitude-based fading

**Lighting system** (`LAMP_BANK_GLSL`):
- 6-24 dynamic lights
- Road surface specular highlights
- Wetness/shine modulation
- Specular reflection spreading along street seams

### Atmosphere & Sky (`render/atmosphere.js`)

**Sky dome** (`createHeavens`):
- Shader-based cloud textures
- Time-varying cloud patterns
- Star field with radial fade
- Moon with optical distortion
- Aurora effects (OPAL mode)
- Harbor reflections (HARBOR mode)

**Glow effects** (`createGlows`):
- Lantern halos at street level
- Additive blending for halation
- Distance-based fade
- OPAL crown lighting

**Mist & smoke** (`createMist`):
- Particle-based volumetric effects
- Steam from grates and vents
- Color-tinted particles
- Time-animated drift

**Filaments** (`createFilaments`):
- Silver wisps behind the balcony
- Clockwise/drift animations
- Clock-time dependent curling

### Light Shafts & Beams (`render/fixtures.js`)
- Pendant lamp light beams
- Chime-time beam activation
- Exterior street light shafts
- Club interior lighting
- Animated dust particles in beams

## 4. Sound System (`render/jazz.js`)

### Audio Architecture
- **Three audio buses**: master, music, effects
- **Compressor** dynamics processing
- **Stereo panning** with room simulation
- **Reverberation** hall effect

### Instrument Synthesis
- **PCM sample bank** loaded from MP3s (sax, piano, bass, violin)
- **Procedural synthesis** for chimes, tone clusters
- **Wind instrument** vibrato effects
- **Bowed string** articulation

### Ambience Layers
- **Wind** (altitude-dependent)
- **Traffic** (street, tram, car engines)
- **Engine** rpms tied to speed
- **Lift** and bell sounds
- **River/water** sounds
- **Projector** audio cue

### Dynamic Mixing
- **Context-dependent levels**: club vs street, indoors vs outdoors
- **Distance attenuation** with creative falloff
- **Doppler effect** for moving vehicles
- **Spatial panning** based on camera position
- **Reverb send** for indoor/outdoor distinction

### Key Sound Events
- Footsteps (varied by surface)
- Door/bell/chime sounds
- Horn/horn sounds
- Crash/scrape effects
- River launch horn
- Station announcements
- Tram/rail sounds
- Piano/ saxophone jazz phrases

## 5. Animations & Transitions

### Camera Lens System (`createLens`)
- Smooth yaw/pitch transitions
- First-person / third-person toggle
- Focus targeting (piano, sax, bar, etc.)
- Performance mode framing

### State Transitions
- **Teleportation** with full state reset
- **Elevator/lift** movement animation
- **Ballroom dancing** state machine
- **Piano performance** key range limiting
- **Boating** river navigation
- **Tram** line 24 navigation

### Gesture System
- `hero.gesture` - general pose animation
- `hero.saluteTime` - hat-tipping gesture
- `hero.look` / `hero.nod` - head movement
- Smooth damping functions (`damp`, `mix`, `smooth`)

### Footstep System (`strideSound.js`)
- Surface-dependent footstep sounds
- Speed-modulated timing
- Left/right foot alternation

## 6. Gameplay Systems

### Interaction Zones (`invitation()`)
Detects player proximity to actions:
- **Elevated**: Inside the glass lift
- **Wheel**: Empress wheel
- **Boat**: River vessel
- **Midnight**: Observatory clock
- **Ballroom**: Dance floor
- **Balloon**: Rooftop flight
- **Tram**: Line 24 transit
- **Car**: Various vehicles
- **Piano**: The Opal Room piano
- **Sax**: Club saxophone
- **Bar**: The bar area
- **Window**: Balloon viewing window
- **Meridian**: City view corridor
- **Clock**: Clockwork mechanism
- **Plan/Directory**: District plans
- **Cinema**: Picture house
- **Monarch**: Streamliner train

### Action Handler (`act()`)
Processes all player input codes:
- **Mouse0 / KeyX / KeyQ / Mouse2**: Generic actions
- **KeyE**: Primary interaction
- **KeyU**: Roof access on cars
- **KeyF**: Car horn
- **Space**: Jump (ground only)
- **KeyC**: Cancel/tram toggle
- **KeyU**: Roof access

### Traffic & Crowd Management
- **createTraffic**: Vehicle fleet management
- **createPromenade**: Pedestrian crowd
- **createFleet**: Car parking/roof system
- **createBreakables**: Destructible objects

## 7. Technical Effects

### Shadow System (`render/shadow.js`)
- Projected silhouette shadows
- Piano key shadows
- Dance floor shadows
- Portrait/midnight sentinel shadows
- Real-time shadow map updates

### Light Shafts (`render/fixtures.js`)
- Pendants and street lamps
- Chime-activated beams
- Exterior light tracers
- Club atmosphere lighting

### Color Grading & Tone
- **Ink wash** pipeline with multiple material defines
- **Haze fog** with city/street distinction
- **Afterglow** color bleeding
- **Squall** weather effects
- **OPAL** mode special rendering

### Post-processing
- Tone mapping (NO mapping - raw SRGB)
- Color space preservation
- Bloom/halation effects
- Additive blending for glows

## 8. Summary of Key Systems

| System | File | Key Functions |
|--------|------|---------------|
| **Player** | `people.js` | `createPeople`, `teleport`, `walk`, `status` |
| **Controls** | `play/pad.js` | `prompts`, `padHint`, `padLookHint` |
| **HUD Prompts** | `main.js` | `updateHUD`, prompt generation |
| **Graphics** | `render/ink.js` | `createInk`, paint shaders |
| **Atmosphere** | `render/atmosphere.js` | `createAtmosphere`, sky/mist/fiilaments |
| **Sound** | `render/jazz.js` | `createSound`, `playNote`, audio mixing |
| **Shadows** | `render/shadow.js` | `createShadow`, projector system |
| **Fixtures** | `render/fixtures.js` | `createFixtures`, light shafts, balloons |
| **Input** | `people/input.js` | Not fully read, maps codes to actions |

This documentation captures the essential mechanics, control systems, graphics pipeline, and audio framework from the Nocturne source code, providing a comprehensive reference for understanding how the game functions.