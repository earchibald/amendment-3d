---
type: Experiment
title: Grimoire (Arcade idle RPG)
description: The idle RPG inside a personal notebook app, in which an on-device model writes new floors and a template and a puzzle solver check all generated content.
tags: [idle-game, generated-content, puzzle-generation, solver, content-packs, gatekeeper, on-device-llm]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: readme, resource: grimoire/README.md }
  - { id: model, resource: grimoire/Games/idle-rpg/src/model.ts }
  - { id: content, resource: grimoire/Games/idle-rpg/src/content.ts }
  - { id: sim, resource: grimoire/Games/idle-rpg/src/sim.ts }
  - { id: seal, resource: grimoire/Games/idle-rpg/src/seal/arrangement.ts }
  - { id: solver, resource: grimoire/Games/idle-rpg/src/seal/solver.ts }
  - { id: packs, resource: grimoire/Games/idle-rpg/src/packs.ts }
  - { id: designer, resource: grimoire/Packages/GrimoireCore/Sources/GrimoireCore/Designer.swift }
project: ~/Code/grimoire
relevance: medium
---

# Overview

Grimoire is a notebook app for one person. This page covers only its Arcade chapter.[^readme]
The Arcade holds an idle RPG in TypeScript, with no art. A party of four heroes clears floors with no input.[^readme]
Each floor ends at a "seal": a puzzle on a 3 by 3 grid that the player must solve.[^readme]
An on-device model, the "Designer", writes one new floor at a time from the game ideas that the owner captured in the notebook.[^readme]
The owner keeps, banishes or twists each new floor.[^readme]

# Design decisions

| Decision | Reason |
|---|---|
| The simulation is a pure function of the state, the content and a random generator that is in the state. One tick is one second. | The same save replays the same way in the app, in a browser and in a test.[^sim] |
| Time away is simulated at launch, 3 days at most. A defeated party rests 90 ticks and tries again. | Offline progress needs a limit.[^sim] |
| Content is a pack of plain data: a floor has a name, a count of encounters, enemies and loot. | The save file and the packs are JSON. The game merges packs and "never reads the book".[^model] |
| Four elements beat each other in a cycle: fire, earth, air, water. Four roles: tank, healer, striker, mage. | A small fixed frame gives the generated floors their meaning.[^model] |
| The Designer never touches the game. It writes a pack, a template checks the pack, the owner decides, and the game receives packs only. | One narrow path for model output.[^designer] |
| The template holds each stat of a new floor in a band. The bands continue the curve of the three shipped floors, with one third of slack. | The slack gives the model "room to be interesting". A number outside a band is clamped.[^designer][^readme] |
| The template refuses a floor with a bad element, an empty or repeated name, or wrong counts. The service asks the model two times, then reports. | A refusal is cheaper than a broken floor.[^readme] |
| Speed and drop chance have the same span on each floor. | Speed sets the turn order and not the difficulty. Drop chance is "a feel, not a difficulty curve".[^designer] |
| The game checks the shape of each pack again and drops a pack that it cannot read. It never throws. | "The game trusts nothing it did not build."[^packs] |
| Each new floor has three answers: Keep, Banish, Twist. Twist is one line, and the Designer rewrites the floor. | The owner is the last gate. A banished floor stays on record, so the model is not asked for it again.[^readme][^designer] |
| The model sees the names of the floors, the stat bands for the next floor and the newest twelve ideas of the owner. | The context is small and specific.[^readme] |
| A seal generator selects a secret answer, then adds true conditions until a solver finds exactly one answer. Then it removes each condition that the others imply. | Each puzzle is proved before a player sees it.[^seal] |
| The solver stops at two answers. The count of search nodes is the measure of difficulty. | To prove "exactly one answer" costs a search for two.[^solver] |
| Seal conditions come from nine types, for example adjacent, not adjacent, corner, centre, in row, and "touches all". The generator prefers conditions that read like a riddle. | A condition that only names a cell is not interesting.[^seal] |
| The fiction has one language: zones are pages, and monsters are ink, paper, binding and errata. | The model writes in the language of the book.[^readme] |
| A party that finished all floors continues when a new floor arrives. | New content must reach a player who is at the end.[^packs] |

# What worked and what did not

The files that the researcher read hold no playtest notes and no feedback on the game.
The README says that 22 headless tests run, with a smoke test of the built bundle.[^readme]
The README names this step "the game core with no art".[^readme]

# References that it uses

The files name no external game. The Keep, Banish and Twist answers and the names "Designer" and "Director" also occur in [auto-battler](/experiments/auto-battler.md), which has the research behind them.

# Ideas for Amendment 3D

1. A player can propose a puzzle lock in the world. The check must then prove with a solver that the puzzle has an answer, and `solve(S)` must give the bot that answer.
2. Generate a puzzle from its answer: select the answer first, then add true clues until only one answer stays.
3. Use the count of solver steps as a difficulty number in the notes of a world.
4. Hold each number of a new feature in a band that continues the earlier worlds, with some slack. Clamp a number outside the band.
5. Keep a record of banished ideas and give it to the advisors.
6. Give the advisors a small context: the names of the features, the limits for the next change and the newest notes of the player.
7. A puzzle at the end of an area gives a run with no fights a point of decision.

[^readme]: grimoire/README.md
[^model]: grimoire/Games/idle-rpg/src/model.ts
[^content]: grimoire/Games/idle-rpg/src/content.ts
[^sim]: grimoire/Games/idle-rpg/src/sim.ts
[^seal]: grimoire/Games/idle-rpg/src/seal/arrangement.ts
[^solver]: grimoire/Games/idle-rpg/src/seal/solver.ts
[^packs]: grimoire/Games/idle-rpg/src/packs.ts
[^designer]: grimoire/Packages/GrimoireCore/Sources/GrimoireCore/Designer.swift
