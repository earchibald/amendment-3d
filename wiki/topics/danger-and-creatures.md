---
type: Topic
title: Danger and creatures
description: How to add danger that a player can read and learn, in a game whose ending has no loser.
tags: [topic, danger, creatures, traps]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T05:00:00Z }
---

# Summary

World 3 has no creature and no danger (default D8). A new ending, for example a death, is permitted, and the ending `exit` stays. These are the rules that the dungeon projects found for readable danger.

Each lesson comes from the pages that its line names. Those pages give the sources in the projects.

# Lessons

1. Danger must follow a rule that the player can learn. Hearth has four conditions for wolves and one rule for the dark. Evidence: [hamlet](/experiments/hamlet.md), [ultima-ratio-regum](/references/ultima-ratio-regum.md), [urr-design-essays](/references/urr-design-essays.md).
2. Show danger before it hits. A wind-up is exactly 1 tick, each trap is visible with its state, and a hazard gives a sign 1 to 2 seconds before. Evidence: [agent-adventures](/experiments/agent-adventures.md), [agent-adventures-2](/experiments/agent-adventures-2.md), [s1-battle](/experiments/s1-battle.md).
3. Make the timing of a hazard a pure function of time. Then the headless simulation stays deterministic. Evidence: [s1-battle](/experiments/s1-battle.md).
4. Give each creature one clear behaviour. Nine tags, at most two for each species. Swarms and shape-changers were rejected as not readable. Evidence: [agent-adventures](/experiments/agent-adventures.md).
5. A guardian stays near its place, for example within a radius of 3 cells. Evidence: [agent-adventures](/experiments/agent-adventures.md), [maze-solver](/experiments/maze-solver.md).
6. No single hit moves the health by more than one band. Tell health and posture in bands, not numbers. Evidence: [agent-adventures](/experiments/agent-adventures.md).
7. Add danger only after there is something worth a risk. In maze-solver, loot came first. Evidence: [maze-solver](/experiments/maze-solver.md), [moria](/references/moria.md).
8. A failure: six versions and twelve blind playtests did not make a watchman feared without unfair losses. Evidence: [s1-battle](/experiments/s1-battle.md).
9. Death must come from an error, not from ignorance. Evidence: [urr-design-essays](/references/urr-design-essays.md).

# What this means for a change to Amendment 3D

- A first danger should be a hazard with a visible state and a sign before it acts, not a creature that hunts.
- A creature is a costly change (it moves by itself). Suggest it only with one behaviour and a place that it stays near.
- A danger must not make the entrance impossible to reach.
- A new ending needs its own text. Say in the suggestion what the ending is and what the result panel says.
