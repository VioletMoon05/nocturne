---
kind: game
engine: Three.js
---

# Nocturne

Original game by [blendi on Patch](https://patch.gg/games/blendi/nocturne) · [Original source](https://git.patch.gg/blendi/nocturne.git) · [Patch licence](LICENSE)

This branch adds an unofficial [Windows desktop app](desktop/README.md). The standard executable opens the original game on Patch by default, even when a local build exists. The desktop changes do not grant permission to redistribute the game outside Patch.

Rain on the tram wires, a saxophone over the rooftops and a roadster parked outside the club. Spend a night exploring an Art Deco city at street level, above the skyline or out on the river.

![Brass View, looking across the crossing toward the Royale](play/brass.webp)

**Building from a clone?** Read [MISSING_ASSETS.md](MISSING_ASSETS.md) for the 28 private inputs and run `node tools/check-assets.mjs` to list missing files. Players on Patch need no separate downloads.

## Play

Choose **Enter the city** at the title. You can change settings while the streets load. Your first stop is Brass View. Walk around the brass railing or hold Shift and run straight for it to vault. Cross the street for the late show, then follow the tram tracks or take the hotel lift up to the Opal Room.

| Action | Keyboard and mouse | Standard controller |
| --- | --- | --- |
| Move and look | WASD, click the scene and move the mouse | Left and right sticks |
| Interact, board or leave | E | Left face button |
| Change camera | C | Top face button |
| Run, jump | Shift, Space | Left bumper, bottom face button |
| Accelerate, reverse and brake | W, S, Space | Right trigger, left trigger, bottom face button |
| City map | M | View or Select |
| A Night Out | J | D-pad left |
| Pause | Esc | Start |

The map shows 73 stops. Select a landmark and press **Space** for a walking route or **Enter** to travel. A route may pass through the lift, across a bridge or up a staircase. Traffic and crowds can move into your path. You need to finish boarding and lose any police pursuit before travelling. Open **Controls** in the title or pause menu for the full keyboard, controller and touch guides.

**A Night Out** is an optional programme. Trade four notes with the saxophonist, finish a ballroom turn, ring for a tram stop, drive the avenue, pilot the Vesper and see the city from the top of the Empress. Stamps unlock an invitation to the midnight performance. Visiting the destination alone earns no stamp.

Completed stamps and settings save in this browser when local storage is available. The current street position, traffic, police, partial distances and unfinished performances do not persist across a reload. **Restart** returns to Brass View and resets the city while keeping stamps and settings.

## Performance

Use a browser with hardware acceleration and WebGL 2. **Auto** adjusts the rendering budget while playing. **Light** reduces effects and resolution. **High**, **Ultra** and **Cinematic** prioritise detail on faster hardware. The host can cap the selected quality. For steadier pacing on slower devices try Light and a 30 fps limit. Settings also cover audio levels, camera sensitivity, stick drift, vibration, hints and reduced motion.

## Build a private copy

Use Node.js 22.12 or later, npm and Git LFS. The repository intentionally omits 28 inputs. Follow [MISSING_ASSETS.md](MISSING_ASSETS.md) to prepare them locally before starting the server or building. Original performance data and private model files belong outside Git.

```sh
git lfs pull
npm ci
npm run preflight -- --exact
npm test
npm run dev
```

The development server binds to loopback on port 8475. For a release, run `npm run build`, `pch validate` and `pch check`. Use `pch check --serve` to test the contents of `dist` with Patch’s game headers. Try the drive, map, piano, dance, tram, river and wheel. Test a keyboard, a controller, mobile layouts and focus loss. The manifest selects the **private** channel. Keep test builds private.

## Licence

The [Patch licence](LICENSE) covers the original work in this project. The [licence notes](LICENCE-NOTES.md) describe third-party material, the cast and asset handling. Credits are available from the title screen. No social video soundtrack, film-edit tools or account credentials are needed to play.
