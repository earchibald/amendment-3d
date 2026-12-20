---
type: Lore
title: The camp of Orla Venn
description: The stair behind the east archway of the Survey Gallery, and the low room at its foot with a dish of coal, a bedroll, a satchel, a tally of 26 coal strokes and a way into the dark.
tags: [lore, place, coal, mapmaker]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-19T22:00:00Z }
sources:
  - { id: notes22, resource: amendment-3d/worlds/22/notes.json }
  - { id: core22, resource: amendment-3d/worlds/22/core.js }
canon_since: world 22
---

# Canon

## The stair

- Behind the east archway of [the Survey Gallery](/lore/the-survey-gallery.md), the way goes 1.2 m east. Then five stone steps go down to the east. Each step is 0.3 m long and 0.2 m lower than the one before.[^notes22]
- The stair ends 1 m below the floor of the gallery. It has no lamp. The wind hum of the gallery plays there.[^notes22]
- This is the stair of the chalk map of [Orla Venn](/lore/orla-venn.md): her dashes end on it.
- No text shows in the way or on the stair. The adventurer walks up and down with no key.

## The room

- At the foot of the stair is a room of dark stone: 4 m from west to east, 3 m from north to south and 2.5 m high. The stair meets the middle of its west wall. The room has no torch.[^notes22]
- A brass dish with a lump of coal stands on the floor in the middle. It is the same dish as on the survey table. It glows blue-green, and it is the only lamp of the room.[^notes22]
- A grey bedroll lies at the north wall, with a rolled end at its west end. A brown leather satchel with an open flap stands at its east end.[^notes22]
- No thing in the room has a text. The room has no words.

## The tally

- On the south wall, 1.3 m above the floor, is a tally in coal that glows blue-green: 26 strokes of an unsteady hand, in five groups of five and one more stroke.[^core22]
- A small lump of coal lies on the floor below the last stroke.[^core22]
- The tally has no words and no number.

## The way on

- In the middle of the east wall is an open dark archway, 1.2 m wide and 2.2 m high. It goes 1.2 m east to an undefined area: no change has built the place behind it. The run ends there with "You went into the dark."[^notes22]
- This is the one undefined area of the world since world 22.

# Where the text comes from

| Part | Source |
|---|---|
| The stair, the room, the three things, the tally, the small lump, the east archway | Improvement 1 of the autonomous improvement. Claude gave the idea, and three advisors ranked it first. No player wrote it. |
| The places of the things, the roofs, the rule for the glow of the tally | Claude Code (defaults D133 to D142) |

# Readings of the session that wrote this page (not canon)

- The tally has 26 strokes, and the journal says that she went in one month ago. Possibly each stroke is a day, and she counted her days here. The world does not say what a stroke is.
- The lump of coal lies below the last stroke. Possibly she put it down after that stroke and did not come back to make the next one.
- She wrote the tally in coal, not in chalk. Her lamp dies in the gallery, so chalk has no light here. Coal needs no lamp.
- The flap of the satchel is open, and the bedroll is in its place. She did not pack the camp.

# Open questions

- What does a stroke count: a day, a sleep, or a different thing?
- Why does the tally stop at 26?
- What was in the satchel?
- Where does the east archway go, and did she go through it?

# A change must not contradict

- The tally has 26 strokes and no words. A change does not add a stroke without a reason in the story.
- The camp has no torch, and a carried lantern is not lit there: the gallery is the only way in, and it blows the lantern out.
- The Listener cannot come to the stair or to the camp.
- A change that builds the place behind the east archway of the camp removes the undefined area there.

[^notes22]: `worlds/22/notes.json`, features W69 to W74 and defaults D133 to D142.
[^core22]: `worlds/22/core.js`, `MAP.texts` (the entry `tally`), `MAP.props` (the entry `coal-bit`) and the function `tallyOf`.
