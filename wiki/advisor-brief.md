---
type: Brief
title: Advisor brief
description: The short digest for an advisor: the game, the canon, the limits, and the strongest lessons from the owner's earlier games.
tags: [advisors, digest]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T18:00:00Z }
---

# The game in six lines

- Amendment 3D is a first-person 3D world in a web browser. After each run, the player proposes one change, and Claude Code builds it.
- Fixed point 1: first person, with W, A, S, D, Q and E. F is "use": a text such as "F: Read" shows when it has an effect.
- Fixed point 2: the world has an entrance. The run ends there when the player confirms with F, with no winner and no loser.
- Fixed point 3: the adventurer can always get to the entrance.
- The footsteps of the adventurer tell the kind of place: an echo in a room, tight in a narrow way, dry in the exit.
- After a run that ends at the exit, the end screen shows a field sheet: a plan in ink of the floors that the player walked. A catch gives no sheet.

# The canon in six lines

- The adventurer is the apprentice of the mapmaker [Orla Venn](/lore/orla-venn.md). She went in one month ago and did not come out.
- [The stone room](/lore/the-stone-room.md), at the entrance: a torn page with the method for the north wall: look east, west, north. The lid of a wall eye lifts while the look holds, and a wrong look gets a tick. A plate in its floor can lock the Listener and open the way east; the eye on the plate opens as the Listener comes near. Her chalk there shows how. In the entrance passage, a tally of the builders has one stroke; a second is cut 2 seconds after each start, and struck out in the exit: a whole stroke is a person inside.
- [The Listening Chamber](/lore/the-listening-chamber.md), north: her lantern, and her chalk words "It walks when you do not look." The lantern stands on a small plate with a carved eye: at the take the plate rises, and 2 seconds later the Listener, with one eye, wakes. It walks only while the adventurer does not see its eye, and its touch ends the run. Its steps have a direction: the ear of its side, dull behind, quiet behind a wall. Its open eye is a weak lamp with shadows: pale blue, or amber while the plate holds it. Twelve strokes are cut into its back. Under its first place is a listening bore of the builders: there the player can hear soft steps and a scratch of coal from below.
- [The Draught Room](/lore/the-draught-room.md), east: her chalk words "Lamp-light shows the chalk; only the dark shows the coal." With the lantern on a shelf, coal shows the pits and the latch of the east door.
- [The Survey Gallery](/lore/the-survey-gallery.md), east again: a draught blows the lantern out. Within 4 m of the gallery, the flame leans away from it and flutters. Her survey sheet: she will break the seal of a deep shaft "tomorrow". She only drilled a bore in its plug. A service passage with her chalk map goes back to the stone room: a loop. Its barred door rattles when the player tries it from the stone room.
- [Her camp](/lore/the-camp.md), below the gallery: a tally of 26 coal strokes, one for each sleep (the player can add one), and her flint, which lights the lantern.
- [The Shaft Head](/lore/the-shaft-head.md), behind the camp: her rope goes down a shaft. Two pulls get two jerks from below, and hauls then bring up her note: "I am alive. The rope took me down and will not take me up... Do not climb... Something below counts for me. Tell them I am mapping."
- Her chalk can go down, and her sheet comes up: a round room below. The lit lantern can go down to her, and it does not come back. Its light shows a tally of straight cuts in the shaft, not from her hand; one stroke is cut as it passes. Then the plate lets the Listener go: it hunts again, in the stone room only. At the low tone, the two torches there die: the last crossing is dim, with its blue eye as the lamp.
- Her last sheet then comes up: twelve plinths, eleven Listeners asleep, the north plinth empty. Her theodolite in the gallery looks down the bore: with the lantern below, its glass shows two sleepers on plinths with six and seven cut strokes, her lamp, and a chalk eye that looks up. It does not show her: after the last sheet, only a shadow passes the lamp, one time, with a step.
- Open: who cuts the tallies, what a stroke counts, who "them" are, why the Listener wakes, why the plate lets it go. No world shows the round room.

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
