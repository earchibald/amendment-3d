---
type: Lore
title: Orla Venn
description: The mapmaker who went into the stone room one month before the first run and did not come out.
tags: [lore, character, mystery]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T04:20:00Z }
sources:
  - { id: notes4, resource: amendment-3d/worlds/4/notes.json }
  - { id: core4, resource: amendment-3d/worlds/4/core.js }
canon_since: world 2
---

# Canon

- Orla Venn is a mapmaker.[^notes4]
- The adventurer is her apprentice.[^notes4]
- She went into the stone room one month ago to map it. She did not come out.[^notes4]
- Her field journal lies open on a lectern in the middle of the room.[^notes4]
- The aim that the game shows at the start of a run is: "Find out what happened to Orla Venn."[^core4]
- A page that is torn from the journal lies on the floor in the north-east corner of the room (world 4).[^notes4]

## The last page of the journal

The page says these things:[^core4]

- She counted 8 paces from east to west and 6 from south to north.
- The room was not empty when she arrived. She saw this only when she measured the north wall.
- The north wall was not a wall. It was a door.
- She expects that her apprentice will come to look for her.
- The page stops in the middle of a sentence: the door opens only when...

The text of the page is temporary (default D9 of world 4). Claude Code wrote it from an outline. The final text must come from Antigravity (Gemini). The facts in this list come from the outline and stay.

## The torn page

Since world 4, the torn page says these words, in her voice:[^core4]

> Stand at the book. Look east, then west, then north. Hold each look for a breath. The wall will hear you.

- The words come from the change text of the player (change 4). They are final.
- The page is true: the three looks open the north wall. See [the stone room](/lore/the-stone-room.md).
- Thus Orla Venn knew how to open the wall. The torn page completes the sentence that the last page starts.

# Open questions

- What was in the room when she arrived?
- Where is Orla Venn now? Is she alive? The dark passage behind the wall is empty.
- Did she go through the wall? The slab is up at the start of each run.
- Why did she write a last page, and why does it stop?
- Who tore the page from the journal, and why does it lie in the corner?
- What does "The wall will hear you" mean? Who or what hears?
- Who sent her, and who knows that the apprentice is here?

# Answered questions

| Question | Answer | Since |
|---|---|---|
| What opens the north wall? | Three looks from the lectern: east, then west, then north. Each look stays for 1.5 seconds. | world 4 |

# A change must not contradict

- She is a mapmaker, so her things are instruments, measures and maps. The compass of world 3 agrees with this. The puzzle of world 4 uses the compass.
- Until the slab sinks, the north wall looks like a usual wall with a carved eye. A change must not say that it was always a visible door.
- The run has no winner and no loser. To find her is not a win condition.

[^notes4]: `worlds/4/notes.json`, summary and features W7 to W13.
[^core4]: `worlds/4/core.js`, the constants `JOURNAL`, `TORN_PAGE` and `MAP.intro`.
