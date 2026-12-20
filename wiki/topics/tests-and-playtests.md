---
type: Topic
title: Tests, gates and playtests
description: What automatic checks proved in the earlier projects, and what only a person found.
tags: [topic, testing, playtest, gate]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T05:00:00Z }
---

# Summary

Amendment 3D has a gate with a path bot and 200 random walks. The earlier projects show the limits of such checks.

Each lesson comes from the pages that its line names. Those pages give the sources in the projects.

# Lessons

1. Passing tests do not show that the game works for a player. In The Living Delve, 146 passing tests missed seven defects in the first human session. Evidence: [ambition](/experiments/ambition.md), [hamlet](/experiments/hamlet.md).
2. A replay is a test when each outside act goes through one logged door and the simulation is deterministic. Evidence: [hamlet](/experiments/hamlet.md), [amendment](/experiments/amendment.md).
3. Scripts and model players "choose by pay and are never bored". They show nothing about fun. Evidence: [s1-battle](/experiments/s1-battle.md).
4. Model players still find exploits and dominant choices, and their written feedback found pacing faults in maze-solver. Evidence: [maze-solver](/experiments/maze-solver.md), [evolving-rpg](/experiments/evolving-rpg.md), [amendment](/experiments/amendment.md).
5. Measure before a fix. A player's report names the feel correctly and the cause often not. Evidence: [evolving-rpg](/experiments/evolving-rpg.md).
6. Scope grows with no limit when nothing can prove it wrong. Two projects then made a rule: play notes after each sprint, or no new feature while one is open. Evidence: [ambition](/experiments/ambition.md), [ultima-ratio-regum](/references/ultima-ratio-regum.md).
7. Model output that enters the state of a game needs a parse ladder, marks for stale proposals, and classes of failure. Evidence: [marinara-engine](/references/marinara-engine.md), [amendment](/experiments/amendment.md), [auto-battler](/experiments/auto-battler.md).
8. Use the lenses of a design book as experiments with a measure, not as opinions. Evidence: [art-of-game-design-lenses](/references/art-of-game-design-lenses.md), [the-art-of-game-design](/references/the-art-of-game-design.md).

# What this means for a change to Amendment 3D

- The implementor cannot see the view. A suggestion should name what the player must look at to confirm the change.
- A change that the random walks never trigger is not tested. Prefer a thing that a walk through the room meets.
- The owner's play of each new world is the only test of fun. Keep each change small enough to judge in one run.
