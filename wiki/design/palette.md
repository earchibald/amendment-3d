---
type: Design
title: Palette
description: Each colour of the world and of the shell, with its value, its use and its meaning, and the rules for a new colour.
tags: [design, colour, palette]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T20:00:00Z }
sources:
  - { id: view18, resource: amendment-3d/worlds/18/view.js }
  - { id: shell, resource: amendment-3d/public/shell.css }
---

![The palette](/design/images/palette.svg)

# The idea of the palette

- The world is grey-brown stone with warm light. A colour with force is rare, and each one has a meaning.
- Warm colours are fire and daylight. Blue-green is coal. Pale blue is the Listener.
- The shell uses ivory, ink and brass, as a table for a card game. The sibling project Amendment gave this look.

# The world

The values are in `worlds/18/view.js`.[^view18] The stone and the wood have a range of tones, because the code gives each block its own tone.

## Stone

| Colour | Value | Use |
|---|---|---|
| Wall block | A grey from 96 to 140, a little warm | The blocks of each wall |
| Wall joint | `#3a3733` | The joints between the blocks |
| Flagstone | A grey from 78 to 114 on `#2b2926` | Each floor |
| Roof | `#4a4640` | Each roof |
| Carved stone | `#8f897e`, with the tint `#b9b2a6` | The lectern, the plate, the pedestals, the shelf, the Listener (lighter than a wall since world 17) |
| Plug | The wall texture with the tint `#6f6c68` | The plug of the shaft |
| Door stone | `#5d5a55` | The door of the Draught Room |
| Dark kinds | The same textures with the tint of `LIGHT.darkStone` | Each room with no torch |

## Wood, iron, brass, glass

| Colour | Value | Use |
|---|---|---|
| Plank | A brown from 70 to 100, on `#2a1c10` | The floor and the steps of a pit, the survey table |
| Book cover | `#4a2c1a` | The journal |
| Iron | `#1c1712` | The vents, the bolts of the plate |
| Iron band | `#1b1713`, rivets `#3a342c` | The door of the Draught Room |
| Torch bracket | `#2c2118` | The two torches |
| Brass | `#b08a3c` | The lantern, the coal dish, the theodolite |
| Glass | `#ffc98a` at an opacity of 0.25 | The panes of the lantern. Dark (`#1a1410`) with no flame. |
| Soot | 18, 14, 10 at 0.9 | One pane of the lantern |

## Parchment and chalk

| Colour | Value | Use |
|---|---|---|
| Book page | `#e6d6ad` | The journal, the survey sheet |
| Torn page | `#e2d2a8` | The torn page |
| Panel | From `#ecdcb2` to `#c9b07c` | The parchment panel on the screen |
| Ink | `#2e2013` on the panel; 40, 26, 14 on a page | Each text of Orla Venn on parchment |
| Chalk | 236, 232, 220 (`#ece8dc`) | Each chalk line |

## Light

| Colour | Value | Use |
|---|---|---|
| Torch | `#ffa85c` | The two torches of the first room |
| Lantern | `#ffb060` | The lantern of Orla Venn (world 18) |
| Flame of the lantern | `#fff3c4` | The cone of the flame |
| Daylight | `#fff1d6`; the plane goes from `#fffdf0` to `#f3d9a0` | The door of daylight at the entrance (world 15) |
| Glow | `#ffd29a` | The small light over the book and over the torn page |
| Ember | `#ff3b1c` | The wick after the draught (world 18) |
| Fill, warm | `#ffe2c4` | The weak light of a room with lamps |
| Fill, cool | `#9db4dc` | The weak light of a dark room |
| The dark | `#07080a` | The background and the fog |

## The eyes and the coal

| Colour | Value | Meaning |
|---|---|---|
| Eye, open | `#ff8a2a`, with an iris from `#fff0b0` to `#b53c00` | The room answered a look |
| Eye, Listener | `#a9d6ff`, with an iris from `#f2fbff` to `#2f6fb0` | The Listener is awake |
| Eye, locked | The tint `#8f6a35` | The Listener is held |
| Coal | `#2fae90` in a seam; 150, 255, 225 in the core of a vein | A thing to find in the dark |

# The shell

The values are the variables of `public/shell.css`.[^shell]

| Variable | Value | Use |
|---|---|---|
| `--rim` | `#0e0c0a` | The page |
| `--panel` | `#1c1712` | A dark panel, a strip |
| `--table`, `--table-deep` | `#3a2c1c`, `#120e0a` | The table colours from the sibling project |
| `--ivory` | `#f4eee0` | A light panel, a sheet, a toast |
| `--ink` | `#1b1814` | Text on ivory |
| `--text` | `#ece7dc` | Text on the dark page |
| `--muted` | `#b3a892` | A text of less weight, a border |
| `--brass` | `#f0a843` | The main button, the tab that shows, the focus ring, each accent |
| `--red`, `--blue`, `--green` | `#b21e2b`, `#1b5aa3`, `#1c7439` | States: a fault, a note, a success |

# Rules for a new colour

1. Look in this page first. Use a colour that exists when the meaning is the same.
2. A colour with force is a signal. Do not use orange, pale blue or blue-green for a decoration.
3. A thing of the builders is stone grey. A thing of Orla Venn is brass, parchment, ink or chalk.
4. A light is warm, unless it is coal or the Listener.
5. Put each number of a light in the table `LIGHT`, not in the code of a mesh: see [Light](/design/light.md).
6. In the shell, use a variable. Do not write a new colour value in a rule when a variable fits.
7. When a change adds a colour, add it to this page and to `palette.svg`.

[^view18]: `worlds/18/view.js`, the texture functions, the table `mats`, and the table `LIGHT`.
[^shell]: `public/shell.css`, the block `:root`.
