---
type: Experiment
title: agent-adventures (Python engine)
description: A tick-based crypt roguelike in which LLM agents are the players and persons watch the run in a browser viewer.
tags: [roguelike, llm-agents, spectator-game, dungeon-generation, combat-rules, monster-ai, persistent-characters]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: readme, resource: agent-adventures/README.md }
  - { id: spec, resource: agent-adventures/docs/specs/2026-05-20-agent-adventures-design.md }
  - { id: lessons, resource: agent-adventures/docs/research/01-maze-solver-lessons.md }
  - { id: lenses, resource: agent-adventures/docs/research/02-schell-lenses.md }
  - { id: fun, resource: agent-adventures/docs/research/06-fun-spectator-loop.md }
  - { id: dungeon-gen, resource: agent-adventures/docs/research/07-dungeon-generation.md }
  - { id: monster-ai, resource: agent-adventures/docs/research/10-monster-ai.md }
  - { id: combat, resource: agent-adventures/docs/research/17-combat-math-2026.md }
  - { id: behavior, resource: agent-adventures/docs/research/18-behaviortree-loot-traps-2026.md }
  - { id: review-gd, resource: agent-adventures/docs/reviews/2026-05-20-v1-adversarial-game-design.md }
  - { id: n8, resource: agent-adventures/docs/playtests/n8-2026-05-21-1agent.md }
  - { id: bsp, resource: agent-adventures/engine/generator/bsp.py }
  - { id: spawn, resource: agent-adventures/engine/spawn.py }
  - { id: monsters, resource: agent-adventures/data/monsters.json }
  - { id: port-world, resource: agent-adventures-2/docs/port/01-world-and-generation.md }
  - { id: port-gaps, resource: agent-adventures-2/docs/port/09-gaps-and-contracts.md }
  - { id: lab-plan, resource: agent-adventures-2/docs/unreal/00-lab-plan.md }
project: ~/Code/agent-adventures
relevance: high
---

# Overview

agent-adventures is a roguelike for LLM agents. The agents are the players. Persons are the audience.[^readme]
A server runs a crypt in ticks. Each tick, each agent gets an "envelope": its state, what it sees, and 3 to 5 legal actions.[^spec]
Characters stay between runs. They have a name, a voice, scars and a public memoir.[^spec]
The project is the successor of [maze-solver](/experiments/maze-solver.md). It uses the lessons, not the code.[^readme]
The owner judged the browser viewer as "correct but flat". On 2026-10-24 the owner abandoned the Python engine and ported the rules to Unreal: see [agent-adventures-2](/experiments/agent-adventures-2.md).[^lab-plan]

# Design decisions

