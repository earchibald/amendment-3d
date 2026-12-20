---
type: Design
title: Geometry
description: The sizes that repeat in the world: the walls, the openings, the passages, the furniture and the ranges, with the floor plan of world 18.
tags: [design, geometry, sizes, map]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T20:00:00Z }
sources:
  - { id: core18, resource: amendment-3d/worlds/18/core.js }
  - { id: notes18, resource: amendment-3d/worlds/18/notes.json }
---

![The floor plan of world 27](/design/images/floor-plan.svg)

# Units and directions

- One unit is 1 m. A time is in seconds.[^core18]
- x goes east, z goes south and y goes up. North is the wall opposite the entrance.
- The compass, the journal and the chalk use the same directions.

# The adventurer

| Size | Value |
|---|---|
| Radius | 0.3 m |
| Height | 1.8 m |
| Eye height | 1.6 m |
| Walk and run | 3.2 m/s and 5.2 m/s |
| A quarter turn | 90 degrees in 0.2 seconds |
| Field of view | 72 degrees from top to bottom |

# The sizes that repeat

| Thing | Size | Where |
|---|---|---|
| Wall | 0.3 m thick | Each wall |
| Room height | 3 m | Each room and each passage |
| Passage | 1.2 m wide | The entrance, the dark passage, the two east passages, the service passage |
| Opening for a slab or a door | 1.2 m wide and 2.2 m high | The north slab, the east slab, the door of the Draught Room, the east archway of the gallery, the east archway of the camp |
| Lintel above an opening | From 2.2 m to the roof | The same places |
| Carved eye on a wall | 0.5 m wide, at 1.6 m | The first room |
| Torch | At 2.3 m, in the middle of a wall | The first room |
| Range for F | 1.5 m from the centre of the thing | The torn page, the lantern, the shelf, the pedestals |

# The sizes that differ, with the reason

| Thing | Size | Reason |
|---|---|---|
| The doorway of the first room | 1.2 m wide and 2.1 m high | It is the oldest opening (world 1). |
| The two doorways of the service passage | 1.2 m wide and 2.1 m high | A doorway for a person, not for a slab. The change text of world 20 gave the numbers. |
| The roof of the service passage | 2.5 m | A service passage is lower than a room (world 20). A floor with `height` has its own roof. |
| The roof of the stair and of the camp | 2.2 m above the gallery floor; 2.5 m above the camp floor | The improvement text of world 22 gave the numbers. A floor with `level` is below the ground, and its `height` is the place of its roof above the ground. |
| A step of a stair | 0.3 m long and 0.2 m high | The adventurer walks over it with no key, and the eye follows the floor (world 22). |
| The frame of the daylight | 0.8 m wide and 2.2 m high, with jambs of 0.2 m | The change text of world 15 gave these numbers. |
| The arch of the shaft | 1.4 m wide and 2.4 m high | It is a different kind of opening: a seal, not a door (world 16). |
| The range of the journal | 2 m | It is also the range of the three sightings (world 2). |
| The range of the survey sheet | 1.8 m | The table is large (world 16). |

# The rooms

| Room | Size (west to east, north to south) | Light |
|---|---|---|
| First room | 8 m by 6 m | Two torches |
| Entrance passage | 1.2 m by 3 m, with the daylight at its end | The daylight |
| Dark passage | 1.2 m by 4 m | None |
| Listening Chamber | 6 m by 5 m | The lantern, before the take |
| Draught Room | 6 m by 5 m | None |
| Survey Gallery | 5 m by 8 m | The coal lump |
| Service passage | 1.2 m wide: 7.3 m south, then 9.2 m west | None |
| Stair | 1.2 m wide: five steps of 0.3 m, each 0.2 m lower (world 22) | None |
| Camp | 4 m by 3 m, 2.5 m high, 1 m below the other rooms (world 22) | The coal lump |
| Way to the Shaft Head | 1.2 m wide, 2.5 m high: 3 m east, then 5 m north (world 24) | None |
| Shaft Head | 4 m by 4 m, 2.5 m high, at the level of the camp (world 24) | None |

# The furniture

