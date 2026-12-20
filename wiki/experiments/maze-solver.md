---
type: Experiment
title: maze-solver (the Dungeon)
description: A dungeon-exploration game server that AI agents play in first person without coordinates, improved by an automatic loop of play, feedback and release.
tags: [maze, dungeon-generation, first-person-text, resource-pressure, loot-economy, llm-agents, playtest-loop, information-design]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: handoff, resource: maze-solver/HANDOFF.md }
  - { id: handoff-latest, resource: maze-solver/HANDOFF-b302415.md }
  - { id: ledger, resource: maze-solver/RELEASES/LEDGER.md }
  - { id: design-gen, resource: maze-solver/RELEASES/DESIGN-dungeon-generation.md }
  - { id: design-elements, resource: maze-solver/RELEASES/DESIGN-dungeon-elements.md }
  - { id: design-inspiration, resource: maze-solver/RELEASES/DESIGN-inspiration-labyrinth-moria.md }
  - { id: lore, resource: maze-solver/RELEASES/LORE.md }
  - { id: v1-11, resource: maze-solver/RELEASES/v1.11.0.md }
  - { id: v1-12, resource: maze-solver/RELEASES/v1.12.0.md }
  - { id: v1-13, resource: maze-solver/RELEASES/v1.13.0.md }
  - { id: lens-log, resource: maze-solver/docs/SCHELL-LENS-LOG.md }
  - { id: briefing, resource: maze-solver/docs/SCHELL-PROJECT-BRIEFING.md }
  - { id: guide, resource: maze-solver/docs/AGENT-DEVELOPER-GUIDE.md }
  - { id: harvest, resource: maze-solver/AGENT_RUNS/cycle-19/HARVEST.md }
  - { id: server, resource: maze-solver/maze_server.py }
  - { id: lessons, resource: agent-adventures/docs/research/01-maze-solver-lessons.md }
project: ~/Code/maze-solver
relevance: high
---

# Overview

maze-solver is one Python server file. It generates a dungeon and lets an AI agent walk through it in first person, without coordinates.[^server]
In the fiction, an Explorer with a failing lantern goes down through floors. Instruments grade the run of the Explorer, but they never point the way.[^handoff]
The product has two purposes: a test harness for agents, and entertainment for persons who watch. The owner told the loop to judge each change on fun, tension and watchability first.[^ledger]
An automatic loop built it. In each cycle, three agents play and file feedback. The loop grades each item, implements the accepted items with tests, gets a review, and releases.[^handoff]
The git log has 380 commits from 2026-05-17 to 2026-05-20. The releases go from version 1.0.0 to 1.14.0.[^ledger]

# Design decisions

| Decision | Reason |
|---|---|
| The server gives no direction to the exit and no number that changes per cell. Safe signals are monotonic, frozen, or about ground that the player walked. | An agent can sample a per-cell number in neighbour cells and get the gradient. Then the number is a compass. The loop rejected 10 such proposals.[^handoff][^guide] |
| `closest_approach_to_exit` only gets better and never gets worse. | It is the one honest progress signal. The guide says that "return to the best cell after a stall" is the difference between an escape at 1.2x optimal and one at 4x.[^guide] |
| Nearness is prose in 6 bands: very far, far, mid, near, very near, daylight ("faint draft" to "hard cold wind"). | A band gives the feeling of "you are close" without a number. An agent praised it.[^lessons][^server] |
| An instrument can be ambiguous, but it must never state something false. | Prose that said "likely a loop-back trap, NOT progress" was sometimes wrong. The loop changed it to a line that does not assert.[^handoff] |
| Lantern oil goes down with each step. At zero oil, sight collapses to one cell. The run does not end. | Oil gives time pressure without a hard fail.[^guide] |
| The oil budget is 1.8 x the optimal path length of all floors, with a minimum of 20. | A player who travels well must finish in lamplight.[^v1-12][^server] |
| Chalk: 10 marks. A mark records a decision at a fork, not a visit. | Scarce marks make the player think about where a wrong choice is expensive.[^lore] |
| The first generator is a recursive backtracker with a bias for each difficulty (simple, medium, complex, cruel: more turns and more winding). | One algorithm gives four difficulty levels.[^server] |
| The room generator places rooms that do not overlap, with 1 cell of padding. It joins them with a chain of L-shaped corridors, then adds loop tunnels by difficulty. | The chain guarantees that each room connects. The output is the same wall-mask grid, so the solver and the sight code need no change.[^v1-11] |
| A new generator ships behind a flag (`layout=maze` or `dungeon`). The old layout must stay byte-identical. | The loop can compare both layouts with real runs before it changes the default.[^design-gen] |
| One dungeon element per release, in a fixed order: chambers, stairs, treasure, loot economy, creatures, NPCs, more agents. Each starts as flavour, then a data field, then a mechanic. | Each later element needs "a place to exist". One element per release makes its effect measurable.[^design-elements] |
| About 1 room in 3 holds treasure, worth 3 to 10. The game reveals it only when the player stands in the room. | A find must be "a find, not a given". A per-room constant leaks no direction.[^v1-12] |
| Loot buys oil or chalk. After a balance audit: 3 oil per loot (6 at the shrine), and loot can buy a maximum of 50% of the oil budget per run. | At 6 oil per loot with no limit, "take everything" was always correct (+78 oil on average). There was no decision.[^v1-12] |
| Each floor has exactly one shrine room, where loot trades at about twice the rate. | A richer rate is a reason to route through one place.[^v1-12] |
| About half of the treasure rooms have a guardian. It takes an oil toll of 3 x the treasure value. Guardians never stand on the optimal path. | An audit of 1600 perfect runs showed forced tolls on 38.8% of floors. A toll must be an optional wager.[^v1-12] |
| 1 in 4 rooms without treasure holds a lost figure. It has lore only: no resource, no hint. | Atmosphere for the watcher, with no leak.[^v1-12] |
| The "acquisition arc": the exit banks the hoard, and a hidden stair goes one floor deeper. A death or a forfeit banks 0. Floors have no limit, and each deeper floor is longer. | Before this, a rational agent ran to the exit and banked nothing.[^briefing][^v1-13] |
| A hash that does not depend on the exit selects the hidden stair. It is never in the entrance room or the exit room. | The player cannot find the stair by elimination, and no exit signal can point to it.[^v1-13] |
| Each floor must "build, not grind". Floor pace rises with depth. | A reported "dead zone" on floor 2 was a pacing fault, not a mechanic fault.[^handoff][^design-gen] |
| Each run has a persona: name, archetype, voice, a flaw, a directive for the flaw, and one trait test at the first guardian. | The character made the chat fun, but it did not affect play. The trait test gives the archetype one moment that matters.[^lens-log][^briefing] |
| Fixed story beats: hoard milestones at 10, 25, 50, 100, 200; a "midpulse" beat at half lantern; a badge at the end (Hoarder, Survivor, Delver, and others). | Beats that depend on luck may never fire. A guaranteed beat lifts each run.[^lens-log] |
| The loop reproduces a reported bug before it fixes it. | Two confident "P0 bug" reports from agents were not bugs.[^handoff] |

