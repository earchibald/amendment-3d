---
type: Design
title: Light
description: The table LIGHT of the view, the lamps of the world, the shadows, the dark and the exposure, and the bloom.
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
| `eye` | The two colours of the lamp of the Listener, and `shadow`: with `false`, the lamp makes no shadow and is on only while no wall is between it and the adventurer (for a slow graphics card). Its strength and its reach are in the map (`lamp` of the actor). |

# The lamps of the world

| Lamp | Colour | Character | Since |
|---|---|---|---|
| Torch | `#ffa85c` | Strong and warm, on a wall at 2.3 m. A slow random flicker of 14 %. A flame sprite. Its halo is the bloom since world 19. | world 1, new light in world 17 |
| Eye of the Listener, with a bowed head | Pale blue `#9fd0ff` | Since world 56 the lamp is on the line of the bowed face: 0.15 m in front of the eye, and lower than the eye when the head bows. Near the adventurer, its light falls on the floor at the feet of the adventurer, and not over the head. | world 56 |
| Eye of the Listener, on its way home | Pale blue `#9fd0ff` | 40 % of the awake strength, from the moment that the lantern is back on its plate. At the sleep the lamp goes off. Each fall of the lamp takes 0.3 s in the view. | world 53 |
| Dead torch | Ember `#e23a12` | After the low tone at a doorway (world 42), each torch of the first room dies: the flame and the light go to 0 in 0.5 s. A red ember of 0.03 m stays, with its own light and no light on the room. Eight points of smoke rise 0.3 m. | world 42 |
| Lantern | `#ffb060` | The light is at the flame, in the cage. A flicker of 7 %. It reaches 3 m when it stands and 5 m in the hand. | world 5, a real lamp in world 18 |
| Lantern in the draught | `#ffb060` | Within 4 m of an opening of the Survey Gallery, the flame cone of the lit lantern in the hand tilts about its foot, away from the opening, by the draught value times 35 degrees. The glow moves with the tip. The flicker is 7 % plus the value times 18 %. The lean shakes by 8 %. | world 43 |
| Lantern on the rope | `#ffb060` | The same model and the same light of 5 m, with a flicker of 20 %. It goes down the shaft and lights the faces as it goes. | world 27 |
| Light that stays in the shaft | `#ffb060` | A point light with no shadow, 6 m below the floor of the Shaft Head, with a reach of 6 m and one quarter of the strength of the lantern. It is on only after a lantern went down. | world 27 |
| Daylight | `#fff1d6` | Soft, at the end of the entrance passage. It reaches 2.5 m. | world 15 |
| Glow | `#ffd29a` | A small light with no source, over the book and over the torn page. | world 2 |
| Coal lump | Blue-green | Weak, on the survey table. It is the only lamp of its room. | world 16 |
| Open eye | Orange, pale blue or amber | A small lamp at an eye that glows. | world 4 |
| Eye of the Listener | Pale blue `#9fd0ff`, or dim amber `#c98a3a` while the plate holds it | A point light 0.15 m in front of the head, at 1.9 m. It reaches 3.5 m, with 35 % of the strength of the lantern in the hand (40 % of that in amber). No flicker: stone light is steady. It makes shadows with a picture of 512 points. The body and the head of the Listener make no shadow from it. It is a warning with a direction and a strength: its light is in the view before the figure is. | world 40 (a weaker lamp with no shadow before) |

# The shadows

- Since world 17, the torches, the lantern and the daylight make shadows. A wall stops the light of a lamp.[^notes18]
- The shadows are soft (`PCFSoftShadowMap`).
- A solid thing makes a shadow. A transparent thing, a flat sign, a floor and a roof make none.
- Since world 19, the four posts of the lantern make only faint, soft lines: see "Shadows of the lantern" below. The base, the roof and the ring of the lantern make no shadow.
- The shelf makes no shadow, because the lantern stands on it.
- A lamp that does not move gets a new shadow picture only when a door, a gate or a plate moves.
- Since world 40, the lamp of the eye of the Listener makes shadows too. Its picture is new only when the lamp is on and the Listener moved or turned, or a door moved. The body and the head of the Listener draw no triangle into that picture (the hooks `onBeforeShadow` and `onAfterShadow`), so they make no shadow from their own lamp, and they keep their shadows from each other lamp.

# The dark

