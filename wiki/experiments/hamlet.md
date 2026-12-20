---
type: Experiment
title: Hearth (hamlet)
description: A colony simulation in one HTML file where primal gods make the valley, people decide for themselves, and the player is a god who sets goals and gives fire.
tags: [colony-sim, creation-myth, world-generation, utility-ai, chronicle, naming, determinism, simulation]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: notes, resource: hamlet/design/notes.md }
  - { id: changelog, resource: hamlet/CHANGELOG.md }
  - { id: mythos, resource: hamlet/design/specs/2026-09-17-mythos-design.md }
  - { id: tiers, resource: hamlet/design/specs/2026-09-18-time-and-tiers-design.md }
  - { id: winter, resource: hamlet/design/reports/2026-09-20-g4-the-suite-never-reaches-winter.md }
  - { id: cairn, resource: hamlet/worlds/cairn/game-design-cairn-rpg.md }
  - { id: release, resource: hamlet-release/README.md }
project: ~/Code/hamlet
relevance: high
---

# Overview

Hearth is a small simulation of one valley in the style of Dwarf Fortress.[^notes]
Each world starts with its creation. Primal gods split the land into countries and put marks on them. The valley is painted from the marks.[^mythos]
Then people live there. Each person has needs, traits and skills, and selects a task by score.[^notes]
The player gives no orders. The player sets goals, gives fire with lightning, and pokes people.[^changelog]
A chronicle writes each event as a plain sentence. A Legends drawer keeps the creation.[^notes]
The directory `hamlet-release` only publishes the released page and holds no design.[^release]
The directory `hamlet/worlds/cairn` holds the design of a second game, CAIRN: 1934, a turn-based tactics game.[^cairn]

# Design decisions

| Decision | Reason |
|---|---|
| Simulate a few things in depth and let them share state. Ask "which rules read and change this data?" | Two systems that never read the same data never interact, and stories come from rules that collide.[^notes] |
| The world comes from acts of gods, not from noise. Noise only places trees and boulders in a country. | Each hill, cave and scar then has an author and a reason that the player can read on hover.[^mythos] |
| A god is a being with the same needs, traits and scored options as a person. There are five contrasts and ten poles, so ten gods at most. | One mind model serves gods, people and animals.[^mythos] |
| A new god appears to fill a lack. A split leaves a far side with no holder, or the world has no water, hill or people. | The cast grows from what the world does not have, so each creation converges.[^mythos] |
| A god can sleep only when a "rest gate" passes: a dry level start, water near it, forest within two countries, a hill, a cave, the people, and prey, hunter, fae and a second people. | The creation cannot end with a world that cannot hold a life.[^mythos] |
| After the gate, a real path search from the first person checks water, fuel, food and room. A failed valley is discarded, up to eight times. | The gate reads marks, and only a path search can prove that a person can reach each thing.[^notes] |
| Each cave exit opens onto ground that the first person can walk to. One passage in four is blocked by rock until the camp has an axe. | A place can be hard to reach but not impossible.[^notes] |
| Hunters have a cap at placement: two wolves and three foxes. The legends still tell of each making. | One seed started with 52 wolves, and four of them killed a person in three ticks.[^notes] |
| Decisions use utility scores. The game saves the scored list and shows it to the player. | The notes call this the most useful debug tool in the project.[^notes] |
| Fire is the first loop. The player lights the first fire. Later sources are lightning embers, sprite moss and firestones. | The early dependence is the reason that the player pays attention.[^notes] |
| A wolf attacks a person only when four conditions hold: alone, at night, away from a lit fire, no brand in the hand. | Danger must have a rule that the player can learn and prevent.[^notes] |
| Below ground it is dark. A person with no ember cannot work and feels the way out at half speed. | The dark is the danger of a cave, not death.[^notes] |
| Hidden neighbours have rules of give and take. Sprites give moss for berries and steal when favour is below -20. Gnomes borrow a tool and return it with a gift after two days. | A second people adds mystery with no combat.[^notes] |
| The land has old names in a lost tongue. A name stays unknown until a person stands on the place. People name camps and events at the fire at night. | Names become a record of who went where and what happened.[^notes] |
| A name is a record with text, tongue, meaning, time, reason, giver and the scores that it beat. Names use a second random stream. | Old chronicle lines stay readable, and the same seed gives the same land with or without names.[^notes] |
| The engine step is pure. Each act from outside enters by one door, `inject()`, and goes into a log. Seed plus log replays the run. | A replay is the test, and a player, a script or a language model use the same door.[^mythos] |
| Rules read marks and never read a name or a text. All creation text comes from one table. | A change of words cannot change the world.[^notes] |
| When the last person dies, the run does not end. A wanderer arrives ten days later and finds the cold hearth and the bones. | The valley, its animals and its buildings go on, so the story continues.[^notes] |
| The creation plays one act of one god in each beat of 1000 ms. The pace ladder is 0.25, 0.5, 1 and 2. A timeline holds each decision. | At 2 seconds for each age, about 80 decisions passed in 40 seconds and nobody could read them.[^notes] |
| Coarse time tiers can summarise how a thing happens, but never what was decided. | A deed of a played character must not vanish when time runs faster.[^tiers] |
| In CAIRN, each enemy group has an objective, a red line and a morale rule. A group stops or talks when its objective changes. | An enemy with a reason gives the player ways to end a fight without a kill.[^cairn] |
| In CAIRN, each tile keeps a memory of what happened on it from turn to turn, and sound tells the state of the board. | Magic becomes a property of the place, not a bar of mana.[^cairn] |

