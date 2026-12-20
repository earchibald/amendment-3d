---
type: Design
title: Light
description: The table LIGHT of the view, the lamps of the world, the shadows, the dark and the exposure, with a place for the bloom that a later change adds.
tags: [design, light, shadow, dark]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T20:00:00Z }
sources:
  - { id: view18, resource: amendment-3d/worlds/18/view.js }
  - { id: notes18, resource: amendment-3d/worlds/18/notes.json }
  - { id: evolution, resource: amendment-3d/docs/EVOLUTION.md }
---

# One table has each number

- Since world 17, the view has one table, `LIGHT`, near the top of `worlds/<n>/view.js`.[^view18]
- The table holds each number that sets how bright the world is: the power and the falloff of each lamp, the fill light, the exposure, the coal and the shadow.
- A change to the light changes a number in that table. A new kind of lamp gets a row there.
- This page does not copy the numbers. Read them in the table of the newest world.

| Row of `LIGHT` | Content |
|---|---|
| `tone` | The tone mapping: ACES. World 17 also tried AgX and did not keep it: see the [sketchbook](/design/sketchbook.md). |
| `exposure` | How the view adapts to the light at the adventurer, as an eye does. |
| `fill`, `hemi`, `darkStone` | The weak light that each material has by itself, warm in a room with lamps and cool in a dark room. |
| `torch`, `lamp`, `day`, `glow`, `lump`, `veins` | The lamps. |
| `coal` | The colour of the coal, and how much of it shows. |
| `shadow` | The two numbers that keep a shadow clean. |

# The lamps of the world

| Lamp | Colour | Character | Since |
|---|---|---|---|
| Torch | `#ffa85c` | Strong and warm, on a wall at 2.3 m. A slow random flicker of 14 %. A flame sprite and a halo. | world 1, new light in world 17 |
| Lantern | `#ffb060` | The light is at the flame, in the cage. A flicker of 7 %. It reaches 3 m when it stands and 5 m in the hand. | world 5, a real lamp in world 18 |
| Daylight | `#fff1d6` | Soft, at the end of the entrance passage. It reaches 2.5 m. | world 15 |
| Glow | `#ffd29a` | A small light with no source, over the book and over the torn page. | world 2 |
| Coal lump | Blue-green | Weak, on the survey table. It is the only lamp of its room. | world 16 |
| Open eye | Orange, pale blue or amber | A small lamp at an eye that glows. | world 4 |

# The shadows

- Since world 17, the torches, the lantern and the daylight make shadows. A wall stops the light of a lamp.[^notes18]
- The shadows are soft (`PCFSoftShadowMap`).
- A solid thing makes a shadow. A transparent thing, a flat sign, a floor and a roof make none.
- Since world 18, the four posts and the base of the lantern make shadows: four bands across the floor and the walls. The roof and the ring of the lantern make none.
- The shelf makes no shadow, because the lantern stands on it.
- A lamp that does not move gets a new shadow picture only when a door, a gate or a plate moves.

# The dark

- No place is fully black. A dark room has a weak, cool fill light, so the adventurer sees its form (world 17).
- The view adapts: it gets brighter in about 4 seconds in a dark place, and darker in about 1 second in a bright place.
- "The dark" of the rules (`MAP.dark`) is a state of the simulation: the Draught Room with no lit lantern near, and the Survey Gallery. In that state, the coal shows.
- The background and the fog are `#07080a`. The fog starts at 9 m and ends at 30 m.

# Rules for light

1. A light has a source that the adventurer can see: a flame, a lump, a door of daylight. The glow over the book is the one exception.
2. A light is warm, unless it is coal or the Listener: see [Palette](/design/palette.md).
3. A flame moves with a slow random motion, not with a regular pulse.
4. Put each number in `LIGHT`. Do not write a power or a colour of a lamp at the place of the mesh.
5. A dark place must still show its form. The owner said that a fully dark view is not good: see [Taste of the owner](/design/taste.md).
6. Light is a signal. The light of the lantern shows the chalk, and the dark shows the coal. A new lamp must not break these two rules.

# Bloom

Empty for now. A session adds a bloom to the view at this time. When it is in a world, that session writes here: what glows, the strength, the threshold, and the things that must not glow.

# Screenshots of the light

Empty for now. World 17 was checked with pictures from a headless browser, but no picture is in the repository. A session with a headless browser can add pictures to `wiki/design/images/` and link them here.

[^view18]: `worlds/18/view.js`, the table `LIGHT`, the functions `fill`, `shadow`, `flicker` and `exposureFor`.
[^notes18]: `worlds/18/notes.json`, features W54 to W57 and defaults D94 to D109.
