---
type: Experiment
title: agent-adventures (Unreal port)
description: The Unreal Engine 5.8 version of agent-adventures, in which AI characters explore a generated crypt in 3D while the player watches.
tags: [unreal-engine, 3d-rendering, spectator-game, dungeon-generation, llm-agents, lighting, telegraph]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: readme, resource: agent-adventures-2/README.md }
  - { id: lab-plan, resource: agent-adventures-2/docs/unreal/00-lab-plan.md }
  - { id: arch, resource: agent-adventures-2/docs/port/00-architecture.md }
  - { id: world, resource: agent-adventures-2/docs/port/01-world-and-generation.md }
  - { id: minds, resource: agent-adventures-2/docs/port/08-agent-minds.md }
  - { id: gaps, resource: agent-adventures-2/docs/port/09-gaps-and-contracts.md }
  - { id: five-min, resource: agent-adventures/docs/playtests/5min-experience.md }
  - { id: gitlog, resource: agent-adventures-2/.git }
project: ~/Code/agent-adventures-2
relevance: high
---

# Overview

This project is the 3D version of [agent-adventures](/experiments/agent-adventures.md). AI characters explore a crypt, fight and speak. The player watches.[^readme]
It started on 2026-10-22 as a second renderer for the Python engine. On 2026-10-24 the owner abandoned the Python engine and ported the rules, the generator, the monsters and the agent minds to Unreal C++.[^lab-plan]
The port has 11 specification files. They are the most exact record of the rules of agent-adventures.[^gaps]
The repository has one commit. Most of the work is not committed.[^gitlog]

# Design decisions

| Decision | Reason |
|---|---|
| Move the show from a browser grid to a real-time 3D renderer. | The five aims (watchable, thinking that you can feel, one coherent world, no slop, human hands) depend on light, pacing and camera. A CSS grid cannot do these. The plan says: "the show follows the light".[^lab-plan] |
| The simulation builds the same JSON frames as the old server stream. The renderer reads no simulation type. | Recorded runs still replay. One parser is the only place that knows the wire format.[^lab-plan][^arch] |
| A recorded run or an offline mind can drive the show. No server and no API key is necessary. | The lab can always show a run.[^lab-plan] |
| Five lab demos, one idea each: room reveal, thinking pause, wind-up telegraph, death and tombstone, voice on screen. Each demo is judged alone, then kept or cut. | One idea per demo makes the judgement clear.[^lab-plan] |
| Room reveal: the torch of the character finds the room before the map does. Rock without light is black, not grey. | Light is the reveal. It makes exploration visible.[^lab-plan] |
| Thinking pause: the body dims, the torch keeps its motion, the room holds still. | "The pause is the drama." A watcher must tell "thinking" from "waiting".[^lab-plan] |
| Wind-up: the monster glow pulses, the monster turns to its target and holds the strike, and a label says "WINDING UP". | One tick of dread must be readable from across the room, before the hit.[^lab-plan] |
| A dead character topples, its torch dies, and the body stays as the mark. A death banner is never replaced by another line. | Deaths must stick.[^lab-plan] |
| Three light channels: moon and sky for all; torches and monster glow for floor and walls only; a key light for figures only. | A torch above the head of a hero would wash the hero out. Figures must read in each place while the floor keeps its pools of light.[^lab-plan] |
| Each figure is a low-poly puppet made by code. A missing model falls back to a cylinder or a cone. | A new species on the wire never breaks the show.[^lab-plan] |
| Engine `(x, y)` maps to Unreal `(x * TileSize, -y * TileSize, 0)`. | The 3D floor reads the same way up as the 2D map.[^lab-plan] |
| The grid is 60 x 30. The outer ring is always wall. One rectangular room per BSP leaf. Corridors are L-shaped and 1 cell wide, between room centres. | These are the constants of the Python generator, kept exactly.[^world] |
| The generator adds corridors until the room graph has no bridge. Then an audit asks for 2 edge-disjoint paths from entrance to stair. A failed floor is generated again. | The Python engine never ran the audit during play. The port runs it.[^world] |
| The entrance is the centre of room `R0`, the north-west leaf. The stair is the centre of the room that is farthest from `R0` in corridor hops. | The far stair gives each floor a full crossing.[^world] |
| Each depth uses the same generator and the same size. There is no last floor. | Only the random stream changes. The dungeon is endless.[^world] |
| Line of sight: square radius 6, Bresenham line, each non-wall tile is transparent. | One simple rule for characters and monsters.[^world] |
| Two classes of random stream. Layout and spawn use `(seed, depth)`. Combat, loot and initiative use one stream per run, seeded from the clock. | "One seed stays one dungeon", so grudges and tombstones keep their meaning. Play stays different each time.[^gaps] |
| A guardian without `aggro-on-sight` stays within radius 3 of its spawn cell. | The tests of the Python engine used both 3 and 4. The port selected 3.[^gaps] |
| Item bonuses stay data only. A character keeps attack 5, defence 3, sight 6. | With attack bands, +1 attack changes no number. Only the lantern would change play.[^gaps] |
| The party descends when one character is on the stair and the others are within 1 step. | A party of two could never descend with the older rule.[^lab-plan][^gaps] |
| New events `run.escaped` and `run.ended`. | The run had no end except the death of all characters.[^gaps] |
| A tiered mind: a fast model answers each tick; code decides if a larger model must think; a deadline race makes the fast answer the safety net. | A slow or failed model never costs a character its turn.[^minds] |
| The party card shows which tier decided: reflex, thinking, deep thought, rote or autopilot. | The watcher can see how hard a choice was.[^lab-plan] |

