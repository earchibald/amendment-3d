---
type: Lore
title: The Listening Chamber
description: The second room, at the end of the dark passage, with the lantern of Orla Venn, her chalk words, and the Listener, the first adversary.
tags: [lore, place, adversary, lantern]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T08:00:00Z }
sources:
  - { id: notes5, resource: amendment-3d/worlds/5/notes.json }
  - { id: core5, resource: amendment-3d/worlds/5/core.js }
  - { id: notes7, resource: amendment-3d/worlds/7/notes.json }
  - { id: notes8, resource: amendment-3d/worlds/8/notes.json }
  - { id: notes9, resource: amendment-3d/worlds/9/notes.json }
  - { id: notes12, resource: amendment-3d/worlds/12/notes.json }
  - { id: notes18, resource: amendment-3d/worlds/18/notes.json }
canon_since: world 5
---

# Canon

## The chamber

- The dark passage behind the slab opens into the Listening Chamber. The chamber is 6 m wide, 5 m long and 3 m high.[^notes5]
- The passage meets the middle of its south wall. The chamber has no torch. It is as dark as the passage.[^notes5]

## The lantern and the chalk words

- The lantern of [Orla Venn](/lore/orla-venn.md) stands on the floor at the middle of the north wall, 0.5 m from the wall. Its warm light reaches 3 m.[^notes5]
- Since world 18, the lantern is a brass lamp, 0.2 m wide and 0.24 m high: a base, four posts, a pyramid roof, a wire ring and four glass panes, with a flame in the middle. One pane has dark soot, and a finger rubbed an open eye into the soot. It has no words. That pane looks into the room.[^notes18]
- The posts of the lantern make four shadow bands on the floor and the walls. In the hand, the lantern hangs at the right side, and the bands sway as the adventurer walks.[^notes18]
- Chalk words in her hand are on the north wall above it: "It walks when you do not look. Do not turn your back. O.V."[^core5]
- Since world 8, a chalk sign is to the west of the words, at the same height: an open eye, and an arrow that points west, to the corner of the Listener. The sign has no words.[^notes8]
- The sign shows the safe look for the take: the adventurer turns to the Listener first, and then takes the lantern.[^notes8]
- The adventurer can take the lantern with the key for "use" (F from world 11). It is the first thing that the adventurer can carry. Its light then reaches 5 m around the adventurer.[^notes5]

## The Listener

- The Listener is a stone figure in the north-west corner: a box 1.7 m high with a stone ball as its head. One closed eye is carved on the head. It is the same eye as on the walls of [the stone room](/lore/the-stone-room.md).[^notes5]
- It does not move while the lantern is in its place.[^notes5]
- Two seconds after the adventurer takes the lantern, a low tone plays, and the eye opens and glows pale blue.[^notes5]
- Since world 9, it does not hunt for 0.25 seconds after its eye opens: it does not walk, and it does not end the run.[^notes9]
- Since world 7, the adventurer sees it when its eye is in the field of view: the eye is in the picture on the screen. While the adventurer sees its eye, it stands still and is silent.[^notes7]
- Since world 9, a wall hides its eye. With no line of sight, it walks, also when the adventurer looks in its direction. It walks until the adventurer sees its eye again. In worlds 5 to 8, walls did not count.[^notes9]
- In worlds 5 and 6, the rule was different: the compass pointer had to be within 30 degrees of the direction to it. Change 8 of the player removed that rule.[^notes5]
- A look at the floor or at the roof can take the eye out of the view. The eye is 1.9 m above the floor.[^notes7]
- While its eye is not in view, it walks to the adventurer at 6 m/s, with one heavy stone step each 0.5 m. This is faster than the run of the adventurer.[^notes5]
- If it is 0.8 m or less from the adventurer while its eye is not in view, the run ends: "The Listener reached you." This ending has no winner and no loser.[^core5]
- It follows through the dark passage and the stone room. It cannot go into the entrance passage.[^notes5]
- Since world 12, a stone plate in [the stone room](/lore/the-stone-room.md) can lock it. When its centre comes within 0.5 m of the centre of the plate, the plate sinks and iron bolts hold it. Its eye changes from pale blue to dim amber. It then stands still for the rest of the run: it does not walk, and it cannot end the run. It stays solid.[^notes12]
- Since world 12, the lock of the plate opens a slab in the middle of the east wall of the chamber. The slab is 1.2 m wide and 2.2 m high, and it rises into the roof. Behind it, a passage goes east to [the Draught Room](/lore/the-draught-room.md).[^notes12]
- Since world 12, the lantern can stand on a shelf in the Draught Room. It cannot go back to its first place.[^notes12]
- A new run starts with the lantern in its place and the Listener asleep in its corner.[^notes5]

