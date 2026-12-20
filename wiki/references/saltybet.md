---
type: Reference
title: SaltyBet
description: A permanent stream of fights between computer-controlled characters on which viewers bet a play currency, used by the owner as evidence for return habits.
tags: [spectator-game, betting, engagement, ai-versus-ai, reference-game]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: fun, resource: agent-adventures/docs/research/06-fun-spectator-loop.md }
  - { id: review-gd, resource: agent-adventures/docs/reviews/2026-05-20-v1-adversarial-game-design.md }
  - { id: disposition, resource: agent-adventures/docs/reviews/2026-05-20-v1-disposition.md }
---

# Summary

SaltyBet shows fights between characters that a computer controls. Viewers bet a play currency called Salt on the result.[^fun]
A research brief of agent-adventures calls it "a decade of stickiness" and gives four reasons:[^fun]

1. A bet loop with a cheap currency. A prediction makes the result personal.
2. Roster mythology. The chat makes legends of some characters.
3. A loving parody of the rituals of fighting-game spectators.
4. It is always on, and a match takes 2 minutes or less.

# Design lessons

1. A prediction gives a watcher a goal. Without a goal for the watcher, there is no reason to stay.[^fun]
2. A short loop gives a return habit. The brief: story holds intensity, sport holds "return cadence".[^fun]
3. A 20-minute run is too long for one bet. The brief proposes small stakes in the run: "Does the character reach floor 3? Does it kill the named monster?"[^fun]
4. A public roster with a history (kills, scars) is what makes legends possible.[^fun]
5. A reviewer warned: SaltyBet works "because money is on the line and chat carries narrative". A watch product with neither loses the watcher in about 3 minutes.[^review-gd]
6. The owner accepted the warning. The design got predictions with points and no real money, a "follow this character" cookie, and one small interaction per minute.[^disposition]
7. The owner rejected sponsor buffs and item drops from watchers. They change the odds that the players calculate.[^fun]
8. A weekly dungeon with a fixed seed and a public leaderboard was planned as the reason "to come back Tuesday".[^fun]

No local file records a test of these ideas with real watchers.

# Where we used it

- [agent-adventures](/experiments/agent-adventures.md): spectator predictions and the planned season mode.
- [maze-solver](/experiments/maze-solver.md) had the first small form of watcher agency: a Cheer button. This is from the agent-adventures review, which says that the predecessor had it.[^review-gd]

# Ideas for Amendment 3D

1. Keep a run short. A short run with a clear result invites "one more".
2. Show a small comparison at the end of the run (time, metres, things found). The shell already reports seconds and metres.
3. Add a thing in the world that the player can predict before the run and check in the run, for example which of three doors is open today.
4. Use a seed of the day, so that all players of one day see the same world state and can compare.
5. Do not let a helper effect remove the risk that the world is built on.

[^fun]: agent-adventures/docs/research/06-fun-spectator-loop.md
[^review-gd]: agent-adventures/docs/reviews/2026-05-20-v1-adversarial-game-design.md
[^disposition]: agent-adventures/docs/reviews/2026-05-20-v1-disposition.md
