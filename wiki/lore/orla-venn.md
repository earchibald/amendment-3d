---
type: Lore
title: Orla Venn
description: The mapmaker who went into the stone room one month before the first run and did not come out.
tags: [lore, character, mystery]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T06:30:00Z }
sources:
  - { id: notes4, resource: amendment-3d/worlds/4/notes.json }
  - { id: core4, resource: amendment-3d/worlds/4/core.js }
canon_since: world 2
---

# Canon

| Fact | Since |
|---|---|
| Orla Venn is a mapmaker.[^notes4] | world 2 |
| The adventurer is her apprentice.[^notes4] | world 2 |
| She went into the stone room one month ago to map it. She did not come out.[^notes4] | world 2 |
| Her field journal lies open on a lectern in the middle of the room.[^notes4] | world 2 |
| The game shows this aim at the start of a run: "Find out what happened to Orla Venn."[^core4] | world 2 |
| A page that was torn from the journal lies on the floor in the north-east corner.[^notes4] | world 4 |

## The last page of the journal (on the lectern)

The page says these things:[^core4]

- She counted 8 paces from east to west and 6 from south to north.
- The room was not empty when she arrived. She saw this only when she measured the north wall.
- The north wall was not a wall. It was a door.
- She expects that her apprentice will come to look for her.
- The page stops in the middle of a sentence: the door opens only when...

The text of this page is temporary (default D9). Claude Code wrote it from an outline. The final text must come from Antigravity (Gemini). The facts in this list come from the outline and stay.

## The torn page (north-east corner)

The full text is: "Stand at the book. Look east, then west, then north. Hold each look for a breath. The wall will hear you."[^core4]

- The torn page gives the rest of the sentence that the last page stops at.
- The words are final. They come from the change text of the player (default D9).
- "The wall will hear you" is her wording. See [the three sightings](/lore/the-three-sightings.md).

# Open questions

- What was in the room when she arrived?
- Where is Orla Venn now? Is she alive? She knew how to open the wall, so she possibly went through it.
- Who tore the page out, and why does it lie in the corner?
- Why does she say that the wall "hears", when the eyes react to a look?
- Who sent her, and who knows that the apprentice is here?

# Answered questions

| Question | Answer | World |
|---|---|---|
| What opens the north wall? | Three looks from the lectern: east, then west, then north. | 4 |

# A change must not contradict

- She is a mapmaker, so her things are instruments, measures and maps. The compass agrees with this, and the puzzle uses compass directions.
- The words of the torn page are final.
- The run has no winner and no loser. To find her is not a win condition.

[^notes4]: `worlds/4/notes.json`, summary, features W7 to W13 and default D9.
[^core4]: `worlds/4/core.js`, the constants `JOURNAL`, `TORN_PAGE` and `MAP.intro`.
