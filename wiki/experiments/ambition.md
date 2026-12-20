---
type: Experiment
title: The Living Delve (ambition)
description: A systemic dungeon crawler in Godot 4 where a generated history decides the content of each dungeon floor and a pure-data simulation runs the world.
tags: [dungeon-crawler, history-generation, simulation, ecs, death-loop, lore, llm, godot]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: readme, resource: ambition/README.md }
  - { id: vision, resource: ambition/docs/game_vision_and_architecture_the_living_delve.md }
  - { id: dag, resource: ambition/docs/dag_history_generation_architecture.md }
  - { id: floorgen, resource: ambition/docs/world_and_floor_generation_architecture.md }
  - { id: deathloop, resource: ambition/docs/meta_progression_and_death_loop_architecture.md }
  - { id: firsthour, resource: ambition/docs/the_first_hour_day_0_gameplay_and_transition.md }
  - { id: scope, resource: ambition/docs/scope_and_milestones.md }
  - { id: adr, resource: ambition/docs/architecture_decisions.md }
  - { id: state, resource: ambition/STATE.md }
  - { id: gestalt, resource: ambition/docs/ADVERSARIAL_REVIEW_GESTALT_2026-07-31.md }
  - { id: llm, resource: ambition/docs/llm_reasoner_and_planning_architecture.md }
  - { id: magic, resource: ambition/docs/magic_and_skill_progression_architecture.md }
  - { id: catalog, resource: ambition/docs/archetypal_content_catalog.md }
  - { id: hud, resource: ambition/docs/ui_information_architecture_and_hud_plan.md }
project: ~/Code/ambition
relevance: high
---

# Overview

The Living Delve is a dungeon crawler. The dungeon is an ecosystem with a generated history.[^vision]
Before play, the game simulates about 500 years of history as a graph. Each floor is built from the events that the graph records for it.[^dag]
The simulation is plain data in an entity component system (ECS). The Godot engine only shows the data.[^readme]
The player is an adventurer who goes down from a surface village. When the adventurer dies, one year passes and a new adventurer starts in the same world.[^deathloop]

The project started with 40 specification documents and no code. Then coding agents built Sprints 1 to 4 and a player HUD in four days (59 commits, 619 tests).[^scope][^state]
The view is third person from above, not first person.[^state]

# Design decisions

| Decision | Reason |
|---|---|
| History is a directed acyclic graph. Nodes are entities (kingdom, faction, leader, artifact, floor). Edges are events (founded, conquered, destroyed, forged, migrated). | The game can trace a cause. A rusted sword leads back to its maker, the floor of the maker and the enemy that destroyed them.[^dag] |
| World generation runs 50 epochs of about 10 years each. In each epoch, each active node rolls for an event against its own statistics. | The floors get a history that has reasons, not random tables.[^dag] |
| After the last epoch, the generator prunes each node that left no ruin, no artifact and no descendant. The game repeats this compaction during play. | The graph stays small after many deaths.[^dag] |
| The default world has 12 dungeon floors and 1 surface floor. A floor has 8 by 8 chunks. A chunk has 64 by 64 tiles. | Fixed numbers let the team set memory and speed budgets.[^dag] |
| A floor is built in five passes: geology zones, history overlay, local generation by zone, erosion and connection, conversion to data. | One algorithm cannot make a large mixed floor.[^floorgen] |
| Each culture has its own layout algorithm. Dwarves use a strict grid with 3-tile halls. Goblins use random tunnels toward ore. A hive overwrites an older structure from a centre outward. | The player can read who built a place from its shape.[^floorgen] |
| Ruin has rules for each culture. In a dwarven ruin, 30% of the walls become rubble. In a goblin ruin, wood rots and ceilings fall. | Age must look different for each builder.[^floorgen] |
| Before a floor is final, a path search runs from the entry stairs to the exit stairs. If rock blocks the path, the generator cuts a path 3 tiles wide. | A floor is useless when the player cannot cross it.[^floorgen] |
| A biome border mixes 10 to 20 tiles of the two sides. One floor has at most 20% of the lava biome. | Hard square edges look false, and a lava lake stops play.[^floorgen] |
| Creatures have three tiers. Tier 1 is a number for each floor (rats). Tier 2 is a worker with needs and a schedule. Tier 3 is a leader that sets a faction goal. | The cost of simulation goes where the player can see the result.[^vision] |
| A tier-1 species has an input, an output and a brake. Rats eat biomass and make filth. Spiders eat swarms and kill each other above 5 in a room. | The populations limit each other without a script.[^floorgen] |
| An "outside world" adds and removes people and goods (caravans, the Deep Roads). An empty floor draws a new faction. | A closed simulation runs to a dead end.[^vision] |
| Death does not load a save. The adventurer becomes a corpse with a loot pile. Then 12 coarse monthly steps run on counters and ledgers. | The failure of the player must leave a mark on the world.[^deathloop][^adr] |
| In the year after a death, the hostility of each faction to the player decays by 60% to 75%. The start village is never below neutral. The grievance stays in the history. | Without this rule, one bad run made each later start impossible to survive.[^deathloop] |
| A Lineage Journal survives death. It records recipes, spell layouts, monster weak points, history lines and notes that the player writes. A stash chest also survives. | The new adventurer is a novice, but the player keeps the knowledge of the world.[^deathloop] |
| The time from death to the next start must be 5 seconds or less. | This is the most frequent loading screen, and it comes when the player is most frustrated.[^scope] |
| There are no experience points. Skill grows with repeated action. Knowledge comes from ruins that the history placed. Mutation from the environment changes the body. | Progress must come from the world, not from a menu.[^magic] |
| A spell has three parts: a trigger, a shape and a catalyst that changes material tags. Magic costs items or temporary strain, not mana. | Spells then interact with the same chemistry as fire and water.[^magic] |
| A language model sets only the goal of a faction leader, as strict JSON from a fixed list. The engine checks it and falls back to FORTIFY. The game never waits for it. | A model can be late or wrong, and the world can change during the call.[^llm] |
| The owner made the language model optional. A heuristic provider is the default and the test default. | The fallback path had to exist anyway, so it became a full mode that is tested on each commit.[^adr] |
| History leaks into play through things: rumour notes, bounty contracts, map fragments, rune tablets, tax notices. An NPC speaks a random history edge about its village. | The player learns the lore from objects, not from menus.[^catalog][^firsthour] |
| Information has three rings: always on screen, shown when you point at it, shown when you call it. Debug data is outside all three and starts hidden. | Without a player layer, each player fact lived in a developer tool that could not be closed.[^hud] |
| Each sprint ends with a dated play note that names one thing to change. No new specification document while a sprint is not started. | Specification grew without limit because nothing could prove it wrong.[^scope] |

