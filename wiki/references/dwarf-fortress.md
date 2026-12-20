---
type: Reference
title: Dwarf Fortress
description: A simulation game by Bay 12 Games that generates a world with a history; the owner studied version 0.47.04 from its data files and public documents.
tags: [dwarf-fortress, world-generation, history-simulation, simulation, data-driven, legends]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: inventory, resource: dwarf-fortress/analysis-workspace/inventory.md }
  - { id: mechanics, resource: dwarf-fortress/analysis-workspace/public/community/wiki-simulation-mechanics.md }
  - { id: versions, resource: dwarf-fortress/analysis-workspace/public/docs/version-history.md }
  - { id: defects, resource: dwarf-fortress/analysis-workspace/public/community/known-defects.md }
  - { id: grammar, resource: dwarf-fortress/analysis-workspace/public/contracts/raw-token-grammar.md }
  - { id: naming, resource: dwarf-fortress/analysis-workspace/raw/source/analysis/language-naming.md }
  - { id: announcements, resource: dwarf-fortress/analysis-workspace/public/contracts/announcements.md }
  - { id: hearth-notes, resource: hamlet/design/notes.md }
---

# Summary

Dwarf Fortress is a simulation game. It generates a world, simulates the history of that world, and then lets the player run a fortress or an adventurer in it.
The last sentence is general knowledge, not from the local files.

The directory `~/Code/dwarf-fortress` is a third-party archive of the releases, at version 0.47.04. It holds the game binary and the data files, not the program source.[^inventory]
The owner made an analysis workspace there in July 2026. Agents read the data files, the bundled documents and the public wiki, and wrote what they found.[^inventory]
The game could not run on the host of the owner. Thus no finding was confirmed by play, and the mechanics come from community sources.[^mechanics]

The game defines its content in "raw" text files: 904 different tokens in 94 files and about 108,000 lines.[^inventory]
A fixed bracket grammar describes creatures, materials, items, reactions, civilizations and languages. The engine reads the files at world generation.[^grammar]

# Design lessons

- **Simulate few things in depth and let them touch.** This is the reading of the owner in the Hearth notes: stories come from rules that collide, and no rule knows the story.[^hearth-notes]
- **Generate and reject.** World generation makes a complete candidate world. Then a second set of parameters rejects the world if it has, for example, too few of a biome or no place for a volcano. Rejection parameters do not shape the world.[^mechanics]
- **The reject loop can run without end.** Impossible parameters cause thousands of rejections. The game writes the reasons to a log file when the player asks.[^mechanics]
- **Biomes are derived, not generated.** The generator makes six number fields for each square: elevation, rainfall, temperature, drainage, volcanism and savagery. A biome is a class over the six values.[^mechanics]
- **Separate random streams.** Four seeds drive the world, the history, the names and the creatures.[^mechanics] The developer repaired "same seed, same world" in several releases.[^versions]
- **History is less reproducible than terrain.** In this version, the same seeds give the same land and names but a different history.[^mechanics]
- **Needs are counters with a ladder of thresholds.** Hunger grows by 1 each tick (1200 ticks a day). At 40,000 a dwarf thinks of food when idle. At 65,000 the dwarf cancels the job. Death comes only when the stored fat is gone.[^mechanics]
- **A rare event runs on a clock and a lottery.** The "strange mood" counter starts at 1000 and decreases 12 times a day. At zero, each step has a 1 in 500 chance. A weighted lottery selects the dwarf: 21 tickets for a craft profession, 6 for a miner.[^mechanics]
- **One event has kinds with different tone.** A mood can be fey (clear demands), secretive (pictures of the materials), possessed (no skill gain), macabre or fell (a murder).[^mechanics]
- **Quality is a short ladder with a jump at the top.** Value multipliers are 1, 2, 3, 4, 5, then 12 for a masterwork and 120 for an artifact with its own name.[^mechanics]
- **Fluids use three simple rules.** Depth has 7 levels. Liquid falls, levels with neighbours, and moves under pressure only in three named cases. Pressure does not pass a diagonal gap.[^mechanics]
- **Names come from data.** The language files hold 2,196 concepts, flags for the grammatical slot of each word, and 83 theme sets. A civilization selects and removes theme sets to get its own word pool.[^naming]
- **Each announcement type has flags.** The file lists 339 announcement types. Flags say if a type pauses the game, shows a box or moves the view.[^announcements]
- **Validate data by meaning at load time.** In 0.47.04 a raw file can pass the load checks and still crash later.[^defects]
- **Check the terrain after each move and at each chunk border.** Known defects moved units through walls and opened one layer into another where two map blocks had different heights.[^defects]
- **Give life-cycle state to the identity of a thing.** A summoned creature stopped its timer when it became an item.[^defects]

# Where we used it

- [hamlet](/experiments/hamlet.md): Hearth copies the principle of deep systems that share state, the chronicle, the Legends view and reject-and-retry for a valley that cannot hold a life.
- [ambition](/experiments/ambition.md): The Living Delve generates a history before play and uses tiers of simulation. Its HUD plan names the Steam edition of Dwarf Fortress as one reference.
- See also [Ultima Ratio Regum](/references/ultima-ratio-regum.md), a second game that generates cultures and history.

# Ideas for Amendment 3D

- Use generate and reject for each new world: build the candidate, run the check, and reject it when the adventurer cannot reach the entrance. This is what `tools/check.js` does.
- Keep world content in data (the `MAP` object), as the raw files do. A change then adds entries, not code.
- Add a rare event with a clock and a chance, for example a wall text that appears only after some minutes in the room.
- Give found objects a quality ladder with one rare top level that has its own generated name.
- Build names of rooms and objects from a word list with theme sets, so each world has its own tone.
- Give each message type a flag: show on the HUD, show in the result panel, or keep only in the notes.
- Use a need counter with thresholds for a torch or for air: first a warning, then a slower step, and no death.

[^inventory]: `inventory`
[^mechanics]: `mechanics`
[^versions]: `versions`
[^defects]: `defects`
[^grammar]: `grammar`
[^naming]: `naming`
[^announcements]: `announcements`
[^hearth-notes]: `hearth-notes`
