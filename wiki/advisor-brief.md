---
type: Brief
title: Advisor brief
description: The short digest for an advisor: the game, the canon, the limits, and the strongest lessons from the owner's earlier games.
tags: [advisors, digest]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T08:00:00Z }
---

# The game in six lines

- Amendment 3D is a first-person 3D world in a web browser. W, A, S and D move the adventurer.
- After each run, the player proposes one change. Claude Code builds it as a new world.
- Fixed point 1: first person, with W, A, S and D. Q turns 90 degrees to the left, and E turns 90 degrees to the right. F is "use": read, take, leave. A text such as "F: Read" shows when F has an effect.
- Fixed point 2: the world has an entrance. The run ends there when the player confirms with F, with no winner and no loser. Each exit asks first, and an undefined area (a way into a place that no change has built) is an exit too.
- Fixed point 3: the adventurer can always get to the entrance.
- The world now (world 18): an entrance passage that ends at a door frame with daylight; a stone room with a journal, a torn page, three stone eyes that open a slab, and a pressure plate; a dark passage; the Listening Chamber with a lantern to carry and one adversary, the Listener; the Draught Room with two pits, a shelf, three pedestals and a door in its east wall; the Survey Gallery behind that door, with a draught, a survey table, a sealed shaft to the north and an archway to an undefined area in the east; a compass on the screen. Three endings exist: the entrance, the Listener reaches the adventurer, and the adventurer goes into the dark.

# The canon in six lines

- The adventurer is the apprentice of the mapmaker [Orla Venn](/lore/orla-venn.md).
- She went into [the stone room](/lore/the-stone-room.md) one month ago to map it, and she did not come out.
- Her journal says that the room was not empty, and that the north wall is a door.
- A torn page gives the method: stand at the book, and look east, then west, then north. See [the three sightings](/lore/the-three-sightings.md).
- Then three stone eyes open, and a slab in the north wall sinks. A dark passage goes to [the Listening Chamber](/lore/the-listening-chamber.md), with her lantern and her chalk words: "It walks when you do not look." The lantern is a brass lamp with a flame, and an open eye is rubbed into the soot of one pane. A chalk eye and arrow beside the words point to the Listener.
- The Listener, a stone figure with one eye, wakes when the adventurer takes the lantern. It stands still only while the adventurer sees its eye: the eye is in the picture on the screen, and no wall hides it. It waits 0.25 seconds after it wakes. At other times, it walks at 6 m/s and ends the run at 0.8 m. A stone plate in the first room locks it for the rest of the run, and then a slab opens to [the Draught Room](/lore/the-draught-room.md).
- In the Draught Room, her chalk says: "Lamp-light shows the chalk; only the dark shows the coal." The lantern shows chalk marks around two pits. With the lantern on a shelf, coal glows on the one pedestal that opens the door, and on the rims of the pits. A small chalk lantern is drawn above the shelf, with no arrow and no words.
- In [the Survey Gallery](/lore/the-survey-gallery.md), a draught blows a carried lantern out, and a torch in the first room lights it again. Her survey sheet says: the draught comes from a deep shaft to the north, she will break its seal "tomorrow", and she will unbar "the south service door back to the entry hall". The seal is whole, and no world has that door yet.
- Open: where she is, why the Listener wakes, who made the plate, what is in the shaft, where the south service door is, and what is behind the east archway of the gallery (an undefined area now).
- The places: the first room is in the south. The Listening Chamber is 4 m north of it. The Draught Room is east of the chamber, and the Survey Gallery is east of the Draught Room. The south-west corner of the gallery is 8.6 m east of the east wall of the first room and 2.8 m north of its north wall. A way from that corner to the east wall of the first room is about 16 m long.

# Limits of a change

- One change is one thing. Give sizes and positions in metres.
- No image, sound or model files. Canvas textures, made sounds, three.js only.
- Since world 17, a lamp makes shadows, a dark place is dim and not black, and the view adapts to the dark. A change can use a shadow or a lamp as a signal.
- The implementor cannot see the view. Simple geometry has the best result.
- A bot must still be able to leave through the entrance.
- No state stays between runs unless the change also asks for a change to the server.
- More: [what a change can do](/implementation/what-a-change-can-do.md).

