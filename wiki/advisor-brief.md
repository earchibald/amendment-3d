---
type: Brief
title: Advisor brief
description: The short digest for an advisor: the game, the canon, the limits, and the strongest lessons from the owner's earlier games.
tags: [advisors, digest]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T09:00:00Z }
---

# The game in six lines

- Amendment 3D is a first-person 3D world in a web browser.
- After each run, the player proposes one change. Claude Code builds it as a new world.
- Fixed point 1: first person, with W, A, S and D. Q and E turn 90 degrees to the left and to the right. F is "use": read, take, leave. A text such as "F: Read" shows when F has an effect.
- Fixed point 2: the world has an entrance. The run ends there when the player confirms with F, with no winner and no loser. Each exit asks first, and an undefined area (a way into a place that no change has built) is an exit too.
- Fixed point 3: the adventurer can always get to the entrance.
- The world now (world 35) has an entrance with daylight, four rooms in a loop, a camp and a shaft room below, and a compass. The run has two endings: the entrance and the Listener.

# The canon in six lines

- The adventurer is the apprentice of the mapmaker [Orla Venn](/lore/orla-venn.md). She went into the stone room one month ago to map it, and she did not come out.
- [The stone room](/lore/the-stone-room.md): her journal says that the north wall is a door. The torn page gives the method: at the book, look east, west, then north. Three eyes open, and the north slab sinks.
- [The Listening Chamber](/lore/the-listening-chamber.md), north: her brass lantern, and her chalk words "It walks when you do not look." The Listener, a stone figure with one eye, wakes when the adventurer takes the lantern. It stands still only while the adventurer sees its eye. Its touch ends the run. A plate in the stone room locks it and opens a slab to the east; her chalk there shows the method. A held Listener does not turn: its back has a cut tally of twelve strokes.
- [The Draught Room](/lore/the-draught-room.md), east of the chamber: pits, a shelf, pedestals, and her chalk words "Lamp-light shows the chalk; only the dark shows the coal." With the lantern on the shelf, coal shows the pits and the pedestal that opens the east door.
- [The Survey Gallery](/lore/the-survey-gallery.md), east of it: a draught blows a carried lantern out, and a torch lights it again. Her survey sheet says: the draught comes from a deep shaft to the north, and she will break its seal "tomorrow". The plug is whole, apart from a small bore that she drilled.
- A service passage goes from the gallery to a barred door of the stone room: with the bar up, the rooms are a loop. There, the lit lantern shows her chalk map: its dashes end on a stair behind the gallery.
- [Her camp](/lore/the-camp.md) is at the foot of that stair: a coal dish, a bedroll, and a tally of 26 coal strokes (the player can add one). Her flint lights the lantern there. Her chalk there: a closed eye at the tally (a stroke is a sleep), and a plan with dashes to the shaft.
- [The Shaft Head](/lore/the-shaft-head.md) is at the end of that way: a shaft, and her rope into it. Her chalk there: a ring, a rope, two strokes, and an open eye at the foot. Two pulls get two jerks from below, and four hauls then bring up her note in coal: "I am alive. The rope took me down and will not take me up... Do not climb... Something below counts for me. Tell them I am mapping."
- The player can send her chalk down in the tube. She sends back a sheet: a round room below, a ring of twelve eyes with the north one open, and four exactly straight strokes that are not from her hand.
- After the sheet, the player can lower the lit lantern on the rope. It does not come back. Its light shows a tally cut into the shaft, 32 rows, ending in those four strokes. As it passes, a fifth is cut. Then the plate lets the Listener go: it hunts again, in the stone room only. A catch then loses her word.
- If the player waits at the shaft, the rope brings up her last sheet: twelve plinths in the round room, eleven Listeners asleep on them, and the north plinth empty.
- Her theodolite in the gallery points down the bore, and the player can turn its glass. After the lantern is below, it shows two plinths with sleepers, with six and seven cut strokes, and her lamp, her empty bedroll and a chalk eye with two strokes. It does not show her.
- Open: who cuts the tallies and what a stroke counts, who "them" are, why the Listener wakes, and why the plate lets it go. No world shows the round room as a whole.

# Limits of a change

- One change is one thing. Give sizes and positions in metres.
- No image, sound or model files. Canvas textures, made sounds, three.js only.
- A lamp makes shadows, a bright thing has a weak bloom, and the view adapts to the dark. A change can use a shadow or a lamp as a signal.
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
