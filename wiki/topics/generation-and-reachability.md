---
type: Topic
title: Generated places and the way out
description: How the dungeon projects generate rooms and prove that the player can always get through.
tags: [topic, dungeon, generation, reachability]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T05:00:00Z }
---

# Summary

Amendment 3D has one hand-made room now. When changes add rooms, doors and locks, these lessons apply. The third fixed point (the adventurer can always get to the entrance) is a reachability rule.

Each lesson comes from the pages that its line names. Those pages give the sources in the projects.

# Lessons

1. Generate, then check, then reject or repair. Dwarf Fortress rejects whole worlds, Hearth discards up to eight valleys, and The Living Delve cuts a path. Evidence: [dwarf-fortress](/references/dwarf-fortress.md), [hamlet](/experiments/hamlet.md), [ambition](/experiments/ambition.md), [agent-adventures-2](/experiments/agent-adventures-2.md).
2. Prove reachability with a real path search on the real map. In Hearth, a rule on abstract marks was not enough: a sapling sealed a door weeks into a run. Evidence: [hamlet](/experiments/hamlet.md).
3. An audit that does not run in play protects nothing. In agent-adventures, the "open" floor type failed on 132 of 200 floors. Evidence: [agent-adventures](/experiments/agent-adventures.md).
4. Loops are cheap and valuable. ml-maze opens about 9% of the walls, and the Unreal port adds corridors until the room graph has no bridge. Evidence: [ml-maze](/experiments/ml-maze.md), [maze-solver](/experiments/maze-solver.md), [agent-adventures-2](/experiments/agent-adventures-2.md), [roguelike-map-generation-survey](/references/roguelike-map-generation-survey.md).
5. Fix the layout by the seed, and vary the events. Then a grave or a mark keeps its meaning from run to run. Evidence: [agent-adventures-2](/experiments/agent-adventures-2.md), [maze-solver](/experiments/maze-solver.md).
6. Use separate random streams for the land, the history and the names. Then a new feature does not move the old world. Evidence: [hamlet](/experiments/hamlet.md), [dwarf-fortress](/references/dwarf-fortress.md).
7. Keep content and text in data. A rule must never read a name or a text. Evidence: [dwarf-fortress](/references/dwarf-fortress.md), [hamlet](/experiments/hamlet.md), [urr-procedural-generation](/references/urr-procedural-generation.md).
8. A cost on the only route is a tax, not a choice. An audit of 1600 perfect runs found a forced toll on 38.8% of floors. Evidence: [maze-solver](/experiments/maze-solver.md).
9. Declare the paths that you promise, and let a checker walk them. Evidence: [other-finds](/experiments/other-finds.md), [amendment](/experiments/amendment.md).
10. Player reports are right about the feel and often wrong about the cause. "The stairs are always in the north-east" was a corner rule. Evidence: [evolving-rpg](/experiments/evolving-rpg.md), [roguelike-map-generation-survey](/references/roguelike-map-generation-survey.md).

# What this means for a change to Amendment 3D

- A new room needs a second way round where possible: a loop, not a dead end.
- A lock, a key or a moving wall needs a solver for the gate bot. Say in the suggestion how the player can always get back to the entrance.
- A thing that blocks the passage to the entrance is against a fixed point, also when it blocks only for a time with no way to end it.
- Random content must come from the seed of the run, so a suggestion can ask for "a different place each run" without a fault in the gate.
