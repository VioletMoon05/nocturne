# Nocturne Control Prompts

This document extracts the prompt definitions, control mappings, and color scheme from the Nocturne source code.

## Color Palette (`render/ink.js`)

The game defines a frozen color palette used throughout the rendering system:

```javascript
export const palette = Object.freeze({
  ink: 0x030a10,       /* Night navy - primary text/ink color */
  night: 0x081123,     /* Deep night blue */
  midnight: 0x0c152a,  /* Midnight blue */
  steel: 0x19284b,     /* Steel blue */
  cobalt: 0x394d8b,    /* Cobalt blue */
  violet: 0x533963,    /* Violet purple */
  rouge: 0x812440,     /* Rouge red */
  crimson: 0x830c15,   /* Crimson */
  brass: 0xae7044,     /* Brass metal */
  gold: 0xfca260,      /* Gold accent - used for crowns, seals, medals */
  warm: 0xffbd78,      /* Warm amber */
  pearl: 0xffebc7,     /* Pearl white */
  champagne: 0xffdf9c, /* Champagne color */
  ice: 0x8eaeff,       /* Ice blue */
  moon: 0xe6f2ff,      /* Moon glow */
})
```

## Prompt-Related Colors

### Journal Souvenir Colors (`play/journal.js`)
The journal system uses specific colors for stamp displays:

- **Ink**: `#0c2131` (dark blue-black) - used for text and seals
- **Gold**: `#efbe6f` - used for seal borders, stamp accents, medal tones
- **Paper**: `#ffedbd` - off-white background for journal pages

These colors appear in:
- Stamp seals (`seal()` function)
- Section dividers
- Heading highlights
- Background washes

### HUD Color Theming
Prompt colors in the HUD are derived from the current location/palette:
- **Ballroom**: Gold (`#efbe6f`) accent on deep purple/black backgrounds
- **Piano**: Gold accents on dark navy backgrounds
- **Tram**: Gold line indicators on muted backgrounds
- **Boating**: Gold wave accents on teal/blue waters
- **General**: Gold (`#efbe6f`) as primary accent color with ink (`#0c2131`) as secondary

### Prompt Visual Design
- **Primary accent**: Gold (`0xfca260` / `#efbe6f`)
- **Secondary text**: Ink (`0x030a10` / `#0c2131`)
- **Backgrounds**: varying dark blues (`#081123` to `#0c152a`)
- **Highlights**: Warm amber (`0xffbd78`), pearl (`0xffebc7`)
- **Journal headers**: Gold borders with ink text on pearl backgrounds

## Complete Prompt Mapping (with Color Coding)

### Core Prompt Definitions (`play/pad.js`)

```javascript
const prompts = {
  WASD: 'ls',           // Left Stick - Movement - Color: Ink text
  'W S': 'ls',
  'Shift + W': 'lb',    // Left Shoulder - Actions - Color: Gold accent
  Shift: 'lb',
  Space: 'bottom',      // Bottom button - Primary action - Color: Gold
  C: 'top',             // Top button - Secondary - Color: Ink
  E: 'left',            // Left face button - Interaction - Color: Gold
  Enter: 'left',        // Confirmation - Color: Gold
  Esc: 'right',         // Menu/Cancel - Color: Ink
  F: 'right',
  U: 'rb',              // Right shoulder - Actions - Color: Ink
  'Click / X': 'rt',    // Right trigger - Aim/Throttle - Color: Gold
  X: 'rt',
  Q: 'lt'               // Left trigger - Aim - Color: Ink
}
```

### Color-Enhanced Mapping Table

| Prompt Key | Mapped Button | Category | Accent Color |
|------------|--------------|----------|--------------|
| `WASD` | `ls` (Left Stick) | Movement | Ink (0x030a10) |
| `W S` | `ls` (Left Stick) | Movement | Ink (0x030a10) |
| `Shift + W` | `lb` (Left Shoulder) | Actions | Gold (0xfca260) |
| `Shift` | `lb` (Left Shoulder) | Actions | Gold (0xfca260) |
| `Space` | `bottom` (Bottom button) | Primary | Gold (0xfca260) |
| `C` | `top` (Top button) | Secondary | Ink (0x030a10) |
| `E` | `left` (Left face button) | Interaction | Gold (0xfca260) |
| `Enter` | `left` (Left face button) | Confirmation | Gold (0xfca260) |
| `Esc` | `right` (Right face button) | Menu/Cancel | Ink (0x030a10) |
| `F` | `right` (Right face button) | Actions | Gold (0xfca260) |
| `U` | `rb` (Right shoulder) | Actions | Ink (0x030a10) |
| `Click / X` | `rt` (Right trigger) | Aim/Throttle | Gold (0xfca260) |
| `X` | `rt` (Right trigger) | Aim/Throttle | Gold (0xfca260) |
| `Q` | `lt` (Left trigger) | Aim | Ink (0x030a10) |

### HUD Prompt Color Logic (`main.js`)

The `updateHUD()` function generates prompts with color theming based on location:

