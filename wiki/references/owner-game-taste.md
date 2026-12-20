---
type: Reference
title: Game taste of the owner
description: The genres and games that the owner has and plays most, read from the Game Codex library as signals of design preference.
tags: [taste, genres, dungeon-crawler, adventure, exploration, puzzle, roguelike, first-person]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: codex-data, resource: Game-Inventory/data/games }
  - { id: codex-rules, resource: Game-Inventory/CLAUDE.md }
  - { id: codex-readme, resource: Game-Inventory/README.md }
---

# Summary

Game Codex is the index of the games that the owner has on Switch, PlayStation and Steam.[^codex-readme]
The backup of the library holds 678 game records.[^codex-data]
Each record has store genres, feel tags from a fixed list, and three numbers: energy, focus and session length.[^codex-rules]

The fields for rating and status are empty in all records. The folders for picks and for the learned model are empty too.[^codex-data]
Thus this page shows what the owner has and how long the owner played. It does not show a stated opinion.
Play time exists for about half of the records. 47 games have 20 hours or more.[^codex-data]

# Design lessons

## What the library holds

- The most frequent genres are Puzzle (42), Action RPG (41), Adventure (38), Action-adventure (37) and RPG (30).[^codex-data]
- Next come Puzzle platformer (22), Point-and-click adventure (20) and JRPG (17).[^codex-data]
- The most frequent feel tags are `story-rich` (185), `atmospheric` (139), `puzzle` (139), `exploration` (124) and `action` (108).[^codex-data]
- The library is calm: 418 of 678 games have energy 1 or 2 on a scale of 5. Only 22 have energy 5.[^codex-data]
- Focus is light to attentive: 452 games have focus 2 or 3.[^codex-data]
- 324 games fit an evening of 1 to 2 hours. 179 fit 30 minutes or less.[^codex-data]
- 30 games have the tag `horror` and 71 have the tag `tense`.[^codex-data]

## Games near Amendment 3D

- Dungeon crawlers: Legend of Grimrock, Legend of Grimrock 2, Crystal Rift, StarCrawlers, The Fall of the Dungeon Guardians, Gauntlet, Minecraft Dungeons.[^codex-data]
- Four of these (the two Grimrock games, Crystal Rift, The Fall of the Dungeon Guardians) are first-person crawlers on a grid. This is general knowledge and is not in the records.
- First-person games by their summary: Delver, Amnesia: The Dark Descent, Antichamber, Call of the Sea, The Talos Principle 2, The Sojourn, Metroid Prime 4, Neon White.[^codex-data]
- Roguelikes: Caves of Qud, Darkest Dungeon, Delver, Duskers, FTL, Loop Hero, One Way Heroics, Teleglitch.[^codex-data]
- Exploration with no fight: Outer Wilds, Proteus, A Short Hike, Dear Esther, Gone Home, Obduction, Quern.[^codex-data]
- Immersive sims and stealth: Deus Ex: Human Revolution, Deus Ex: Mankind Divided, Thief, Mark of the Ninja, Styx.[^codex-data]
- Colony simulations: Dwarf Fortress, RimWorld, Stonehearth.[^codex-data]

## What the owner played most

In the order of recorded play time, the top of the list is: Stardew Valley, Final Fantasy XIV, No Man's Sky, The Longing, Elden Ring, Death Stranding, Dragon Age: Inquisition, Diablo III.[^codex-data]

Further games with much play time, and near this project:

- Puzzles in a 3D world: Portal 2, Blue Prince, The Talos Principle, The Witness.[^codex-data]
- Exploration: Outer Wilds, No Man's Sky.[^codex-data]
- Dungeon loops: Diablo III, Moonlighter, Torchlight II, Rogue Legacy, Spelunky 2.[^codex-data]
- Slow games: The Longing is an idle adventure in which waiting is the game.[^codex-data]

These signals are a guess about taste: long play time shows interest, not a rating.

## The taste model of Game Codex

- The app asks for energy, focus, time and mood, and then suggests a game.[^codex-readme]
- The answer "Play this" adds 0.10 to each mood-to-tag weight that matched, and 0.05 to the game.[^codex-rules]
- The answer "Not tonight" subtracts 0.05 from the mood-to-tag weights and 0.15 from the game.[^codex-rules]
- The weights have limits: from -2 to +2 for a tag, from -1.5 to +1.5 for a game.[^codex-rules]
- The moods include "Get lost exploring" (`exploration`, `open-world`, `discovery`, `atmospheric`) and "Think hard" (`puzzle`, `strategy`, `management`, `deduction`).[^codex-rules]

# Where we used it

- [hide-and-seek](/experiments/hide-and-seek.md) is a puzzle of deduction with a calm look. It agrees with the puzzle and low-energy signals.
- [s1-battle](/experiments/s1-battle.md) holds a descent through a dungeon that the owner asked for "in person".

# Ideas for Amendment 3D

- Prefer atmosphere, a story to find and puzzles to fast action. The library and the play time both point this way.
- Propose puzzles in the 3D space, in the manner of The Witness, The Talos Principle and Blue Prince: a room is the puzzle.
- Propose things to read and to find (notes, a journal, marks on walls). The tag `story-rich` is the most frequent tag.
- Use the grid crawler as a model: Legend of Grimrock has pressure plates, hidden buttons, pits and keys in a stone dungeon.
- Keep a run short. Most of the library fits an evening or less.
- A slow element is acceptable. The owner played a game in which waiting is the game for a very long time.
- Do not make each change a fight. Colony, farming and exploration games fill the top of the play-time list.

[^codex-data]: Counts and lists calculated from the 678 JSON records in Game-Inventory/data/games
[^codex-rules]: Game-Inventory/CLAUDE.md
[^codex-readme]: Game-Inventory/README.md