# Where the rule comes from

The server cut the change text of world 5 at 1500 characters, after the words "While it is not look". No copy of the full text exists. The canon above has two sources:

| Part | Source |
|---|---|
| The chamber, the lantern, the chalk words, the figure, the take, the wake after 2 seconds, the look of 30 degrees, "stands still and is silent" | The change text of the player (an advisor wrote it) |
| The walk at 6 m/s, the step sounds, the ending at 0.8 m, the way that it follows, the safe entrance passage | Claude Code, in the terminal session that built world 5 (default D22) |
| The eye in the field of view in place of the look of 30 degrees | Change 8 of the player (world 7). Claude Code filled the gaps: defaults D37 to D40 |
| The chalk sign | Change 9 of the player asked for a hint in the message (world 8). Claude Code made the drawing: defaults D41 to D44 |
| The wait of 0.25 seconds, and the line of sight | Change 10 of the player (world 9). Claude Code filled the gaps: defaults D45 to D49 |
| The plate that locks the Listener, the amber eye, the east slab | Change 12 of the player (world 12), from a suggestion of Antigravity. Claude Code filled the gaps: defaults D58 to D61 |

A later change can replace the second part.

# Readings of the session that wrote this page (not canon)

- The name is a link to the torn page: "The wall will hear you." Possibly the eyes of the stone room and the Listener are parts of one thing.
- The pale blue of its eye is different from the orange of the wall eyes. Possibly orange is "open for you", and blue is "awake against you".
- The chalk words show that Orla Venn met the Listener and had time to write. Thus she did not take the lantern, or she took it and put it back.
- The best way out with the lantern is to walk backward and keep the eye of the Listener on the screen. The lectern is in the way. Since world 9, the Listener follows each time that a wall hides it.
- The rule of world 7 is nearer to the chalk words: "It walks when you do not look."

# Open questions

- Why does it wake when the lantern goes away? Does it guard the lantern, or does the light of the lantern hold it asleep?
- Why did Orla Venn leave her lantern? Where did she go from here without a light?
- Who rubbed the eye into the soot of the lantern, and why? It is the same open eye as in her chalk sign beside the words (world 18).
- Is the Listener the thing that was in the room when she arrived?
- What does the amber eye mean? Is the Listener asleep, held, or at rest?

# Answered questions

| Question | Answer | World |
|---|---|---|
| Does a way go on from the chamber? | Yes. A slab in the east wall opens when the plate locks the Listener. | 12 |
| What does the lantern do outside the chamber? | Its light shows the chalk marks in the Draught Room, and its absence shows the coal. | 12 |
| Can a thing other than a look stop the Listener? | Yes. The plate in the stone room locks it for the rest of the run. | 12 |

# A change must not contradict

- The words on the wall are final. The chalk sign is a drawing, and it must stay true: its arrow points to the place where the Listener sleeps.
- The Listener sleeps while the lantern is in its place, and a look stops it. A change can make the look harder, but the look must stay the defence.
- A locked Listener stays locked until the run ends. Only the plate locks it.
- The entrance passage is safe. The adventurer can always get to the entrance.
- The ending "caught" has no winner and no loser.

[^notes5]: `worlds/5/notes.json`, features W19 to W28 and defaults D22 to D30.
[^core5]: `worlds/5/core.js`, `MAP.actors`, `MAP.texts`, `MAP.objects` and `ENDINGS`.
[^notes18]: `worlds/18/notes.json`, features W20, W23, W48 and W57 and defaults D101 to D109.
[^notes12]: `worlds/12/notes.json`, features W35 to W37, W42 and defaults D26 and D58 to D61.
[^notes9]: `worlds/9/notes.json`, features W24 to W28 and defaults D39 and D45 to D49.
[^notes8]: `worlds/8/notes.json`, feature W21 and defaults D41 to D44.
[^notes7]: `worlds/7/notes.json`, features W25 to W28 and defaults D25, D29 and D37 to D40.
