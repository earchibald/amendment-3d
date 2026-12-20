---
type: Reference
title: Dungeon Crawl Stone Soup
description: A turn-based roguelike dungeon crawler that the owner uses as the test game for a tiered AI player.
tags: [roguelike, dungeon-crawler, dcss, interrupts, autoexplore, reference-game]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: readme, resource: dcss-multi-agent/README.md }
  - { id: interrupts, resource: dcss-multi-agent/src/ladder/interrupts.py }
  - { id: authority, resource: dcss-multi-agent/src/ladder/authority.py }
  - { id: runs, resource: dcss-multi-agent/runs }
  - { id: jev, resource: dcss-multi-agent/src/ladder/jev.py }
  - { id: gitlog, resource: dcss-multi-agent/.git }
  - { id: dungeon-gen, resource: agent-adventures/docs/research/07-dungeon-generation.md }
---

# Summary

Dungeon Crawl Stone Soup (DCSS) is a roguelike. The local project runs version 0.34.0 on a "webtiles" server, where a person plays or watches in a browser.[^readme]
From general knowledge, not from the local files: DCSS is open source, is turn-based on a grid, and has permanent death.
The local files show these parts of the game:

- The dungeon has numbered levels (`D:1`, `D:2`), downstairs, stairs to side branches, and portals.[^interrupts][^runs]
- Three commands do many turns: explore, travel and rest. The game stops them by itself when something happens.[^interrupts]
- The game stops for a monster that comes into view, an item in view, a feature in view, and a fully explored level.[^runs]
- Features include altars, where the character selects a god, and shops.[^interrupts][^readme]
- "Unique" monsters are a separate decision type in the local code. A commit message says that some are behind runed doors.[^authority][^gitlog]
- The game prints "LOW HITPOINT WARNING". Webs and nets hold the character until it struggles free.[^interrupts][^gitlog]
- The game gives each monster a rough threat rating for the current character.[^jev]
- A wizard mode and a scenario builder make a reproducible test room.[^readme]

# Design lessons

1. Automatic exploration removes routine walking. The game then becomes a sequence of interrupts, and each interrupt is a possible decision.[^interrupts]
2. The game does not stop for all dangers. The local project had to add detectors for fast HP loss, status change, no progress and junctions.[^interrupts]
3. In 44 logged games, "item in view" (531) and "hostile in view" (462) were most of the interrupts. A junction was rare (8).[^runs]
4. A few decisions change the whole run: descend, enter a branch, enter a portal, select a god, fight a unique monster. The local project sends these to its top tier or to the person.[^interrupts][^authority]
5. "Is this level explored?" controls the descend decision. A level that is not explored makes the descent a real question.[^authority]
6. A research brief names DCSS, Cogmind and Brogue for one pattern: each biome has three registries (tile palette, monster weights, prose). A new biome is then data, not code.[^dungeon-gen]

# Where we used it

- [DCSS decision ladder](/experiments/dcss-multi-agent.md): the AI player and its cockpit.
- [agent-adventures](/experiments/agent-adventures.md): the biome registry pattern.

# Ideas for Amendment 3D

1. Add side areas behind a marked doorway, as DCSS has branches. The player decides to enter or to go on.
2. Add an altar where the adventurer makes one choice with a lasting effect for the run.
3. Add a named, unique creature behind a marked door. The mark tells the player that the room is special before the door opens.
4. Add a clear low-health warning in the view (class `hud`) or as a sound.
5. Add a web or a net that holds the adventurer for a short time. The adventurer gets free by repeated movement keys. The way to the entrance stays possible.
6. Keep theme data (wall texture, creature list, text lines) in `MAP` per area. A new theme is then a data change.

[^readme]: dcss-multi-agent/README.md
[^interrupts]: dcss-multi-agent/src/ladder/interrupts.py
[^authority]: dcss-multi-agent/src/ladder/authority.py
[^runs]: the `summary.json` files in dcss-multi-agent/runs
[^jev]: dcss-multi-agent/src/ladder/jev.py
[^gitlog]: `git log` of dcss-multi-agent
[^dungeon-gen]: agent-adventures/docs/research/07-dungeon-generation.md
