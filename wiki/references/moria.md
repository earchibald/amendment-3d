---
type: Reference
title: Moria (1983)
description: An early roguelike with a town, shops and a descent by stairs, which the owner used as the model for a loot economy.
tags: [roguelike, reference-game, town-hub, loot-economy, depth-descent]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: design-inspiration, resource: maze-solver/RELEASES/DESIGN-inspiration-labyrinth-moria.md }
  - { id: v1-12, resource: maze-solver/RELEASES/v1.12.0.md }
  - { id: v1-13, resource: maze-solver/RELEASES/v1.13.0.md }
---

# Summary

Moria is a roguelike from 1983 in the line of Rogue. The owner named it as inspiration for maze-solver on 2026-05-18.[^design-inspiration]
The local design note lists these features of Moria: a level is generated again when the player enters it; stairs go down and difficulty rises with depth; a town hub has shops and currency; loot becomes gems and money; creatures scale with depth; death is permanent; the dungeon is dark and the town is safe and light; characters have experience, levels, races and classes.[^design-inspiration]
The note is the only local source. This page adds no other facts about the game.

# Design lessons

| Moria idea | What the owner did | Result |
|---|---|---|
| Town hub with shops | A "shrine" room where loot buys oil and chalk at a better rate. One per floor. | Shipped. An agent later used the shrine in a run that banked its hoard.[^v1-12] |
| Loot becomes currency | Treasure got a value of 3 to 10, and the value buys lantern oil. | Shipped, then retuned: the first rate made "take everything" always correct.[^v1-12] |
| Stairs down, harder with depth | Floors without limit. Each deeper floor has a longer pace. | Shipped as the "unbounded descent".[^v1-13] |
| Level regenerated on entry | Each floor comes from the seed, deterministically. | Already the design. The note says that Moria "validates the approach".[^design-inspiration] |
| Creatures that scale with depth | Planned as "resource pressure, not twitch". Guardians take an oil toll. | Shipped as tolls only. There is no combat.[^design-inspiration][^v1-12] |
| Dark dungeon, safe town | The lantern oil already gives this tension. The hub is the contrast. | Kept.[^design-inspiration] |
| Permanent death, save on exit | An "Ironman" scored mode. | Planned only.[^design-inspiration] |
| Experience, levels, classes | Agent "builds", for example lantern range against chalk capacity. | Lowest priority: "someday-maybe".[^design-inspiration] |

Rules that the owner set for each borrowed idea:[^design-inspiration]

1. One idea per release, compared with the version before it.
2. A purchase must never give a direction. A "hint token" can buy more chalk, not a bearing.
3. Each idea must be deterministic from the seed.
4. Creatures come after the economy, because loot must first be worth a risk.

# Where we used it

- [maze-solver](/experiments/maze-solver.md): the shrine, the loot economy and the descent.

# Ideas for Amendment 3D

1. Make the stone room at the entrance the safe, bright place. Make the rooms beyond it darker with distance.
2. Add one place where the adventurer trades found things for light or for marks.
3. Give found things a value first. Add the place that uses the value in a later change.
4. Add depth in steps: one new level per change, each a little longer than the last. The way up to the entrance must stay open.
5. Add danger only after there is something worth a risk.

[^design-inspiration]: maze-solver/RELEASES/DESIGN-inspiration-labyrinth-moria.md
[^v1-12]: maze-solver/RELEASES/v1.12.0.md
[^v1-13]: maze-solver/RELEASES/v1.13.0.md