# What worked and what did not

- Worked: agents independently praised the monotonic record, the draft bands, the chalk, the named chambers and the rule "chat after each move". The loop put these on a protect list.[^harvest]
- Worked: after the acquisition arc, an agent explored, took a hoard, used the shrine and banked 7. Before, agents escaped with 0.[^harvest]
- Worked: the independent review caught real faults that the author missed, for example a number leak and an off-by-one.[^handoff]
- Failed: agents read the per-step "trend" signal as a compass and walked past their best cell.[^lessons]
- Failed: treasure was inert at first. It cost steps and changed nothing that the player could do.[^briefing]
- Failed: a guardian text said "weigh the prize", but the game took the treasure on entry. The choice did not exist. The loop rewrote the text.[^v1-12]
- Failed: each increment passed its own review, but the whole arc had two faults that only a 1600-run audit found.[^v1-12]
- Failed: about 20 identical chamber texts in the middle of a run ("sensory monotony").[^harvest]
- Failed: the agent prompt grew to 28 KB of prose, and the server to one file of about 12,000 lines.[^lessons]
- Open: more than one agent in one dungeon reached only the first steps (a count of companions).[^handoff-latest]

# References that it uses

- [The Art of Game Design](/references/the-art-of-game-design.md): 11 lenses shipped as experiments.[^lens-log]
- [Moria](/references/moria.md): the town and shop became the shrine and the loot economy.[^design-inspiration]
- [Labyrinth (board game)](/references/labyrinth-board-game.md): shifting walls and goals in sequence, planned only.[^design-inspiration]
- [agent-adventures](/experiments/agent-adventures.md) is the successor project.[^lessons]

# Ideas for Amendment 3D

1. Add a light that runs low with time or steps. At zero, the view gets very short, but the run does not end. The entrance stays reachable.
2. Tell nearness to a goal with air, sound or light in a few steps, not with a number or an arrow.
3. Give the adventurer a small number of chalk marks to draw on walls.
4. Put a reward off the shortest way, with a visible cost. Never put a forced cost on the only way to the entrance.
5. Add one "shrine" room that makes found things worth more. It gives the player a reason to plan a route.
6. Make the entrance the place that banks what the adventurer carries. This fits the fixed ending `exit`: no winner, but a result to compare.
7. Designer rule: add one element per change, first as something to see, later as a mechanic.
8. Designer rule: after several changes, test the whole world with many automatic runs. Single checks miss faults that come from the combination.

[^handoff]: maze-solver/HANDOFF.md
[^handoff-latest]: maze-solver/HANDOFF-b302415.md
[^ledger]: maze-solver/RELEASES/LEDGER.md
[^design-gen]: maze-solver/RELEASES/DESIGN-dungeon-generation.md
[^design-elements]: maze-solver/RELEASES/DESIGN-dungeon-elements.md
[^design-inspiration]: maze-solver/RELEASES/DESIGN-inspiration-labyrinth-moria.md
[^lore]: maze-solver/RELEASES/LORE.md
[^v1-11]: maze-solver/RELEASES/v1.11.0.md
[^v1-12]: maze-solver/RELEASES/v1.12.0.md
[^v1-13]: maze-solver/RELEASES/v1.13.0.md
[^lens-log]: maze-solver/docs/SCHELL-LENS-LOG.md
[^briefing]: maze-solver/docs/SCHELL-PROJECT-BRIEFING.md
[^guide]: maze-solver/docs/AGENT-DEVELOPER-GUIDE.md
[^harvest]: maze-solver/AGENT_RUNS/cycle-19/HARVEST.md
[^server]: maze-solver/maze_server.py
[^lessons]: agent-adventures/docs/research/01-maze-solver-lessons.md