| Thing | Size |
|---|---|
| Lectern | 0.6 m by 0.5 m, 1.1 m high |
| Plate | 1.2 m by 1.2 m, 0.04 m above the floor |
| Listener | 0.6 m by 0.4 m, 1.7 m high, with a head of 0.4 m |
| Lantern | 0.2 m by 0.2 m, 0.24 m high |
| Pedestal | 0.4 m by 0.4 m, 1 m high |
| Shelf | 0.5 m by 0.4 m, 1 m high |
| Pit | 1.6 m by 1.6 m, with a wooden floor 1.2 m down |
| Survey table | 1.4 m by 0.9 m, 0.9 m high |
| Vent | 0.4 m by 0.2 m |
| Service door | 1.2 m by 2.1 m, 0.1 m thick, of wood with two iron bands |
| Bar of the service door | 1.4 m long, 1.1 m above the floor |
| Stool | 0.3 m by 0.3 m, 0.4 m high, 0.05 m from the wall (world 21) |
| Chalk map | 2.6 m by 2 m on the wall, with its centre at 1.4 m. Its scale is 0.1 m for each metre (world 21) |
| Bedroll | 1.8 m by 0.6 m, 0.08 m high, with a roll of 0.15 m at one end (world 22) |
| Satchel | 0.35 m by 0.15 m, 0.25 m high. Its open flap lies on the floor, 0.18 m long (world 22, flat since world 23) |
| Flint and steel | A striker of 0.08 m and a flint of 0.04 m, on the flap (world 23) |
| Chalk eye of the camp | 0.12 m wide, at the height of the tally (world 23) |
| Chalk plan of the camp | 1.6 m by 1 m on the wall, with its centre 1.5 m above the floor. Its scale is 0.1 m for each metre (world 23) |
| Shaft | A hole of 1.6 m by 1.6 m, with a curb of 0.3 m by 0.5 m around it, 0.9 m from each wall (world 24) |
| Ring and rope | A ring of 0.12 m in the top of the curb, and a rope of 0.03 m (world 24) |
| Chalk drawing of the rope | 0.5 m by 0.9 m, with its centre 1.4 m above the floor (world 24) |
| Tally in the shaft | Strokes of 0.08 m, 0.03 m apart, in groups of five; 7 groups in a row with a pitch of 0.2 m; 32 rows, 0.15 m apart, from 1.2 m to 6 m below the floor (world 27) |
| Mark on the back of the Listener | Twelve strokes of 0.05 m, 0.015 m apart, in groups with a pitch of 0.1 m: a row of about 0.23 m, with its centre 1.2 m above the floor (world 30) |
| Chalk drawing of the plate | 1.2 m by 0.6 m on the north wall of the first room, with its centre 1.4 m above the floor and 2 m from the west wall (world 31) |
| Bow of the Listener | Awake, the head ball bows about its centre (1.9 m), to 35 degrees down at most, at 120 degrees each second: 6 degrees at 3 m, 17 degrees at 1 m, 31 degrees at 0.5 m. The eye is on the ball, 0.2 m from its centre along the face. The turn about the upright axis comes first, and then the bow (world 56) |
| Head of the Listener | The head ball and its face turn as one part about the upright axis of the figure, to 100 degrees to each side, at 60 degrees each second. The body does not turn. Six dust points fall 0.3 m from the neck, at 1.7 m, on a ring of 0.12 m (world 55) |
| Rope, hold and swing | The hold takes the rope 0.05 m down, with a tremble of 0.004 m. The swing turns the hanging part about its top end, at the lip of the curb: 0.04 m to each side at 1 m below the lip, and then 0.02 m (world 52) |
| Tally of the threshold | Upright cuts of 0.08 m, 0.03 m apart, on the west wall of the entrance passage, 1.2 m from the doorway and 1.4 m above the floor. Six chips drop 0.2 m at the cut (world 37) |
| Listening bore | A flat square of 0.5 m on the floor of the Listening Chamber, with a hole of 0.06 m and twelve cuts of 0.04 m on a ring of 0.3 m. Six points of dust rise 0.3 m above it (world 36) |
| Bore in the plug | A round hole of 0.06 m, 0.15 m above the floor, with a ring of dust of 0.2 m below it (world 33) |
| Rolled sheet | A dark grey cylinder, 0.25 m long and 0.04 m thick, on the south curb. Its east end is 0.2 m west of the ring (world 29) |
| Brass map tube | 0.3 m long and 0.05 m thick, with a cap at each end, on the south curb. Its west end is 0.2 m east of the ring (world 25) |
| Tally | 0.95 m wide, strokes of 0.12 m, with its centre 1.3 m above the floor (world 22) |

# Rules for new geometry

1. Give each size and each place in metres, in `MAP`. The view draws each entry.
2. Use the sizes that repeat: a wall of 0.3 m, a height of 3 m, a passage of 1.2 m, an opening of 1.2 m by 2.2 m.
3. A thing that the adventurer must look at is at 1.6 m, the eye height.
4. A thing in the middle of a room is in the way. This is good when the adventurer must go around it, as with the lectern and the table.
5. Keep the forms simple: boxes, planes, a ball, a cone. The implementor cannot see the view.
6. Measure before you connect two rooms. The change of world 16 asked for a passage of 2.5 m between two places that are 16 m apart. The change of world 20 gave 7.3 m and 9.2 m, and these numbers fit the map.
7. The adventurer can always get to the entrance.
8. When the map changes, change `floor-plan.svg`.

[^core18]: `worlds/18/core.js`, `PLAYER` and `MAP`.
