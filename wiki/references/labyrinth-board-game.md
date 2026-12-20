---
type: Reference
title: Labyrinth (board game)
description: A board game with a maze of shifting tiles and hidden goals in sequence, which the owner studied for a dungeon that changes during play.
tags: [board-game, shifting-maze, reference-game, objectives, dynamic-world]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: design-inspiration, resource: maze-solver/RELEASES/DESIGN-inspiration-labyrinth-moria.md }
  - { id: handoff, resource: maze-solver/HANDOFF.md }
---

# Summary

Labyrinth is a board game in which the maze is made of tiles that shift. The owner named it as inspiration for maze-solver on 2026-05-18.[^design-inspiration]
The local design note lists these mechanics: a player shifts a row of tiles before each move, so the board changes each turn; a shift can move the pawn of a player; goal cards are hidden and come one at a time; two pawns can share a square.[^design-inspiration]
The note is the only local source. This page adds no other facts about the game.

# Design lessons

The owner mapped each mechanic to the dungeon and gave each a check against the rules of the project.[^design-inspiration]

| Labyrinth mechanic | Proposal in maze-solver | Check and status |
|---|---|---|
| Shifting tiles | A "mutating dungeon" mode: a wall or a corridor segment shifts after N steps or on a trigger. Shift a corridor, not the inside of a room. | Each mutation must keep a valid path. The game must not announce the new path. "High design risk": its own release, after the room generator. Planned only. |
| Hidden goals in sequence | "Objective chaining": collect treasure A, then B, then reach the exit. The game shows one goal at a time. | A clean fit. It turns treasure "from flavour into structure". Planned only. |
| A shift moves the pawn | A trapdoor or a collapse that moves the player, with narration and a cost. | It must be deterministic from the seed. After the event the player senses the new place normally. Planned only. |
| Shared square | Two agents on one cell can block, hand over a resource or leave a message. | Only "another explorer is here" is visible. Planned for play with more agents. |
| Forced board change before each move | None. | Not a fit: the game is driven by moves. Skipped. |

Lessons:

1. A world that changes during the run is the highest risk of all the borrowed ideas. The owner put it last.[^design-inspiration]
2. The hard rule for a shifting wall is the same as fixed point 3 of Amendment 3D: after each shift, a way must exist.[^design-inspiration]
3. A sequence of goals gives structure without a map marker. The player knows what is active, not where it is.[^design-inspiration]
4. None of these ideas shipped. The loop worked on rooms, treasure and the loot economy first.[^handoff]

# Where we used it

- [maze-solver](/experiments/maze-solver.md): design note only.

# Ideas for Amendment 3D

1. Add one wall that moves on a trigger, for example when the adventurer takes an object. The implementor must export `solve(S)` so that the gate still finds the way out.
2. Move a corridor wall, not a wall inside a room. The player understands the change more easily.
3. Add two or three goals that the world reveals one after the other. The entrance stays the end of the run.
4. Add a floor plate that moves the adventurer to another room. Check that the new room connects to the entrance.
5. Keep each movement of the world deterministic for the seed. The contract of `core.js` requires this.

[^design-inspiration]: maze-solver/RELEASES/DESIGN-inspiration-labyrinth-moria.md
[^handoff]: maze-solver/HANDOFF.md
