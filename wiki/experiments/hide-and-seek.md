---
type: Experiment
title: Hide & Seek
description: An iOS puzzle game in which the player finds a hidden friend on a grid with compass hints before the turns run out.
tags: [puzzle, hints, fog-of-war, turn-budget, seeded-generation, daily-puzzle, game-feel, playtest]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: readme, resource: hide-and-seek/README.md }
  - { id: changelog, resource: hide-and-seek/CHANGELOG.md }
  - { id: hotcold, resource: hide-and-seek/docs/specs/2026-05-28-hot-and-cold-mode-design.md }
  - { id: juice, resource: hide-and-seek/docs/specs/2026-05-28-reveal-juice-design.md }
  - { id: daily, resource: hide-and-seek/docs/specs/2026-11-07-daily-puzzle-design.md }
  - { id: gitlog, resource: hide-and-seek/.git }
project: ~/Code/hide-and-seek
relevance: medium
---

# Overview

The board is a grid of 10 by 10 terrain tiles. One tile hides a friend. Other tiles hide coins and traps.[^readme]
The player starts with 15 turns. A compass points from the last tile to the friend in one of 8 directions.[^readme]
The game is not 3D. Its value for Amendment 3D is the design of hints, of a search budget and of small additions for each release.

The game grew by one mode for each release: Hot & Cold, the note of the friend, Expedition, the Trail, and the Daily puzzle.[^changelog]

# Design decisions

| Decision | Reason |
|---|---|
| A search of a tile has a cost in turns. A coin gives 1 turn and a trap takes 1 turn. | The turn budget is the one resource. Each search is a decision.[^readme] |
| The Hot & Cold mode starts with fog on all tiles. An empty tile shows terrain that gives its distance to the friend. | In the first game the terrain was the largest thing on the screen and gave no information. Early losses felt like luck.[^hotcold] |
| The distance uses four bands, not numbers: 1 (rocks), 2 to 3 (trees), 4 to 6 (grass), 7 or more (water). | A band gives a ring of candidates. The player cannot calculate the exact tile.[^hotcold] |
| The band limits are the tuning dial for difficulty. | Wider far bands make the board harder with no other change.[^hotcold] |
| The new mode is an addition. The classic mode stays the default and does not change. | A player who does not change the mode sees no difference.[^hotcold] |
| The new mode uses the terrain art that exists. It adds no assets. | The game keeps its simple look on one screen.[^hotcold] |
| Hot & Cold has 14 turns, and the classic mode has 15. | The mode gives more information, so the budget is tighter.[^gitlog] |
| The friend leaves a note, for example "I'm hiding right next to the water!". The board obeys the note. | The note is a riddle and also a real constraint on the board.[^changelog] |
| Terrain has rules: thick trees cost 2 turns, water hides nothing, a rock flags the traps on the 8 tiles around it. | Terrain that the player sees then changes the plan of the search.[^changelog] |
| A pure, seeded generator deals each board from a specification (size, item counts, turns, style, seed). | The same seed gives the same board on each device. The later modes all use this.[^changelog] |
| Expedition: 8 by 8 board, 15 turns, each friend found banks 6 turns, each third stage has fog. | The stages are a chain, and the player carries the turns. The score is the number of friends found.[^changelog] |
| The Trail: 15 levels in three biomes. Each biome teaches one thing (compass and traps, terrain rules, fog). | The levels grow the board and tighten the budget. Spare turns give one to three stars.[^changelog][^gitlog] |
| Daily: the seed comes from the date. The first complete attempt is final. | All players get the same board, and a streak gives a reason to come back.[^daily] |
| Motion is small: a scale-pop on the revealed tile, a colour flash, a heartbeat at 3 turns or fewer, confetti only for a win. | The taste reviewer said "build with restraint". Screen shake and particles for each tap are excluded.[^juice] |
| Each effect obeys the Reduce Motion setting. | With the setting on, the game changes the tile at once.[^juice] |
| A loss shows where the friend was. | The player learns from the loss.[^changelog] |

# What worked and what did not

- A playtest on the device found that the coin sound was about 10 dB quieter than the other sounds. The release corrected it.[^gitlog]
- A coin with a net cost of zero showed "(0 Turns)". The playtest changed the text to "Coin! Free dig — no turn spent".[^gitlog]
- The mode selector was in Settings. After the playtest it moved to the game screen.[^gitlog]
- Expedition stages counted as single games in the ledger. A strong run then could end on a recorded loss. Version 2.5.0 removed this.[^changelog]
- A brainstorm with three reviewer roles (player fun, feasibility, taste) gave Hot & Cold 26 of 30 points and reveal juice 21 of 30.[^hotcold][^juice]

# Ideas for Amendment 3D

- Add a compass object that points from the adventurer to one hidden thing, in 8 directions only.
- Make the look of a room tell the distance to a secret in bands: for example moss far away, cracks near, a draught adjacent. Use bands, not numbers.
- Let a note on a wall give one true constraint about a hidden object, for example "next to the water". The world definition must obey the note.
- Give floor types a rule: rubble slows the adventurer, a raised stone shows the traps in the adjacent squares.
- Add a search budget, for example lamp oil, that objects can refill. The entrance must stay in reach when the budget is empty.
- Make each new thing an addition that keeps the earlier world intact, as each mode here kept the classic mode.
- Give each new effect a calm form: a short flash and a sound, no screen shake.
- Show after a death where the missed secret was.

[^readme]: hide-and-seek/README.md
[^changelog]: hide-and-seek/CHANGELOG.md
[^hotcold]: hide-and-seek/docs/specs/2026-05-28-hot-and-cold-mode-design.md
[^juice]: hide-and-seek/docs/specs/2026-05-28-reveal-juice-design.md
[^daily]: hide-and-seek/docs/specs/2026-11-07-daily-puzzle-design.md
[^gitlog]: `git log` of hide-and-seek (the commit "Promote mode selector + on-device playtest polish (v1.1)" and the commit "Add the Trail")
