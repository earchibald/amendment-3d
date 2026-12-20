---
type: Lore
title: Orla Venn
description: The mapmaker who went into the stone room one month before the first run and did not come out.
tags: [lore, character, mystery]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T04:20:00Z }
sources:
  - { id: notes3, resource: amendment-3d/worlds/3/notes.json }
  - { id: core3, resource: amendment-3d/worlds/3/core.js }
canon_since: world 2
---

# Canon

- Orla Venn is a mapmaker.[^notes3]
- The adventurer is her apprentice.[^notes3]
- She went into the stone room one month ago to map it. She did not come out.[^notes3]
- Her field journal lies open on a lectern in the middle of the room.[^notes3]
- The aim that the game shows at the start of a run is: "Find out what happened to Orla Venn."[^core3]

## The last page of the journal

The page says these things:[^core3]

- She counted 8 paces from east to west and 6 from south to north.
- The room was not empty when she arrived. She saw this only when she measured the north wall.
- The north wall was not a wall. It was a door.
- She expects that her apprentice will come to look for her.
- The page stops in the middle of a sentence: the door opens only when...

The text of the page is temporary (default D9 of world 3). Claude Code wrote it from an outline. The final text must come from Antigravity (Gemini). The facts in this list come from the outline and stay.

# Open questions

- What was in the room when she arrived?
- What opens the north wall?
- Where is Orla Venn now? Is she alive?
- Why did she write a last page, and why does it stop?
- Who sent her, and who knows that the apprentice is here?

# A change must not contradict

- She is a mapmaker, so her things are instruments, measures and maps. The compass of world 3 agrees with this.
- The north wall looks like a usual wall in world 3 (default D8). A change can make it open. A change must not say that it was always a visible door.
- The run has no winner and no loser. To find her is not a win condition.

[^notes3]: `worlds/3/notes.json`, summary and features W7 to W11.
[^core3]: `worlds/3/core.js`, the constants `JOURNAL` and `MAP.intro`.
