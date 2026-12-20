---
type: Reference
title: Ultima Ratio Regum
description: A roguelike by Mark R Johnson with no combat focus, where the player explores a generated world of cultures and solves generated riddles to find hidden things.
tags: [ultima-ratio-regum, roguelike, procedural-generation, riddles, exploration, lore, scope]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
resource: https://www.markrjohnsongames.com/blog/
sources:
  - { id: game-readme, resource: ultima-ratio-regum/Readme.txt }
  - { id: launcher-readme, resource: ultima-ratio-regum-container-macos/README.md }
  - { id: reader-readme, resource: urr-blog-reader/README.md }
  - { id: posts, resource: urr-blog-reader/site/posts.json }
  - { id: cache, resource: urr-blog-reader/cache }
---

# Summary

Ultima Ratio Regum (URR) is a free roguelike by Mark R Johnson. The local copy is version 0.10.4d from January 2026.[^game-readme]
The game generates a world of the years 1600 to 1800 with no magic. It generates civilizations, religions, cults, histories, people, books, buildings and place names (posts of 2020-12-27 and 2021-09-25).[^cache]
The player explores this world and reads it. In 2021 the stated goal was to find nine items that are hidden on the world map (post of 2021-09-25).[^cache]
Version 0.11 adds the first real objective: one generated riddle quest that the player can solve from start to end (posts of 2023-02-25 and 2024-06-09).[^cache]
On 2026-12-07 the author wrote that quest generation for 0.11 was complete.[^posts]

The owner has three local projects about this game. None of them changes the game.

- `ultima-ratio-regum`: the Windows files of the game and a launcher that runs the game on macOS.[^game-readme]
- `ultima-ratio-regum-container-macos`: a second launcher that runs the game in a Linux virtual machine.[^launcher-readme]
- `urr-blog-reader`: a scraper and an index page for the development blog. It holds 151 posts from 2014 to 2026.[^reader-readme][^posts]

The two launcher projects hold no game design content. The design content is in the blog posts.
This wiki splits the blog material into three more pages:

- [URR: procedural generation of cultures and lore](/references/urr-procedural-generation.md)
- [URR: riddles, quests, keys and the journal](/references/urr-riddles-and-quests.md)
- [URR author: design essays and game reviews](/references/urr-design-essays.md)

# Design lessons

These lessons are about scope and about the core of the game. Each one comes from a dated post.[^cache]

- **A world is not a game.** After about ten years of world generation, the author decided that the next large release must have a core quest (post of 2024-06-09). In 2025 he wrote that he was now in "full gameplay mode" (post of 2025-04-25).
- **Stop the sprawl.** Many features were 90% complete. He stopped all new features until each open feature was complete and had a name (posts of 2024-05-19 and 2024-06-30).
- **A side mechanic must be simple when the core mechanic is complex.** He replaced exchange rates and price calculation with rules of one sentence each (post of 2025-04-25).
- **Do not make a problem only to sell its solution.** Food was removed because it limited exploration (post of 2023-09-30). Then all supplies were removed. A player who solves a riddle must be able to go to the place immediately (post of 2025-04-25).
- **Complexity is good only where it supports the core mechanic.** The author contrasts his game with Dwarf Fortress, where complexity is the point (post of 2025-04-25).
- **Danger zones must be clear.** Cold kills only in polar regions and not on mountains, so a death is never a surprise (post of 2023-11-18).
- **The start must say what the game is about.** The start moved from a noble house to a university museum, because the game is about knowledge (posts of 2022-11-29 and 2024-09-01).
- **A game of information needs tools for information.** He added bookmarks and fast travel because the game was not friendly to the player (posts of 2022-12-16 and 2022-12-26).
- **Do not let one more step follow a solved puzzle.** A chest that the player digs up is not locked (post of 2024-05-19).
- **Remove what you cannot test.** The marsh biome was too rare to test and broke the generation of slums, so he removed it (post of 2023-01-07).
- **A "clock" stops grinding, but the usual food clock fits a dungeon and not an investigation.** He asked his readers which clock to use (post of 2021-09-25).

# Where we used it

- No local experiment copies URR directly. I found no reference to URR in the design files of [ambition](/experiments/ambition.md) or [hamlet](/experiments/hamlet.md).
- The owner reads the blog as a source of ideas. That is my reading of the three local projects.
- Compare [Dwarf Fortress](/references/dwarf-fortress.md): it simulates a history. URR generates cultures and then hides puzzles in them.

# Ideas for Amendment 3D

- Keep one core activity for the world, for example "find the thing that the journal speaks of". Judge each proposed change by its support for that activity.
- When the world has many half-complete features, a player can propose a change that completes and names one feature, not a new one.
- Do not add hunger or weight. They slow the walk to the next discovery. If a change adds a resource, limit it to one clear zone.
- Mark a dangerous zone clearly before the adventurer enters it.
- Start each run next to an object that tells what the world is about, such as the journal in world 2.
- When the adventurer solves a puzzle, give the reward immediately. Do not put a second lock behind it.

[^game-readme]: `game-readme`
[^launcher-readme]: `launcher-readme`
[^reader-readme]: `reader-readme`
[^posts]: `posts`
[^cache]: `cache`
