---
type: Reference
title: Corpse and grave mechanics
description: What games give a player who finds the place of an earlier death, as surveyed for the evolving-rpg project.
tags: [death, persistence, bones, ghost, roguelike, loss-aversion, between-runs]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: bones, resource: evolving-rpg/docs/design/BONES.md }
  - { id: vocabulary, resource: evolving-rpg/docs/design/VOCABULARY.md }
---

# Summary

One design note of evolving-rpg surveys what stays in a world after a death and what the next run gets from it.[^bones]
This table is a summary of that note.

| Game or family | What stays | What the player gets | The risk |
|---|---|---|---|
| NetHack "bones" | The level, the corpse, the items and a ghost | All earlier items | About 80% of the items are cursed. The ghost fights. The level loads in about 1 of 3 cases. |
| Shiren, Mystery Dungeon | Nothing, unless a rescue occurs | A second party can walk to the place and revive the first | The rescuer can also die. |
| Dark Souls bloodstain | One stain with all lost souls | All of it back on touch | A second death before the touch removes all. |
| Diablo 1 and 2 | All worn gear at the place | The gear | The gold is lost. A later game of the series removed the mechanic as "tedious, not tense". |
| ZAngband player ghosts | A text record | Nothing. The record makes a hostile unique creature. | The fight itself. |
| Hollow Knight shade | A hostile copy that holds the currency | The currency after a win | A death before that removes the shade and its holdings. |
| Minecraft, Terraria | The items on the ground | The items | A timer of 5 minutes, lava, thieves. |
| Spelunky | Nothing, by intent | Nothing | None. |
| Death Stranding | A permanent crater | Nothing. The world has a scar that heals slowly. | None. |

The note states why such mechanics please players: danger (the thing can be lost for all time), a reward that is only what the player earned before, and continuity (the world remembers the player).[^bones]

# Design lessons

- A recovery of gear can become a chore. One series removed it for that reason.[^bones]
- A reward that is only "what you had" reads as the repair of a mistake and not as farming.[^bones]
- Each option with a mechanical gain needs an exploit test. A body that gives gear is a subject for a greed test.[^bones]
- The rule of the tradition, as the note states it: "emotionally hot, mechanically cold".[^bones]
- The decision in evolving-rpg has four parts.[^bones]
  1. To find the body always gives a line of text.
  2. The body gives information, never stats: the map that the dead adventurer saw joins the map of the player.
  3. The rule language has the condition `bodyHere`, so each world can ratify its own meaning for its dead.[^vocabulary]
  4. One time, on the last floor, each body on that floor raises an echo with the current strength of the player. This cannot be farmed.
- Bodies give no loot at all. The note says that NetHack needed the curse tax because it chose bodies with loot.[^bones]

# Where we used it

- [evolving-rpg](/experiments/evolving-rpg.md): the body of an earlier run stays in the same world, because the same seed builds the same floors.[^bones]

# Ideas for Amendment 3D

World 2 of Amendment 3D has the exit ending only. A change can add an ending such as a death, and the exit ending must stay.

1. A player can propose that each run leaves a trace at the place where it ended or where the adventurer stayed longest: a chalk mark, a dropped lantern, footprints.
2. A trace must give information and not power: it shows a path or a danger that the earlier adventurer met.
3. A player can propose a ghost that walks the path of the last run. The ghost must not block the way to the entrance.
4. A player can propose a scar: a part of the world that an earlier run damaged and that heals over some worlds.
5. If a change adds a thing that the adventurer can lose, the recovery must be short and must have a risk. Do not make it a walk with no decision.
6. World 2 of Amendment 3D added the field journal of an earlier visitor. This is already a trace of this kind. A later change can add entries from real runs.

[^bones]: evolving-rpg/docs/design/BONES.md
[^vocabulary]: evolving-rpg/docs/design/VOCABULARY.md
