---
type: Experiment
title: ml-maze (Maze Brains)
description: Two browser toys in which Q-learning critters learn a maze, one in 2D and one as a 3D swarm of three tribes that share one table of knowledge each.
tags: [q-learning, maze, threejs, swarm, traps, player-built-world, visualization]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: swarm-readme, resource: ml-maze/swarm3d/README.md }
  - { id: swarm, resource: ml-maze/swarm3d/index.html }
  - { id: brains, resource: ml-maze/maze-brains.html }
project: ~/Code/ml-maze
relevance: medium
---

# Overview

ml-maze holds two pages with no build step. It is not a git repository.
`maze-brains.html` is "Maze Brains!", a 2D page with three learners named Zippy, Sage and Doodle.[^brains]
`swarm3d/` is "Maze Brains 3D". About 200 critters in three tribes learn a maze by tabular Q-learning.[^swarm-readme]
The player does not walk in the maze. The player watches, builds walls and traps, and can ride along with one critter.[^swarm-readme]
The project uses three.js, as Amendment 3D does. Thus its patterns transfer directly.

# Design decisions

| Decision | Reason |
|---|---|
| Each tribe shares one Q-table. Each member updates it. | Knowledge spreads through the tribe, and the page can draw it as a glow on the floor. A common route ("ant highway") appears.[^swarm-readme] |
| Reward: goal +100, each step -1, wall bump -5, discount 0.95. | The step cost makes short routes win. The player can change each value with a slider.[^swarm-readme] |
| A tribe is a set of learning parameters plus one power. Zippies: learning rate 0.50, fast decay of exploration. Sages: 0.30, slow decay. Doodles: 0.40, exploration never below about 0.25. | "Hyperparameters as personality": the numbers give each tribe a visible character.[^swarm-readme] |
| Powers: Blink (a random dash of 2 to 5 cells), Whiff (absorb a part of the knowledge of rivals nearby), Ghost-hop (go over one wall about each 100 steps). | Each power breaks one rule of the maze in a different way.[^swarm-readme] |
| A blink gives no learning credit. A ghost-hop is a real learned move. | Thus one tribe learns routes through walls that no other tribe can use. Both tribes often beat the shortest normal path.[^swarm-readme] |
| The maze is 21 x 21. A recursive backtracker carves it. Then the page tries to open about 9% of the cells, where a wall has 2 or more open neighbours. | The extra holes make loops. The code comment says: "alternate routes (fun races, safe sabotage)".[^swarm] |
| Start is the cell (1,1). Goal is the opposite corner. A breadth-first search gives the optimal length. | The page can show each tribe against the optimal path.[^swarm] |
| The player builds: wall, mud (slow), trapdoor (random teleport), zapper (sent home), fan (push 2 cells; a tap rotates it), eraser. | The player changes the world while the learners are in it.[^swarm-readme] |
| Traps reach the learners only through reward. Defaults: mud cost 3, trapdoor penalty 20, zapper penalty 40, fan push 2. | The learner is never told about a trap. A trap on a learned route forces a visible reroute.[^swarm-readme][^swarm] |
| The page rejects only a wall that seals off the treasure. All other placements work, also on occupied cells. | The goal must stay reachable. A search checks this after each placement.[^swarm-readme][^swarm] |
| Tribe traits change traps: fans launch Zippies for free, mud barely slows Sages, trapdoors are "fun" for Doodles. | One trap has three different meanings, so no single placement stops all tribes.[^swarm-readme] |
| "Glow" paints the Q-values of one tribe on the floor. | The player sees what a tribe knows, not only where it is.[^swarm-readme] |
| "Brain boost" runs training steps offline (default 1200 per critter). | The player can skip the slow first phase of learning.[^swarm-readme][^swarm] |
| All settings are sliders, are saved in the browser, and have one reset. | The toy invites experiments with the rules.[^swarm-readme] |
| The simulation runs on the CPU in the render loop with a clamped time step. Rendering uses 5 instanced meshes. | A table lookup for 400 agents costs microseconds. On a slow machine the simulation slows; the animation does not tear.[^swarm-readme] |
| three.js r0.180 is pinned in `vendor/`. | Release r0.185 had a texture fault on some Chromium versions.[^swarm-readme] |
| Free terrain ids (9 and up) are kept for keys, doors, one-way gates and conveyor floors. | New terrain needs one id, one branch in the step function and one mesh.[^swarm-readme] |

# What worked and what did not

The files hold no playtest notes, no feedback and no history. The README lists ideas for later rounds (predators, more terrain, a GPU simulation). None of them is present.[^swarm-readme]

# Ideas for Amendment 3D

1. Add small creatures that learn the way to the entrance and wear a visible trail into the floor. The trail is a hint that the world makes itself.
2. Let the floor glow where the adventurer walked often. This is a map without a map screen, and it uses only the ground of the player.
3. Add terrain with a simple effect: mud that slows, a trapdoor that moves the adventurer to another place, a fan that pushes 2 cells.
4. If a trapdoor or a fan moves the adventurer, the new place must still connect to the entrance. Check this with a search, as this project does for walls.
5. When a change adds a wall, the gate must reject a wall that seals the entrance. This is fixed point 3 of Amendment 3D.
6. Open a small share of the walls of a maze (this project uses 9%) to make loops. Loops give the player a second way back.
7. Give two creature kinds the same rules but different numbers (speed, curiosity). The numbers give a character without new code.

[^swarm-readme]: ml-maze/swarm3d/README.md
[^swarm]: ml-maze/swarm3d/index.html
[^brains]: ml-maze/maze-brains.html