# What the owner's earlier games teach

| No. | Lesson | Read more |
|---|---|---|
| 1 | A world with no stakes is a screensaver. With no winner, the stake is what the player learns and carries out. | [stakes](/topics/stakes-rewards-and-pacing.md) |
| 2 | If only the goal pays, the player ignores the world. Make the room pay for a look. | [stakes](/topics/stakes-rewards-and-pacing.md) |
| 3 | Lore belongs in found things with a reason, not in menus. | [lore](/topics/lore-and-history-in-the-world.md) |
| 4 | A signal must be a band or a direction, never the answer. A number that changes each step solves the game. | [signals](/topics/signals-light-and-instruments.md) |
| 5 | Light is the reveal in 3D. Dark with a lamp is the strongest tool. | [signals](/topics/signals-light-and-instruments.md) |
| 6 | A puzzle has one reading, is hard in "what" and not in "where", and knowledge is the best key. | [puzzles](/topics/puzzles-doors-and-riddles.md) |
| 7 | Danger follows a rule that the player can learn, and it shows before it hits. | [danger](/topics/danger-and-creatures.md) |
| 8 | Add one element at a time: first the thing to see, then its mechanic. Danger comes after there is something worth a risk. | [a world that changes](/topics/a-world-that-changes.md) |
| 9 | Change, twist and remove as often as you add. Too many names and rules overwhelm. | [a world that changes](/topics/a-world-that-changes.md) |
| 10 | A change that a run never meets is a dead change. Put it where a walk through the room finds it. | [tests](/topics/tests-and-playtests.md) |
| 11 | Each action must answer, also a refused one. Silence is the worst answer. | [signals](/topics/signals-light-and-instruments.md) |
| 12 | Loops are better than dead ends, and each space must promise something. | [generation](/topics/generation-and-reachability.md) |

# The style in six lines

The full rules are in the [design guide](/design/design-guide.md).

- The builders carve: a dark cut with a light edge, no colour. Chalk is the hand of Orla Venn only. Her words are final.
- The eye is the one motif. Closed is asleep, orange is the room that answers, pale blue is the Listener awake, amber is the Listener held.
- Blue-green is coal only. It glows only in the dark.
- Light is warm and has a source. A dark room is dim, not black.
- A hint is a thing in the world with no words and no arrow at the answer. A text for a key has the form "F: Read".
- The sizes that repeat: wall 0.3 m, height 3 m, passage 1.2 m, opening 1.2 m by 2.2 m, eye at 1.6 m, range 1.5 m.

# The taste of the owner

- The game library leans to puzzle, adventure and role-playing games. The frequent tags are story-rich, atmospheric, puzzle and exploration.
- Much play time went to Portal 2, Blue Prince, The Talos Principle, The Witness and Outer Wilds. The library has the grid crawlers Legend of Grimrock 1 and 2.
- The owner prefers restraint in effects: no screen shake, few callouts.
- The owner wants visual hints with no words, and not explicit guidance. An arrow that points at the answer is too explicit (owner, about world 13).
- Source: [owner-game-taste](/references/owner-game-taste.md). It rests on ownership and play time only. More: [the taste of the owner](/design/taste.md).

# The nearest earlier projects

- [maze-solver](/experiments/maze-solver.md): a first-person dungeon in text, with oil, chalk and draughts.
- [s1-battle](/experiments/s1-battle.md): holds a first-person descent in three.js, with lamp, fog and door tells.
- [amendment](/experiments/amendment.md): the sibling. 39 games of amendments show what players ask for.
- [ambition](/experiments/ambition.md) and [hamlet](/experiments/hamlet.md): worlds with history, and what tests missed.
- [urr-riddles-and-quests](/references/urr-riddles-and-quests.md): fair generated riddles.

# A good suggestion

1. It is one thing, and it fits the room and the canon.
2. It says what the player sees, hears and can do, with numbers.
3. It answers or adds one open question of the lore.
4. It keeps the three fixed points.
5. It says what the player looks at in the next run to confirm it.