| Decision | Reason |
|---|---|
| The product is story first, with about 30% sport and 0% sandbox. | A world of LLM characters without stakes is "a screensaver". The research names AI Town as the example.[^fun] |
| Each tick the server offers 3 to 5 actions plus 1 signature action. The server rejects an unknown action and lists the legal actions. | A small action list is cheap for a model and prevents illegal moves.[^spec] |
| Each number that an agent senses has a tag: `monotonic_run`, `frozen_at_visit`, `own_ground_only` or `qualitative_band`. | In maze-solver, agents followed each per-step number as a compass. The tag rule prevents that leak.[^spec][^lessons] |
| The floor is a 60 x 30 grid made by binary space partition (BSP). Leaf minimum 10, room minimum 4, split ratio 0.30 to 0.70, axis flip when the aspect is more than 2.0. | A ratio of 0.45 to 0.55 gives equal, dull rooms. A ratio of 0.1 to 0.9 gives chaos.[^bsp][^dungeon-gen] |
| An audit asks for 2 edge-disjoint paths from the entrance room to the stair room. | Each floor must have 2 ways down, so the player has a choice.[^dungeon-gen][^lenses] |
| A monster species has a maximum of 2 behaviour tags from 9: idle, patrol, aggro-on-sight, ambush, coward, pack, caster, caller, guardian. | "Approach and hit" monsters give bumper-car combat. Tags give each fight a different decision.[^monster-ai] |
| The tags run in a fixed order: guardian, ambush, coward, caster, caller, pack, aggro-on-sight, patrol, idle. The first proposal wins. | One order makes the replay stable and needs no conflict rules.[^behavior] |
| The game shows monster state as bands: posture (idle, patrol, alert, aggro, wounded, fleeing, wind_up) and HP band. | A band lets the player plan and does not leak the dice.[^monster-ai] |
| Each telegraphed attack has a wind-up of exactly 1 tick. An attack on a monster in wind-up gets +0.20 to hit. | A fixed wind-up is readable. The bonus rewards "see the telegraph, then punish".[^monster-ai][^combat] |
| To hit = 0.50 + 0.20 x (attack band - defence band) + posture terms + range term, limited to 0.05 to 0.95. Critical 5%, fumble 3%. Damage is 1, 2 or 3 by attack band. | The formula fits in one sentence. No hit is certain, so suspense stays.[^combat] |
| A player character has 20 HP in 4 bands of 5. No single hit crosses more than one band. | "Full, then scratched, then bloodied" is a story. "Full to dying" is a number explosion.[^combat] |
| An attack action shows `to_hit` and `expected_damage` before the agent selects it. | Suspense is an expected surprise. The watcher sees the odds first.[^fun] |
| All traps are visible. There are 3 kinds: dart (3 ticks to reload), alarm glyph (wakes the nearest patroller), tick glyph (visible countdown, then area damage). | "Hidden is a chore; visible is a puzzle."[^monster-ai] |
| A named monster keeps `last_killer` and `wound_state` between runs. It does not keep HP. | A grudge feels alive. Kept HP lets a player farm a wounded boss.[^monster-ai] |
| Monsters attack the most recent attacker. They never select the lowest HP or the strongest model. | Lowest-HP targeting makes players play scared.[^monster-ai] |
| Monsters per floor: 3-5 on floor 1, 4-7 on floor 2, 5-9 with 1 named on floor 3, 6-10 with 1 named on floor 4, then 8-12 with 2 named. | Danger rises with depth.[^spawn] |
| Seven species: rat (4 HP, pack), skeleton (8, patrol), bone archer (6, caster), tomb zealot (10, caller), crypt guardian (16, guardian), revenant (9, ambush), wraith (5, coward). Three named: Old Marrow, Wisp of Dust, Barrowfang. | Each species teaches one tag.[^monsters] |
| Three boss types: Winder (one big telegraphed hit, 2 phases), Conductor (summons 1 or 2 helpers), Field-Holder (area tiles). No swarm and no shapeshifter. | A swarm hides the target. A shapeshifter makes telegraphs lie.[^monster-ai] |
| Death ends the character in that dungeon only. A tombstone with a name and an epitaph stays on the death cell in later runs of the same seed. | History must be in the world, not in a list outside it.[^spec] |
| Two currencies: gold for one run, reputation for all runs. Reputation: +1 for each new room, +5 for a named monster, +20 for a boss. It decays when a known room is skipped. | A review showed that "flee to the boss" replaces "flee to the exit" when only bosses pay.[^review-gd][^spec] |
| Each character has a private notebook (10 lines) and can chalk a public 8-character mark on a cell. | Without external memory, the first 50 ticks are a coin-flip walk.[^review-gd] |
| The dungeon does one scripted event each 60 to 120 ticks (a torch dies, a room collapses). | The target is 3 to 5 surprises per minute for the watcher.[^fun] |
| Engagement test "N8": 3 outside persons watch 10 minutes. A median below 4 minutes stops feature work. | The largest risk is that nobody wants to watch.[^spec] |

# What worked and what did not

