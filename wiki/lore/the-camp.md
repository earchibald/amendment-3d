---
type: Lore
title: The camp of Orla Venn
description: The stair behind the east archway of the Survey Gallery, and the low room at its foot with a dish of coal, a bedroll, a satchel with a flint and steel, a tally of 26 coal strokes, two chalk drawings and a way into the dark.
tags: [lore, place, coal, mapmaker]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-19T22:00:00Z }
sources:
  - { id: notes22, resource: amendment-3d/worlds/22/notes.json }
  - { id: core22, resource: amendment-3d/worlds/22/core.js }
  - { id: notes23, resource: amendment-3d/worlds/23/notes.json }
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
- A grey bedroll lies at the north wall, with a rolled end at its west end. A brown leather satchel stands at its east end. Its open flap lies on the floor in front of it.[^notes22]
- The room has no words.

## The flint and steel

- Since world 23, a dark steel striker and a pale flint lie on the flap of the satchel.[^notes23]
- With the unlit lantern in the hand, the adventurer lights it there: "F: Light the lantern". Two scrapes, six sparks, and then the flame.[^notes23]
- With no lantern, "F: Strike the flint" gives sparks and a short flash. In the flash, the chalk of the camp shows weakly and fades. It is a hint to bring the lantern.[^notes23]
- The lantern stays lit in the camp, on the stair and in the two ways. The floor of the gallery blows it out, as before.[^notes23]

## The chalk of the camp

- While the adventurer carries the lit lantern in the camp, two chalk drawings show. They have no words.[^notes23]
- On the south wall, before the first stroke of the tally, is one closed eye: an arc with five lashes. The improvement text gives its meaning: each stroke is one sleep.[^notes23]
- On the north wall, above the bedroll, is a plan of the camp, with the stair as five lines and the dish as a circle. Her dashes come down the stair, go around the dish and go out through the east archway. Behind it, the way on the plan turns north, and the dashes end at three wavy lines: the sign of the shaft, as on the plug and on her map.[^notes23]
- The plan has no arrow, and no line closes the way. No dashes come back.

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
| The flint and steel, the two texts for F, the closed eye, the plan and its way to the sign of the shaft | Improvement 2 of the autonomous improvement. Claude gave the idea, and the advisors ranked it first. No player wrote it. |
| The flat flap, the time of the sparks, the lengths on the plan | Claude Code (defaults D143 to D151) |

# Readings of the session that wrote this page (not canon)

- The tally has 26 strokes, and the journal says that she went in one month ago. Since world 23, the closed eye says that a stroke is a sleep. Thus she slept here 26 times, and then the count stops.
- She had a flint, and she wrote the tally in coal. Possibly she wanted to see the count when she woke, before she made a flame.
- The plan sends the way behind the east archway north, to the sign of the shaft. The shaft is "deep", and the camp is 1 m below the gallery. Possibly the way goes down to the shaft from below, past the plug that she did not break.
- The lump of coal lies below the last stroke. Possibly she put it down after that stroke and did not come back to make the next one.
- She wrote the tally in coal, not in chalk. Her lamp dies in the gallery, so chalk has no light here. Coal needs no lamp.
- The flap of the satchel is open, and the bedroll is in its place. She did not pack the camp.

# Open questions

- Why does the tally stop at 26?
- What more was in the satchel?
- What is at the end of the way that her plan shows: the shaft itself, or a different thing with the same sign?
- Why did she leave her flint and steel, and her lantern, when she went into the dark?

# A change must not contradict

- The tally has 26 strokes and no words. A change does not add a stroke without a reason in the story.
- The camp has no torch. A carried lantern is not lit when the adventurer comes there: the gallery is the only way in, and it blows the lantern out. Only the flint lights it below.
- The chalk of the camp has no words, and only the lit lantern shows it. The dashes on the plan go one way: to the east archway, north, and to the sign of the shaft.
- A change that builds the place behind the east archway must agree with the plan, or must say why the plan is wrong.
- The Listener cannot come to the stair or to the camp.
- A change that builds the place behind the east archway of the camp removes the undefined area there.

[^notes22]: `worlds/22/notes.json`, features W69 to W74 and defaults D133 to D142.
[^notes23]: `worlds/23/notes.json`, features W75 to W81 and defaults D143 to D151.
[^core22]: `worlds/22/core.js`, `MAP.texts` (the entry `tally`), `MAP.props` (the entry `coal-bit`) and the function `tallyOf`.
