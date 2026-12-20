---
type: Design
title: Design guide - start here
description: The one source for the style of Amendment 3D: how to use the guide, its pages, the rule that keeps it current, and the list of the parts that are still empty.
tags: [design, guide, style]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T20:00:00Z }
sources:
  - { id: view18, resource: amendment-3d/worlds/18/view.js }
  - { id: core18, resource: amendment-3d/worlds/18/core.js }
  - { id: shell, resource: amendment-3d/public/shell.css }
  - { id: evolution, resource: amendment-3d/docs/EVOLUTION.md }
  - { id: guide, resource: amendment-3d/CLAUDE.md }
---

# What this guide is

This guide is the one source for the style of Amendment 3D: what a thing looks like, what it sounds like, and how a text is written.
The designers use it. The designers are the advisors, the implementor (Claude Code) and the owner.

The guide has two parts:

- The **hard part** gives the rules that are true now. Each rule comes from the code of the newest world, from the shell or from the lore.[^view18]
- The **sketchbook** holds ideas: sketches, wireframes, the ideas that we kept and the ideas that we did not keep.

The guide changes with the world. It is not final at any time.

# Why the guide is in the wiki

- The advisors read the wiki. The server puts the [advisor brief](/advisor-brief.md) in each prompt, and the brief points to this guide.
- The wiki has a check (`wiki/tools/reindex.py`) and a log. The guide gets the two.
- The lore and the guide are near to each other. A design has a meaning, and the meaning is lore.

`docs/EVOLUTION.md` stays the record of the versions. This guide does not copy it.

# The pages

| Page | Content | State |
|---|---|---|
| [Line art](/design/line-art.md) | The eyes, the chalk, the carved lines, the coal, the pages. The rules for a new design. | Filled |
| [Palette](/design/palette.md) | Each colour, with its value and its meaning. | Filled |
| [Materials and textures](/design/materials-and-textures.md) | Stone, wood, iron, brass, glass. The rule that the world draws each texture on a canvas. | Filled |
| [Light](/design/light.md) | The table `LIGHT`, the lamps, the shadows, the dark. | Filled. The part "Bloom" is empty. |
| [Sound](/design/sound.md) | Each made sound and its character. | Filled |
| [Text and HUD](/design/text-and-hud.md) | The prompts, the parchment panel, the compass, the fonts. | Filled |
| [Shell](/design/shell.md) | The tabs, the panels, the colours, the focus ring, the keys. | Filled. The part "Wireframes of the shell" is empty. |
| [Geometry](/design/geometry.md) | The sizes that repeat. | Filled |
| [Taste of the owner](/design/taste.md) | What the owner said about style. | Filled |
| [Sketchbook](/design/sketchbook.md) | Sketches, wireframes, ideas that we kept and ideas that we did not keep. | Started. The part "Screenshots" is empty. |

# The images

The images are in `wiki/design/images/`. Image files are permitted in that directory only. The world itself still has no image file.

| Image | Content |
|---|---|
| [line-art-eyes.svg](/design/images/line-art-eyes.svg) | The eye in its six forms, with the numbers of the code. |
| [line-art-chalk.svg](/design/images/line-art-chalk.svg) | The chalk words, the chalk signs and the floor marks. |
| [line-art-carving-and-coal.svg](/design/images/line-art-carving-and-coal.svg) | The draught lines on the plug, a vein and a seam of coal. |
| [palette.svg](/design/images/palette.svg) | Each colour as a swatch. |
| [floor-plan.svg](/design/images/floor-plan.svg) | A wireframe of the rooms, the service passage, the stair, the camp and the Shaft Head of world 25. |
| [hud-wireframe.svg](/design/images/hud-wireframe.svg) | A wireframe of the view during a run. |

Each image is an SVG file that a session wrote by hand from the numbers of the code. No image is a picture of the 3D view. No session that wrote this guide saw the 3D view.

# The rule that keeps the guide current

`CLAUDE.md` has this rule in the procedure for a change:[^guide]

- A change that adds or changes a visual design, a sound, a text style or a part of the shell updates the page of this guide for it.
- An option that a change did not select, or that a later change removed, goes into the [sketchbook](/design/sketchbook.md), with the reason and the world.
- A new image goes into `wiki/design/images/`.

# How to add to the guide

1. Find the page for the subject. If no page fits, make a new page in `wiki/design/` and add it to the table above.
2. Write the rule as it is in the code now. Give the number, the colour or the name of the function.
3. Name the world that showed the design first.
4. Mark a part with no content as empty, with the words "Empty for now".
5. Add a line to `wiki/log.md`, and run `python3 wiki/tools/reindex.py`.

# The parts that are empty now

| Part | Page | Who can fill it |
|---|---|---|
| Bloom | [Light](/design/light.md) | The session that builds the bloom |
| Screenshots | [Sketchbook](/design/sketchbook.md) | A session with a headless browser |
| Wireframes of the shell | [Shell](/design/shell.md) | A session that changes the shell |
| Sketches by the owner | [Sketchbook](/design/sketchbook.md) | The owner |
| Music | [Sound](/design/sound.md) | No world has music |

[^view18]: `worlds/18/view.js`, the newest world when this guide started.
[^guide]: `CLAUDE.md`, the sections "How to implement a change" and "A change to the shell or the server".
