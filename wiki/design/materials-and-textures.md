---
type: Design
title: Materials and textures
description: How the world makes stone, wood, iron, brass and glass with no image file, the scale of a texture, and the rules for a new material.
tags: [design, materials, textures, canvas]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T20:00:00Z }
sources:
  - { id: view18, resource: amendment-3d/worlds/18/view.js }
  - { id: guide, resource: amendment-3d/CLAUDE.md }
---

# The first rule: each texture is drawn on a canvas

- The world has no image file, no sound file and no model file.[^guide]
- A function draws each texture on a canvas when the view starts. The function `canvasTexture` makes a three.js texture from it.[^view18]
- The random numbers of a texture come from `noise(seed)`, with a fixed seed. Thus a texture is the same in each run.
- The images of this design guide are the only image files in the repository. The world does not load them.

# The scale

| Thing | Scale |
|---|---|
| A wall, a floor, a roof | One texture covers 2 m by 2 m. `boxGeometry` and `planeGeometry` set this scale on each face. |
| A small thing: a pedestal, the shelf, the lectern, the table | One texture covers 1 m by 1 m. |
| The door of the Draught Room | One texture covers each face. |
| A sign, an eye, a carving | One texture covers its plane. A plane is 6 mm in front of its wall. |

# The textures

| Texture | Function | Size | Look |
|---|---|---|---|
| Stone wall | `stoneWall` | 512 | 5 courses of 3 blocks in 2 m, with joints of 8 points. Each block has its own grey. Fine specks. |
| Flagstone | `flagstone` | 512 | 4 by 4 slabs in 2 m, with joints of 6 points. |
| Roof | `ceilingStone` | 256 | One grey with specks. No joints. |
| Carved stone | `carvedStone` | 256 | One lighter grey with specks. No joints: one piece of stone. |
| Wood | `woodPlanks` | 256 | 5 planks, each with its own brown and short dark lines. |
| Door with iron | `ironDoor` | 256 | Stone with three iron bands and six rivets on each band. |
| Wooden door | `woodDoor` | 256 | The planks of `woodPlanks`, with two iron bands and six rivets on each band, in the colours of the stone door (world 20). |
| Chalk dust | `chalkDust` | 128 | A pale round smear with no edge and small gaps, for the floor at the stool (world 21). |
| The lines and the pictures | See [Line art](/design/line-art.md) | 256, 1024 by 256, or 1300 by 1000 for the chalk map | Transparent between the lines. |
| The lights | `flameSprite`, `glowSprite`, `emberSprite`, `frostSprite`, `daylight` | 128 or 256 | A round gradient that goes to nothing at the edge. |

# The materials

| Material | Kind in three.js | Numbers |
|---|---|---|
| Stone, flagstone, roof | Standard | Roughness 0.9 to 1, no metal |
| Carved stone | Standard | Roughness 0.85, with the tint `#b9b2a6` |
| Wood | Standard | Roughness 0.9 |
| Pale wood | Standard | The planks with the tint `#e6dcc4`, roughness 0.9. The stool of Orla Venn (world 21) |
| Chalk | Standard | `#ece8dc`, roughness 1. The lump of chalk (world 21) |
| Cloth | Standard | Grey, `#8b8882`, roughness 1, no texture. The bedroll (world 22) |
| Leather | Standard | Brown, `#6b4a2b`, roughness 0.75, no texture. The satchel (world 22) |
| Iron | Standard | `#1c1712`, roughness 0.7, metal 0.4 |
| Brass | Standard | `#b08a3c`, roughness 0.4 to 0.45, metal 0.6 to 0.8 |
| Glass | Standard, transparent | `#ffc98a`, opacity 0.25, roughness 0.2 |
| A thing that glows | Basic (no lamp lights it) | An open eye, the flame, the coal, the daylight |
| A glow around a light | Sprite, additive | It always looks at the camera |

- Since world 17, each standard material goes through the function `fill`. It gives the material a weak light of its own, so no place is fully black: see [Light](/design/light.md).
- A dark room uses the same textures with a tint (`stone-dark`, `flagstone-dark`, `ceiling-dark`).

# How the materials make the world readable

- A wall has joints. A carved thing has none. Thus the adventurer sees a thing in front of a wall (world 17).
- A thing of the builders is stone. A thing of Orla Venn is wood, brass, parchment or chalk.
- Metal is rare: iron for a vent, a bolt and a band; brass for an instrument of the mapmaker.

# Rules for a new material or texture

1. Draw it on a canvas, with `noise(seed)` and a new seed. Do not add an image file.
2. Keep the scale: 2 m for a room surface, 1 m for a small thing.
3. Use a standard material for a thing that a lamp lights, and send it through `fill`.
4. Use a basic material only for a thing that glows by itself.
5. A transparent material makes no shadow. Say in the code if a solid thing must make no shadow, and why.
6. Keep the geometry simple: boxes, planes, a cone, a cylinder. The implementor cannot see the view.
7. Add the texture and the material to this page.

[^view18]: `worlds/18/view.js`, the part "Textures" and the table `mats`.
[^guide]: `CLAUDE.md`, the section "Contracts that you must keep".
