---
type: Reference
title: Auto-battler market
description: The auto-battler and idle hybrid games that the auto-battler project studied in November 2026, and the design rules that separate the games that lasted from the games that died.
tags: [market-research, auto-battler, async-play, ghost-opponents, readable-combat, monetization]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: market, resource: auto-battler/docs/02-market-research.md }
  - { id: steam, resource: auto-battler/docs/research/steam-pc.md }
  - { id: ios, resource: auto-battler/docs/research/ios-app-store.md }
  - { id: vision, resource: auto-battler/docs/01-vision-and-ideas.md }
---

# Summary

The auto-battler project made three research reports (phone store, PC store, small web games) and one synthesis.[^market]
All statements here come from those reports. The reports give their own citations. This wiki did not check them again.

The reports say that the genre divided into two parts.[^market]

- **Lobby games** with 8 players at the same time and sessions of 20 to 40 minutes. Only two games from very large companies survived. Each clone died. One clone lost more than 90% of its players in six months.[^steam]
- **Small games** that are asynchronous, can pause, and have one clever rule. These lasted: Super Auto Pets, Backpack Battles, The Bazaar, and a wave of 2026 (Oaken Tower, Batomon Showdown).[^market]

| Game in the reports | Its one clever rule |
|---|---|
| Super Auto Pets | The order of the pets |
| Backpack Battles | Which items touch in a grid |
| Oaken Tower | Tower slots |
| The Bazaar | A timeline of cooldowns |
| Shogun Showdown | A stack of queued attacks |
| Autoroborous (a jam game) | The enemy of each round is the own team of the player from the round before |

Games with a single-player structure and automatic combat also sell: the reports name Loop Hero, He is Coming and others.[^steam]

# Design lessons

1. **One readable rule of space or order is better than many trait synergies.** One game reached 14,000 players at the same time after it removed synergy traits.[^market]
2. **Combat must be deterministic and fully readable.** Players praise a game in which they can read the fight before they commit. This property also makes headless simulation and puzzles possible.[^market]
3. **The fun is in configuration, not in execution.** The decision is at build time, and the show is at fight time.[^market]
4. **Ghost opponents replace live lobbies.** A ghost is a stored build of another player. It needs no queue, no timer and no minimum count of players. A broken build becomes "the next player's puzzle".[^steam]
5. **Ghosts have a cost.** A ghost does not adapt, so a solved line of play stays until the pool changes.[^steam]
6. **Content goes stale.** Players of one game complain after some hours. Weekly random packs are the one cheap freshness mechanism that players praise.[^market]
7. **Players complain most about money mechanics**: pay-to-win, energy systems and advertisements lead the negative reviews of the top phone games.[^market]
8. **Trust is fragile.** One well-made game has 66% positive reviews because its prices broke a promise.[^market]
9. **Long demos and restraint.** One game shipped 38 demo patches before release. One postmortem blames mechanics that were added in the last week with no test.[^market]
10. **Short sessions.** The project plans sessions of 3 to 12 minutes with a real decision each 20 to 40 seconds.[^vision]

# Where we used it

- [auto-battler](/experiments/auto-battler.md): the research selected the target (single player, asynchronous, no advertisements) and the requirement "one clever rule before all other work".[^vision]

# Ideas for Amendment 3D

1. Ask of each world: what is its one readable rule of space? A change that makes that rule clearer is better than a change that adds a fifth system.
2. A player can propose a ghost: the path of an earlier run shows as a figure or as footprints. No server is necessary, because runs are local.
3. A player can propose a puzzle room that an earlier run left in a "broken" state, so the next run must repair it.
4. Keep each new mechanic readable before the adventurer commits: show what a lever or a door will do, or let the player see the result from a safe place.
5. A change in the last minutes before the check, with no test, is a risk. The gate of Amendment 3D exists for the same reason as the long demos.
6. Freshness is the strength of a game that changes after each run. Advisors can use it: prefer a suggestion that makes the next run feel different in its first minute.

[^market]: auto-battler/docs/02-market-research.md
[^steam]: auto-battler/docs/research/steam-pc.md
[^ios]: auto-battler/docs/research/ios-app-store.md
[^vision]: auto-battler/docs/01-vision-and-ideas.md