```javascript
// Example prompt color theming
// Ballroom prompts: Gold text on dark background
// Tram prompts: Gold line indicators
// Piano prompts: Gold chord indicators
// Flying prompts: Gold altitude markers
// Driving prompts: Gold speed readout

// Journal stamp colors
// Seal border: Gold (#efbe6f)
// Seal center: Ink (#0c2131)
// Background: Pearl (#ffedbd)
// Section dividers: Gold accent lines
```

### Button Glyph Styling (`play/pad.js`)

SVG glyphs use the game's color scheme:
- **Gold strokes**: `stroke="currentColor"` with gold color context
- **Ink fill**: `fill="currentColor"` with ink color context  
- **Opacity variations**: `.72` for inactive, `1` for active
- **Current color**: `fill="currentColor"` inherits from CSS/context

### Color Usage in Prompt Display

1. **Keyboard prompts**: `<kbd>` elements use ink color by default
2. **Gamepad glyphs**: SVG paths use currentColor, set via CSS to gold or ink
3. **HUD background**: Dark blue gradients (`#081123` to `#0c152a`)
4. **Accent highlights**: Gold (`#efbe6f`) for interactive elements
5. **Journal stamps**: Gold seals on ink backgrounds with pearl paper

### Example Prompt with Color

```
┌─────────────────────────────────────────┐
│  Nocturne HUD                           │
│  [Gold] Space · Jump                    │
│  [Ink] C · First person                 │
│  [Gold] E · Return                      │
└─────────────────────────────────────────┘

Gold = 0xfca260 / #efbe6f (primary accent)
Ink = 0x030a10 / #0c2131 (secondary text)
```

## Original Prompt Definitions (`play/pad.js`)

The core prompt mapping is defined in `play/pad.js`:

```javascript
const prompts = {
  WASD: 'ls',
  'W S': 'ls',
  'Shift + W': 'lb',
  Shift: 'lb',
  Space: 'bottom',
  C: 'top',
  E: 'left',
  Enter: 'left',
  Esc: 'right',
  F: 'right',
  U: 'rb',
  'Click / X': 'rt',
  X: 'rt',
  Q: 'lt'
}
```

### Prompt Key → Physical Button Mapping

| Prompt Key | Mapped Button | Category |
|------------|--------------|----------|
| `WASD` | `ls` (Left Stick) | Movement |
| `W S` | `ls` (Left Stick) | Movement |
| `Shift + W` | `lb` (Left Shoulder) | Actions |
| `Shift` | `lb` (Left Shoulder) | Actions |
| `Space` | `bottom` (Bottom button) | Primary |
| `C` | `top` (Top button) | Secondary |
| `E` | `left` (Left face button) | Interaction |
| `Enter` | `left` (Left face button) | Confirmation |
| `Esc` | `right` (Right face button) | Menu/Cancel |
| `F` | `right` (Right face button) | Actions |
| `U` | `rb` (Right shoulder) | Actions |
| `Click / X` | `rt` (Right trigger) | Aim/Throttle |
| `X` | `rt` (Right trigger) | Aim/Throttle |
| `Q` | `lt` (Left trigger) | Aim |

## HUD Prompt Display (`main.js`)

Prompts are displayed in the Heads-Up Display through the `updateHUD()` function in `main.js`. The prompt system generates on-screen hints based on the current game state.

### Prompt Generation Logic

The main prompt message is generated at line 289 of `main.js`:

```javascript
let message = p.hint || (p.driving ? 'WASD  ·  Drive' : 'WASD  ·  Move')
```

Additional prompts are appended based on context:

- `Space  ·  Jump` (when not touring, flying, dancing, boating, elevated, on wheel, tram riding, aiming, transferring)
- `C  ·  First person / Third person` (when not flying, dancing, boating, elevated, on wheel, tram riding, aiming, transferring)
- `E  ·  Return` / `C  ·  View` / `W S  ·  Altitude` (when flying in cruise or ascent mode)

### Dynamic Prompt Updates

The HUD prompt is continuously updated based on the player's state (`p`):

- **Driving**: Shows "WASD · Drive" with speed in mph
- **Boating**: Shows "WASD · Move" with speed in knots
- **Flying**: Shows altitude and flight mode prompts
- **Dancing**: Shows dance-specific prompts
- **Tram**: Shows line number and station
- **Piano**: Shows chord instructions

### Button Prompt Format

Individual button prompts use the format:
- `<kbd>Key</kbd>` for keyboard keys
- `<span class="pad-glyph ...">` for gamepad buttons
- Combined format: `Key · Verb` (e.g., `Space · Jump`, `E · Return`)

## Gamepad Prompt Glyphs (`play/pad.js`)

The pad.js file includes SVG glyphs for each gamepad button:

- **Face buttons**: `bottom`, `right`, `left`, `top`
- **D-pad**: `up`, `down`, `dleft`, `dright`
- **Shoulders**: `lb`, `rb`, `lt`, `rt`
- **Triggers**: `lt`, `rt`

Each glyph is rendered as an SVG icon with appropriate styling.

## Usage in Journal (`play/journal.js`)

The journal also references control prompts when displaying souvenir program entries. Each entry has a `keys` array defining the controls:

```javascript
keys: [['Enter', 'left', 'Sit in'], ['A S D F', 'dpad', 'Play notes']]
```

These are displayed using the `key()` and `pad()` helper functions to render keyboard and gamepad icons alongside control labels.