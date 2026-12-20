---
type: Lore
title: The Draught Room
description: The third room, east of the Listening Chamber, with two pits, three pedestals, a shelf for the lantern, the coal that shows in the dark, and a door to a place that no change has built.
tags: [lore, place, puzzle, lantern]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T12:00:00Z }
sources:
  - { id: notes12, resource: amendment-3d/worlds/12/notes.json }
  - { id: core12, resource: amendment-3d/worlds/12/core.js }
  - { id: notes13, resource: amendment-3d/worlds/13/notes.json }
  - { id: notes14, resource: amendment-3d/worlds/14/notes.json }
canon_since: world 12
---

# Canon

## The way in

- A stone plate in [the stone room](/lore/the-stone-room.md) locks the Listener. Then a slab in the middle of the east wall of [the Listening Chamber](/lore/the-listening-chamber.md) rises into the roof.[^notes12]
- Behind the slab, a dark passage of 1.5 m goes east into the Draught Room.[^notes12]
- The Listener cannot come into the passage or the room.[^notes12]

## The room

- The Draught Room is 6 m from west to east, 5 m from north to south and 3 m high. It has no torch. It is as dark as the Listening Chamber.[^notes12]
- The floor has two open pits, each 1.6 m by 1.6 m. One is in the north-west part, and one is in the south-east part, in front of the south pedestal.[^core12]
- Each pit has a wooden floor 1.2 m down and wooden steps at its west edge. A fall does not end the run.[^notes12]
- Three stone pedestals, 1 m high, stand in a line from north to south, 2 m from the east wall. In the light, the three look the same.[^notes12]
- A stone shelf stands at the west wall, 1 m south of the passage. The adventurer can set the lantern on it and take it again.[^notes12]
- Since world 14, a small chalk drawing of Orla Venn is on the wall directly above the shelf: a lantern, 0.3 m wide. It has no arrow and no words. In world 13, the drawing also had an arrow that pointed down to the shelf.[^notes14]
- A stone door with iron bands is in the middle of the east wall.[^notes12]

## The chalk and the coal

- Chalk words of [Orla Venn](/lore/orla-venn.md) are above the door: "Lamp-light shows the chalk; only the dark shows the coal. O.V."[^core12]
- Chalk marks on the floor show the way between the pits. They show only in the light of the lantern.[^notes12]
- When the lantern stands on the shelf and the adventurer is more than 3 m from it, veins of coal glow blue-green on the south pedestal only.[^notes12]
- Since world 13, the veins are thick, and a soft halo is over the south pedestal. The adventurer sees it from each place in the room.[^notes13]
- Since world 13, a thin seam of coal is on the rim of each pit. It glows only in the dark, as the veins do. Thus the dark shows the outline of the two pits.[^notes13]
- The south pedestal is the latch. A press on it slides the door open in 2 seconds. A press on the north or the middle pedestal gives a hollow sound and does nothing.[^notes12]
- Thus the two halves of her sentence are the two halves of the puzzle: the light for the safe way, and the dark for the latch. Since world 13, each half shows the pits: the chalk in the light, and the coal in the dark.

## The door

- In the worlds 12 to 15, an undefined area was behind the door: the adventurer went into the dark there, and the run ended with "You went into the dark."[^notes12]
- Since world 16, a passage of 1.5 m goes from the door east into [the Survey Gallery](/lore/the-survey-gallery.md). The door is in the east wall.

# Where the text comes from

| Part | Source |
|---|---|
| The room, the pits, the pedestals, the shelf, the door, the chalk words, the coal and the latch | The change text of the player for world 12. Antigravity (Gemini) suggested it, and the player selected it. |
| The coal on the rims of the pits, the stronger glow of the latch, the drawing above the shelf | Change 14 of the player asked for a way to see the pits and for more guidance (world 13). Claude Code selected the three things: defaults D72 to D76 |
| The wooden floor of the pits, the south pedestal as a pillar in the south pit, the line of the chalk marks, the text "F: Press" | Claude Code (defaults D57 to D71) |

# Readings of the session that wrote this page (not canon)

- The name "Draught Room" can mean a room for drawings: the work of a mapmaker. It can also mean a room with moving air, from the open way behind the door.
- Orla Venn wrote above the door, so she solved the room. She left her lantern in the chamber before it. Possibly she went on through the door in the dark.
- The coal that shows only in the dark is a second kind of eye: the room hides its answer from a person who brings light.

# Open questions

- What is behind the door? Answered in world 16: the Survey Gallery.
- Who dug the pits, and who put wooden steps in them?
- Why does coal glow in this room, and why on one pedestal only?
- How did Orla Venn come here? The slab opens only when the plate locks the Listener. Did she lock it, and who let it go again?

# A change must not contradict

- The chalk words above the door are final.
- The south pedestal is the latch, and only the dark shows it. A change must not make the three pedestals different in the light.
- The hints in this room have no words and no arrows. The owner wants a visual hint, not an instruction (world 14).
- Coal glows only in the dark. Among the pedestals, only the latch has coal. The pits have coal on their rims.
- The chalk marks show only in the light of the lantern.
- A fall into a pit does not end the run, and the adventurer can climb out.
- The door is in the east wall, and it slides north into the wall. The Survey Gallery is behind it.
- An unlit lantern gives no light: with it, the adventurer is in the dark in this room, and the coal shows (world 16).

[^notes12]: `worlds/12/notes.json`, features W36 to W45 and defaults D57 to D71.
[^notes14]: `worlds/14/notes.json`, feature W42 and defaults D75, D77 and D78.
[^notes13]: `worlds/13/notes.json`, features W42 and W43 and defaults D72 to D76.
[^core12]: `worlds/12/core.js`, `MAP.pits`, `MAP.texts`, `MAP.dark`, `MAP.trails` and `MAP.objects`.