# What worked and what did not

- The first milestone was judged by the four questions of the "5-minute experience" test: did you keep watching, did the note land, did it read as a character, is there one moment to retell.[^lab-plan][^five-min] I found no written answer to these questions.
- Monsters were not in the stream at first, so the wind-up demo had no body. The owner added them on 2026-10-22.[^lab-plan]
- Characters stood on one tile and blocked each other. The log filled with "X was blocked by Y". Now each character starts on its own tile, and characters that meet head-on trade places.[^lab-plan]
- A risk in the plan: basic engine shapes "read as a tech demo". Figures got real models on 2026-10-24. Floor, walls and doors are still basic shapes.[^lab-plan]
- The port review counted 23 contradictions between specifications and 54 gaps. The real gaps were about a complete version 1, not about missing rules.[^gaps]
- Floor types `open` and `gated_boss`, other biomes, doors and up-stairs exist as names only. Nothing generates them.[^world]

# References that it uses

- [agent-adventures](/experiments/agent-adventures.md): the Python engine that this project ports.[^readme]
- [maze-solver](/experiments/maze-solver.md): the first project of this line. The port keeps the tagged-number rule against leaks as a debug check.[^gaps]

# Ideas for Amendment 3D

1. Let the light of the adventurer reveal a room. Make stone without light fully black. This is possible with three.js lights and needs no new asset.
2. Give each new creature a visible wind-up pose and a sound before it hits. The player must read it from across the room.
3. Leave a mark that stays where something important happened in the run (a body, a dead torch).
4. Use a separate light for creatures, so that a creature is readable in a dark room.
5. Draw a missing or unknown object as a simple shape, not as an error. A change to the world then never breaks the view.
6. For a larger map, add corridors until no single corridor is the only way to a room. Then the way back to the entrance has an alternative.
7. Keep the layout fixed by the seed, but let events in a run differ. The player learns the place, and each run still surprises.
8. Implementor note: keep the rule of this port that the view reads only plain state. Amendment 3D has the same contract between `core.js` and `view.js`.

[^readme]: agent-adventures-2/README.md
[^lab-plan]: agent-adventures-2/docs/unreal/00-lab-plan.md
[^arch]: agent-adventures-2/docs/port/00-architecture.md
[^world]: agent-adventures-2/docs/port/01-world-and-generation.md
[^minds]: agent-adventures-2/docs/port/08-agent-minds.md
[^gaps]: agent-adventures-2/docs/port/09-gaps-and-contracts.md
[^five-min]: agent-adventures/docs/playtests/5min-experience.md
[^gitlog]: `git log` and `git status` of agent-adventures-2