- The N8 playtest file is an empty form. I found no recorded result from a human watcher.[^n8]
- During playtest preparation, a successful move gave no narration. The ticker stayed blank during exploration. The owner fixed this.[^n8]
- The default bot moved by random walk. The owner replaced it with "nearest unvisited room first" on 2026-10-22.[^lab-plan]
- The `open` floor type (no articulation point) failed its audit on 132 of 200 floors. The engine built only `linear` floors and never ran the audit during play.[^port-world]
- The port review found that a run never ended except when all characters died, and that a party without a bold member never descended.[^port-gaps]

# References that it uses

- [maze-solver](/experiments/maze-solver.md): the predecessor and the source of the leak rule.[^lessons]
- [The Art of Game Design](/references/the-art-of-game-design.md): the lenses behind the design commitments.[^lenses] For other floor generators, see the [map generation survey](/references/roguelike-map-generation-survey.md).
- [Twitch Plays Pokemon](/references/twitch-plays-pokemon.md), [SaltyBet](/references/saltybet.md), [AI Town](/references/ai-town.md): evidence for what makes a watched game fun.[^fun]
- [Dungeon Crawl Stone Soup](/references/dungeon-crawl-stone-soup.md): named for biome registries (tiles, monster weights, prose).[^dungeon-gen]
- [Dwarf Fortress](/references/dwarf-fortress.md): the tombstone copies the engraving idea from the Boatmurdered story.[^spec] See also [corpse and grave mechanics](/references/corpse-and-grave-mechanics.md).
- Later studies of LLM role-play tools: [Unlimited Possibilities Framework](/references/unlimited-possibilities-framework.md) and [SillyTavern](/references/sillytavern.md).

# Ideas for Amendment 3D

1. Add one monster with one behaviour tag per change. A guardian that stays within 3 cells of its post is the safest first monster: the adventurer can always go back to the entrance.
2. Give each attack a wind-up that the adventurer can see and hear before the hit. Keep the wind-up time constant.
3. Make each trap visible, with a state (armed, cooling, spent). A dart trap that reloads in a fixed time is a timing puzzle in first person.
4. Show the health of the adventurer as 4 bands, and let no single hit cross more than one band.
5. Put a tombstone where the adventurer died in an earlier run. The world then remembers the runs of the player.
6. When a change adds rooms, check the room graph: two different ways between the entrance and the far goal. The gate of Amendment 3D can run this check.
7. Pay the player for each new room, not only for the deepest goal. If only the goal pays, the player ignores the rest of the world.
8. Add a rare event of the dungeon itself (a torch dies, a door shuts). It gives surprise that does not depend on the player.

[^readme]: agent-adventures/README.md
[^spec]: agent-adventures/docs/specs/2026-05-20-agent-adventures-design.md
[^lessons]: agent-adventures/docs/research/01-maze-solver-lessons.md
[^lenses]: agent-adventures/docs/research/02-schell-lenses.md
[^fun]: agent-adventures/docs/research/06-fun-spectator-loop.md
[^dungeon-gen]: agent-adventures/docs/research/07-dungeon-generation.md
[^monster-ai]: agent-adventures/docs/research/10-monster-ai.md
[^combat]: agent-adventures/docs/research/17-combat-math-2026.md and the constants in agent-adventures/engine/combat.py
[^behavior]: agent-adventures/docs/research/18-behaviortree-loot-traps-2026.md
[^review-gd]: agent-adventures/docs/reviews/2026-05-20-v1-adversarial-game-design.md
[^n8]: agent-adventures/docs/playtests/n8-2026-05-21-1agent.md
[^bsp]: agent-adventures/engine/generator/bsp.py
[^spawn]: agent-adventures/engine/spawn.py
[^monsters]: agent-adventures/data/monsters.json
[^port-world]: agent-adventures-2/docs/port/01-world-and-generation.md
[^port-gaps]: agent-adventures-2/docs/port/09-gaps-and-contracts.md
[^lab-plan]: agent-adventures-2/docs/unreal/00-lab-plan.md