# What worked and what did not

- The first human play session found seven defects that 146 passing tests did not find. In each one, the simulation was correct and the route of the player into it was wrong.[^state]
- The interact key never worked. The reach was measured from the camera, 14 m away, not from the body.[^state]
- A hit and a miss looked the same. The note calls silence the worst fault of the build. The fix was an event feed that also reports each refused action.[^state]
- The motion made the owner feel ill. Two smoothing filters followed the same target at different rates. The fix was exact interpolation between simulation steps.[^state]
- Entities had the same grey colour as the floor. A ledge of 0.4 m and a pit of 2.5 m looked the same until the camera became steeper.[^state]
- The first combat formula gave zero damage to a player who stood still. A review with real numbers found this, not a review of documents.[^gestalt]
- Three review rounds that only read the documents missed each blocker. The round that ran the engine found them all.[^gestalt]
- The economy, faction politics and the whole player interface had a specification but no sprint. The scope document names them so that they cannot be forgotten.[^readme][^scope]

# References that it uses

- The HUD plan was researched against Diablo IV, Hades, Darkest Dungeon, Caves of Qud, Dwarf Fortress, Noita, Baldur's Gate 3 and RimWorld.[^hud] The hover card follows the material hover of Noita.[^hud]
- Tiered simulation and generated history follow the approach of [Dwarf Fortress](/references/dwarf-fortress.md). This link is my reading; the vision document does not name the game.

# Ideas for Amendment 3D

- Give the stone room a past. Record each accepted change as an event with a cause, and let wall texts or objects tell it.
- Add a journal at the entrance that keeps what earlier runs found. It survives each run, like the Lineage Journal.
- Leave a mark of the last run in the next world: a dropped object, an open door, footprints in dust.
- Let a builder culture decide the shape of a new room: a strict grid for one, winding tunnels for another, and a rule for how each decays.
- Keep the path rule of this project: after each change, a path search must reach the entrance, or the builder cuts a way.
- Report each action, also a refused action. A door that does not open must say why.
- Add a small population with an input and a brake, for example rats that grow where the adventurer leaves food.
- Put lore into things that the adventurer can find: a note, a map fragment, a tablet. Do not put it into a menu.

[^readme]: `readme`
[^vision]: `vision`
[^dag]: `dag`
[^floorgen]: `floorgen`
[^deathloop]: `deathloop`
[^firsthour]: `firsthour`
[^scope]: `scope`
[^adr]: `adr`
[^state]: `state`
[^gestalt]: `gestalt`
[^llm]: `llm`
[^magic]: `magic`
[^catalog]: `catalog`
[^hud]: `hud`
