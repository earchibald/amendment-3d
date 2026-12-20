---
type: Reference
title: The Art of Game Design - A Book of Lenses
description: A game design book by Jesse Schell whose numbered "lenses" the owner used as a queue of design experiments.
tags: [game-design, book, lenses, schell, design-method]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: lens-log, resource: maze-solver/docs/SCHELL-LENS-LOG.md }
  - { id: briefing, resource: maze-solver/docs/SCHELL-PROJECT-BRIEFING.md }
  - { id: lenses, resource: agent-adventures/docs/research/02-schell-lenses.md }
  - { id: spec, resource: agent-adventures/docs/specs/2026-05-20-agent-adventures-design.md }
  - { id: disposition, resource: agent-adventures/docs/reviews/2026-05-20-v1-disposition.md }
---

# Summary

The book gives numbered "lenses"; the local files cite numbers up to #100. From general knowledge: each lens is a set of questions that a designer asks about a game.[^lenses]
A text copy of the book is in the maze-solver directory. This page does not quote it. It records how the owner used the lenses.
A second page, [The Art of Game Design lenses](/references/art-of-game-design-lenses.md), records how evolving-rpg and auto-battler use the lenses as measures.
In maze-solver, the owner wrote a briefing with the open design tensions and asked for the lenses that fit them. The loop then took one lens per small increment and shipped one change for it.[^briefing]
Each shipped lens was "an experiment, not a feature", with a hypothesis and a permanent test.[^lens-log]

# Design lessons

Lenses that the owner applied, with the local result:

| Lens | What the owner did with it |
|---|---|
| #5 Endogenous Value | Treasure must change what the player can do. In maze-solver it was not shipped: it needs balance work first.[^lens-log] |
| #25 Goals | Two goals in the rules: the ultimate goal (bank the hoard) and the operational goal (reach an exit).[^lens-log] |
| #28 Expected Value | The score formula is published as data, so a player can calculate if a detour pays.[^lens-log] |
| #33 Triangularity | Each monster can be skipped, fought or exploited, with different payoffs.[^lenses] |
| #40 Reward | One badge per run from several axes (Hoarder, Survivor, Delver, Pathfinder, and others).[^lens-log] |
| #41 Punishment | Death hurts, but it does not erase the character. It leaves a scar on the card.[^lenses] |
| #46 Economy | Two currencies that do not convert: gold for one run, reputation for all runs.[^lenses][^spec] |
| #50 Parallelism | Each floor has two or more ways to the next stair.[^lenses] |
| #61 Interest Curve | One guaranteed beat in the middle of each run, which does not depend on luck.[^lens-log] |
| #71 Freedom | At each choice point, two or more options that matter. For watchers: a Cheer button.[^lenses][^lens-log] |
| #76 and #77 Character | A flaw gets a repeated function in play, and each archetype gets one test moment.[^lens-log] |
| #87 Griefing | No fights between players, no theft, wide corridors.[^lenses] |
| #97 Transformation | The dungeon remembers earlier escapes of the same name and says so.[^lens-log] |
| #2 Surprise and #65 Story Machine | The game must make stories that a person wants to retell. Surprise needs designed events.[^lenses] |

Lessons about the method:

1. A lens works best against a named tension. The briefing listed seven, and "treasure is strategically pointless" was the largest.[^briefing]
2. The owner rejected each lens that needed a new sensed number per cell, because such a number is a compass.[^briefing]
3. Lens #68 Hero's Journey was out of scope: a fixed story structure "would fight the run's organic shape".[^lens-log]
4. A later review warned against ordering the roadmap by lens. The successor project builds the engine first and keeps the lenses as design rules.[^disposition]
5. The hypotheses stayed open. The log says that only real play cycles can answer them.[^lens-log]

# Where we used it

- [maze-solver](/experiments/maze-solver.md): 11 lenses shipped in 12 increments.
- [agent-adventures](/experiments/agent-adventures.md): 11 falsifiable "Schell commitments" in the design specification.

# Ideas for Amendment 3D

1. An advisor can name the tension first and then the change. Example: "nothing in the room is worth a detour", then a suggestion.
2. Propose a guaranteed beat in the middle of a run, for example a sound when the adventurer is far from the entrance for the first time.
3. Propose a result line that names the style of the run (explorer, collector, fast walker). The shell owns the result panel, so this is a change to the shell.
4. Propose that the world remembers the last run in a small visible way.
5. Check each new object against the Triangularity question: can the player ignore it, use it, or take a risk with it?

[^lens-log]: maze-solver/docs/SCHELL-LENS-LOG.md
[^briefing]: maze-solver/docs/SCHELL-PROJECT-BRIEFING.md
[^lenses]: agent-adventures/docs/research/02-schell-lenses.md
[^spec]: agent-adventures/docs/specs/2026-05-20-agent-adventures-design.md
[^disposition]: agent-adventures/docs/reviews/2026-05-20-v1-disposition.md