- No place is fully black. A dark room has a weak, cool fill light, so the adventurer sees its form (world 17).
- The view adapts: it gets brighter in about 4 seconds in a dark place, and darker in about 1 second in a bright place.
- "The dark" of the rules (`MAP.dark`) is a state of the simulation: the Draught Room with no lit lantern near, and the Survey Gallery. In that state, the coal shows.
- Since world 42, the first room can become a dark place in a run: when its torches die, the weak light of its materials goes from warm (0.2) to cool (0.11) with the flames, and the exposure counts the room as a dark place. The entrance passage has the same stone and goes with it. This room is still not "the dark" of the rules. If the owner finds it too dark, raise the weak light of this room only.
- Since world 50, the catch fades the picture to black in its last 0.5 seconds. The fade is the exposure: it goes to 0 as the square of the part that is left, so the most bright thing, the glow of the eye of the Listener, goes last. No black panel covers the view. This is the one fade of the world. The view does not shake in the catch.
- The background and the fog are `#07080a`. The fog starts at 9 m and ends at 30 m.

# Rules for light

1. A light has a source that the adventurer can see: a flame, a lump, a door of daylight. The glow over the book is the one exception.
2. A light is warm, unless it is coal or the Listener: see [Palette](/design/palette.md).
3. A flame moves with a slow random motion, not with a regular pulse.
4. Put each number in `LIGHT`. Do not write a power or a colour of a lamp at the place of the mesh.
5. A dark place must still show its form. The owner said that a fully dark view is not good: see [Taste of the owner](/design/taste.md).
6. Light is a signal. The light of the lantern shows the chalk, and the dark shows the coal. A new lamp must not break these two rules.

# Bloom

World 19 has a bloom: a soft light around each bright thing. The file `worlds/19/bloom.js` makes it with three.js only. The numbers are in the row `bloom` of the table `LIGHT`.

| Number | Value | Meaning |
|---|---|---|
| `strength` | 0.3 | The part of the bloom in the picture. The owner prefers restraint: keep it below 0.5. |
| `limit` | 1.1 | A thing blooms when its light after the exposure is more than this. |
| `knee` | 0.3 | The soft edge of the limit, so that a thing near the limit does not flash. |
| `cap` | 3 | The most light that one point gives to the bloom. |

- What glows: a flame, the panes of the lantern, the plane of daylight, coal, an open eye of a wall, the eye of the Listener.
- What must not glow: a wall or a floor in the light of a lamp, chalk, a page, and each text of the HUD. If one of them glows, raise `limit`.
- The eye of the Listener must stay a drawing that the player can read. A bloom that hides its lines is too strong.
- Do not add a halo sprite to a new lamp for the look of a bloom. The bloom does this work.
- A glow near a surface must be flat on that surface. A picture that always looks at the camera goes into the wall, and the wall cuts a part of it. World 19 repaired this for the open eyes of the walls.

# Shadows of the lantern

World 18 gave the lantern a brass cage, and its posts and base made shadows. The owner said that they were much too harsh. Since world 19:

- The base makes no shadow.
- A bar of 2 mm in each post makes the shadow, and not the post (`LIGHT.lamp.bar`).
- The edge of each shadow of the lantern is wide (`LIGHT.lamp.soft`), and its shadow picture is small (`LIGHT.lamp.map`).
- The result is four faint lines that sway. A thing between a lamp and the adventurer must never make most of the view black.

# Screenshots of the light

A headless browser made these pictures of world 19, with the graphics card of one computer.

| Picture | What it shows |
|---|---|
| [The first room](/design/images/shot-19-first-room.jpg) | Two torches, the shadow of the lectern, the bloom of a flame. |
| [An open eye](/design/images/shot-19-open-eye.jpg) | The glow of an open eye, flat on its wall, below a torch. |
| [The Listening Chamber](/design/images/shot-19-listening-chamber.jpg) | The light of the lantern in the hand, and the faint lines of its posts. |
| [The Listener](/design/images/shot-19-listener.jpg) | The Listener awake, its eye with a bloom, and its shadow. |
| [The lantern on the floor](/design/images/shot-19-lantern-on-floor.jpg) | The lantern at its first place, and the chalk words above it. |
| [The Draught Room in the dark](/design/images/shot-19-draught-room-dark.jpg) | The lantern on the shelf, the coal on the latch and on the rims of the pits. |
| [The Survey Gallery](/design/images/shot-19-survey-gallery.jpg) | A room with the coal lump as its only lamp, after the exposure adapted. |

[^view18]: `worlds/18/view.js`, the table `LIGHT`, the functions `fill`, `shadow`, `flicker` and `exposureFor`.
[^notes18]: `worlds/18/notes.json`, features W54 to W57 and defaults D94 to D109.
