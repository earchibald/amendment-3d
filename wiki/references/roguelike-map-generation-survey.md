---
type: Reference
title: Roguelike map generation survey
description: Methods that classic roguelike games use to make floors, and what the evolving-rpg project took from them, with measured numbers.
tags: [map-generation, level-design, roguelike, loops, depth, exit-placement, traps]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: maps, resource: evolving-rpg/docs/design/MAPS.md }
  - { id: balance, resource: evolving-rpg/docs/design/BALANCE.md }
  - { id: living, resource: evolving-rpg/docs/superpowers/specs/2026-07-29-living-dungeon-design.md }
---

# Summary

One design note of evolving-rpg surveys how games in the roguelike family make floors.[^maps]
Other pages of this wiki cover single games of that family in depth. This page keeps only the survey and its numbers.

| Method | How | Example in the note | What evolving-rpg took |
|---|---|---|---|
| 3 by 3 room grid | 9 cells, one room at most in each, corridors with two bends | Rogue (1980) | L-shaped corridors, extra links |
| Rejection placement | Random rectangles, reject an overlap, limit the attempts | NetHack | The placement loop |
| Spanning tree plus loops | Join all rooms in a tree, then add about 15% more edges | TinyKeep | Join each room to the nearest connected room, then add 1 loop for each 4 rooms |
| Room accretion | Add rooms one at a time at a door. Add a loop where the walk around is more than 20 steps. | Brogue | The reason for loops |
| Cellular automata | Random fill of about 40%, a smoothing rule, then cleanup | Cave levels | Nothing yet |

The note gives the reason for loops: in a tree, each wrong turn is a walk back. Loops make flight and chase real.[^maps]

Depth changes the structure in the surveyed games. One game moves from 2% cave rooms to 48% and from 0% secret doors to 67% over 26 levels. Two older games make rooms dark with depth, up to 100%.[^maps]
evolving-rpg took bands: levels 1 and 2 keep the base shape, levels 3 and 4 are dense with loops, levels 5 and 6 have large sparse halls. Sight decreases from 9 to 7 with depth, and secret passages go from 25% to 50%.[^maps]

# Design lessons

- Make the map connected by construction, and prove it with a test. Before, a scatter map was only "60% reachable".[^maps]
- Record a story for each floor ("7 rooms, 2 loops, the way out is 41 steps"), so the player can read what the generator did.[^maps]
- "Farthest tile" is nearly the same as "corner". On the large board the exit was in a corner box in 69% of floors and never nearer than 78 steps. Three distance bands with weights 6, 3 and 1 fixed it.[^balance]
- State a rule of words in steps and not in fractions. "Close by" as a fraction of the reach was 67 steps on a large board. The fix was a ceiling of 25 steps.[^balance]
- When the board gets 4 times the area, the count of creatures must get 2 times, not 4 times. Meetings on a path depend on path length. A count in proportion to area makes "a blender".[^living]
- A larger board exists to hold rarity: a patrol in a far hall, one trap at the edge of sight, one false item.[^living]
- Rare things have stated rates: a mimic on 1 floor in 6, traps at about 1 for each 1000 tiles, secret passages on about 1 floor in 3.[^living][^maps]
- Corridors made each fight avoidable. A guard at the stairs made the fight count again.[^maps]
- Creature awareness uses walk distance (8 steps), not a straight line. A wall that blocks the walk also blocks the hunt, and the result needs no random roll.[^maps]
- The first floor is for teaching. It has no traps and no patrols, and the first prize is on the direct path.[^living][^balance]

# Where we used it

- [evolving-rpg](/experiments/evolving-rpg.md): the map generator, the three board sizes (48 by 32, 96 by 64, 128 by 96) and the depth bands.[^maps][^living]

# Ideas for Amendment 3D

Amendment 3D has a hand-made `MAP`, not a generator. These points still apply when a player asks for more rooms.

1. A player can propose a second way between two rooms. A loop gives a way to avoid or to escape a danger.
2. A player can propose a room whose door looks like a wall until the adventurer touches it. After that, the door must stay visible.
3. When a change adds a far room, state the walk in metres from the entrance in the notes. The entrance must stay reachable, and a player must not need a long walk back with nothing to see.
4. Put a new thing at different distances in different worlds: mostly far, sometimes in the middle, and now and then one room away.
5. A player can propose darker rooms deeper in the world, with a lantern as the tool. Depth can change light and sound and not only size.
6. Keep rare things rare. One false object in a world is a story. Five are a chore.

[^maps]: evolving-rpg/docs/design/MAPS.md
[^balance]: evolving-rpg/docs/design/BALANCE.md
[^living]: evolving-rpg/docs/superpowers/specs/2026-07-29-living-dungeon-design.md
