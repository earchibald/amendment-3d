---
type: Reference
title: Idle and incremental design
description: Structures and formulas of idle games that the auto-battler research collected, with the "unfolding" structure as the part that fits a game that changes.
tags: [idle-game, incremental, offline-progress, unfolding, prestige, pacing]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: itch, resource: auto-battler/docs/research/itch-idle-and-llm-games.md }
  - { id: market, resource: auto-battler/docs/02-market-research.md }
  - { id: vision, resource: auto-battler/docs/01-vision-and-ideas.md }
  - { id: sim, resource: grimoire/Games/idle-rpg/src/sim.ts }
---

# Summary

The auto-battler research has a section on idle and incremental games.[^itch]
All statements here come from that report. The report says that some of its descriptions are from memory and need a check.

Structures that the report names.[^itch]

| Structure | Short description |
|---|---|
| Generators | The cost of the next unit grows by a factor (about 1.07 to 1.15) for each unit owned. Production grows in a line. |
| Milestones | A multiplier of 2 at 25, 50 and 100 units keeps cheap things in use. |
| Prestige | The player resets for a permanent bonus. Players reset when the gain is +50% to +200%. The next run must be visibly faster in its first 30 seconds. |
| Unfolding games | The interface shows itself step by step. "Paradigm shifts" replace the full ruleset. The report names A Dark Room, Candy Box, Universal Paperclips and Kittens Game. |
| Loop games | The player queues actions for a run, resets, and plans again. |

The report separates "numbers go up" from "systems unlock". In the second kind, the reward is a new rule.[^itch]

Offline progress in practice.[^itch]

- Gain is the income rate times the time away, frequently at half rate.
- A cap of 8 to 24 hours is usual. One game with a cap of 2 hours is cited as a cause of player loss.
- A minimum absence of about 3 minutes applies before a gain counts.
- The clock of the client can be changed by the player, so a safe time source is better.

# Design lessons

- The unfolding structure is the idle structure that fits generated rules best: the reward is a new rule and not a larger number.[^market]
- "The cap is not the point." Content is what makes a player come back, and waiting content costs nothing.[^vision]
- "Something happened while I was gone" is a target feeling: new things to react to, not only a larger number.[^vision]
- A reset must give a visible gain at the start of the next run.[^itch]
- The idle RPG in [grimoire](/experiments/grimoire.md) simulates time away at launch, with a cap of 3 days and one tick for each second.[^sim]

# Where we used it

- [auto-battler](/experiments/auto-battler.md): the plan for offline progress (full rate for about 2 hours, then a lower rate, a hard cap at about 24 hours) and the "epoch" layer that seals a set of rules.[^vision]
- [grimoire](/experiments/grimoire.md): the built idle RPG.[^sim]

# Ideas for Amendment 3D

1. Amendment 3D is an unfolding game by structure: each run can end with a new rule of the world. Advisors can name what a change "unlocks" for later changes.
2. The first 30 seconds of a new world must show the change. Put the new thing where the adventurer sees it soon after the start.
3. A player can propose that the world changes a little between runs with no player act: a candle burns lower, moss grows, a door is now open. Keep such drift small and readable.
4. A player can propose a "paradigm shift": one change that gives the old rooms a new use, for example water that fills the lower rooms.
5. Do not add an energy limit that stops play. The research lists energy systems among the main complaints of players.

[^itch]: auto-battler/docs/research/itch-idle-and-llm-games.md
[^market]: auto-battler/docs/02-market-research.md
[^vision]: auto-battler/docs/01-vision-and-ideas.md
[^sim]: grimoire/Games/idle-rpg/src/sim.ts
