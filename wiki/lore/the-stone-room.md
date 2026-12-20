---
type: Lore
title: The stone room
description: The one room of the world, with its entrance, torches, lectern, three stone eyes and the north wall that opens to a dark passage.
tags: [lore, place]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T04:20:00Z }
sources:
  - { id: notes4, resource: amendment-3d/worlds/4/notes.json }
  - { id: core4, resource: amendment-3d/worlds/4/core.js }
canon_since: world 1
---

# Canon

| Fact | Since |
|---|---|
| The world is one stone room, 8 m wide, 6 m long and 3 m high.[^notes4] | world 1 |
| The entrance is a doorway in the south wall. A passage of 3 m goes from it to the daylight.[^notes4] | world 1 |
| A run starts just inside the doorway. The adventurer looks north, into the room.[^notes4] | world 1 |
| Two torches light the room, one on the east wall and one on the west wall.[^notes4] | world 1 |
| A stone lectern, 1.1 m high, stands in the middle. An open book lies on it, below a small warm light.[^notes4] | world 2 |
| The book is the field journal of [Orla Venn](/lore/orla-venn.md).[^notes4] | world 2 |
| The adventurer has a compass. It shows the direction of the look.[^notes4] | world 3 |
| A stone eye is carved in the middle of the east wall, the west wall and the north wall, at a height of 1.6 m. Each eye is closed at the start of a run.[^notes4] | world 4 |
| Each torch is in the middle of its wall, above the eye.[^notes4] | world 4 |
| A torn page of the journal lies in the north-east corner, below a small warm glow.[^notes4] | world 4 |
| The room answers to looks. A look of 1.5 seconds from the lectern opens an eye: east, then west, then north. An open eye glows orange.[^core4] | world 4 |
| A wrong look of the three, or a distance of more than 2 m from the lectern, closes the eyes.[^core4] | world 4 |
| When the north eye opens, a slab in the middle of the north wall sinks into the floor. The slab is 1.2 m wide and 2.2 m high. The north eye is on it.[^notes4] | world 4 |
| Behind the slab is a dark passage, 1.2 m wide and 4 m long. It goes north and ends at a plain wall.[^notes4] | world 4 |
| The slab is up and the eyes are closed at the start of each run.[^core4] | world 4 |
| No thing other than the adventurer is in the room or in the dark passage (default D8).[^notes4] | world 2 |

The paces of the journal agree with the room: 8 from east to west, 6 from south to north. Thus one pace of Orla Venn is 1 m.

# Open questions

- What is behind the plain wall at the end of the dark passage?
- Who carved the eyes, and what do they see or hear?
- Why is no eye on the south wall?
- Who closes the slab and the eyes after each visit?
- Who built the room, and for what?
- Who put the torches there, and who keeps them alight?
- What is outside the entrance, other than daylight?

# Answered questions

| Question | Answer | Since |
|---|---|---|
| What is behind the north wall? | A dark passage of 4 m that ends at a plain wall. | world 4 |

# A change must not contradict

- The entrance stays in the world, and the adventurer can always get to it. This is a fixed point of the game.
- North is the wall opposite the entrance. The compass, the journal and the torn page use the same directions.
- The order of the three sightings is east, west, north. The torn page gives it.
- The dark passage has no lamp and ends at a plain wall in world 4. A change can put a thing there.

[^notes4]: `worlds/4/notes.json`, features W1 to W18 and defaults D1 to D21.
[^core4]: `worlds/4/core.js`, `MAP` and the function `sightings`.