# What worked and what did not

- A playtest on 2026-09-20 found that the player could not follow the creation text, and that each line came back word for word. The owner rewrote the text and added a rotation of wordings.[^notes]
- Watching the creation did not work at first. The cause was that nothing held a decision still. One third of all acts was "split", and each split looked the same.[^notes]
- Step-by-step pathfinding walked into dead ends around lakes for weeks. A full-map search every 48 steps replaced it.[^notes]
- A person with two urgent needs changed task each tick and died next to water. A need task in progress is now never interrupted by another need.[^notes]
- All bushes got a similar age at generation and died in the same week. Four camps starved.[^notes]
- A sapling grew into a tree in a one-tile gap and shut two woodcutters in. A later sapling sealed the only door of a burrow. A daily reach test from each camp found this.[^notes]
- Fishing halved each camp because raw fish did not count as food. The long test now asserts that camps grow.[^notes]
- The year grew from 32 days to 365 days. The 70-day test then never reached winter, and 15 winter rules ran in no test while all tests passed.[^winter]
- The players asked for creatures that slide between squares. At 60 ticks a second there was no frame for it, so the owner selected a fading trail.[^notes]
- The days opened too slowly: at speed 1 the first fire pit took about 4 real minutes. The days now open at speed 8.[^notes]
- After the move to real time units, long runs became slow, and six long test files are off in release v0.1.0.[^changelog]

# References that it uses

- [Dwarf Fortress](/references/dwarf-fortress.md): the model for depth in few systems, the chronicle and the Legends view.[^notes]
- CAIRN names Shadowrun: Dragonfall, Disco Elysium, Jagged Alliance 2 and Tactics Ogre as its structural line.[^cairn]

# Ideas for Amendment 3D

- Add a check like the rest gate to each new world: light, a way to the entrance, and one thing to find must exist, or the builder repairs the world.
- Give places old names that stay unknown until the adventurer stands there. Show the name on the HUD at the first visit.
- Write a chronicle of each run in plain sentences, and keep a Legends list of the changes that made the world.
- Make darkness a rule: without a light the adventurer moves at half speed and cannot use objects. The entrance stays reachable.
- Add a hidden neighbour that never attacks. It takes an object from the room and returns it in a later run with a gift.
- Attach a reason to each made thing ("who made this and why") and show it when the adventurer looks at it.
- Give a danger a rule with conditions that the player can learn, for example "it comes only when the torch is out".
- When a change adds text, keep the text in data and give each repeated line three wordings.

[^notes]: `notes`
[^changelog]: `changelog`
[^mythos]: `mythos`
[^tiers]: `tiers`
[^winter]: `winter`
[^cairn]: `cairn`
[^release]: `release`
