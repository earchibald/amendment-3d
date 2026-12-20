---
type: Design
title: Text in the world and in the HUD
description: The prompts, the parchment panel, the compass, the start line and the fonts, with the rules for the wording of a text.
tags: [design, text, hud, fonts]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T20:00:00Z }
sources:
  - { id: view18, resource: amendment-3d/worlds/18/view.js }
  - { id: core18, resource: amendment-3d/worlds/18/core.js }
  - { id: shell, resource: amendment-3d/public/shell.css }
  - { id: guide, resource: amendment-3d/CLAUDE.md }
---

![The wireframe of the view during a run](/design/images/hud-wireframe.svg)

# Two voices

| Voice | Where | Style |
|---|---|---|
| The game | The prompts, the hints, the endings, the World tab, the shell | Simplified Technical English: one idea in each sentence, active voice, short. |
| Orla Venn | The journal, the torn page, the survey sheet, the chalk words, the note in coal (world 25) | Her own words, in the first person. Short lines. A text ends with "O.V." or stops in the middle of a sentence. |

The game never speaks in the world. A wall, a page or a sign in the world has only the voice of Orla Venn, or no words.

# The prompt

- A prompt shows when a key has an effect. It has the form "key, colon, verb, object": "F: Read", "F: Take the lantern", "F: Leave the dungeon".[^core18]
- The key is F since world 11. Each prompt starts with "F:".
- The verb is an instruction with a capital letter. The prompt has no full stop.
- With no prompt, F does nothing.
- The prompt is a pill, 96 points above the bottom of the view, in the middle, with a weight of 600.[^view18]
- An object in range wins over an exit. Thus one prompt shows at a time.

| Prompt | Where |
|---|---|
| F: Read | The journal, the torn page, the survey sheet, and the note in the tube after the first read |
| F: Take the lantern | The lantern on the floor or on the shelf |
| F: Set down lantern | The shelf, with the lantern in the hand |
| F: Press | A pedestal |
| F: Lift bar | The bar of the service door, from the passage only (world 20) |
| F: Light the lantern | The flint in the camp, with the unlit lantern in the hand (world 23) |
| F: Strike the flint | The flint in the camp, with no lantern in the hand (world 23) |
| F: Leave the dungeon | The exit at the entrance |
| F: Pull the rope | The ring of the rope in the Shaft Head (world 24) |
| F: Haul the rope | The ring, while the rope is tight (world 25) |
| F: Open the tube | The brass tube on the curb, before the first read of the note (world 25) and of the sheet (world 26). After it, the text is "F: Read" |
| F: Take the chalk | The lump of chalk on the stool in the service passage (world 26) |
| F: Send the chalk down | The tube, after the note, with the chalk in the hand (world 26) |
| F: Lower the lantern | The ring, after the sheet, with the lit lantern in the hand (world 27) |
| F: Add a stroke | The small lump of coal below the tally in the camp, after the read of the note in coal (world 34) |
| F: Look through the glass | The theodolite on the survey table, at its east end (world 33) |
| Your field sheet | The title above the field sheet on the end screen, after a run that ended at the exit (world 49). The sheet itself has no words |
| M: Field sheet | The second line of the start line, for the first 8 seconds of a run, and a line of the list of the controls (world 58). It is not a prompt at a thing |
| M: Close | The foot of the field sheet in a run (world 58) |
| F: Knock | The stone plug of the Survey Gallery, from the gallery floor, within 1.5 m of its foot (world 57) |
| F: Set the lantern back | The small plate in the Listening Chamber, with the lantern in the hand, while the Listener is awake and not held (world 53) |
| F: Try the door | The closed service door, from the floor of the first room, within 1.5 m (world 47). The door does not open: the text is for an action that the world refuses with an answer |
| F: Listen | The listening bore in the Listening Chamber, while the Listener is more than 1 m from it (world 36) |
| F: Stop listening | The same bore, while the adventurer listens (world 36) |
| F: Unroll the sheet | The rolled sheet on the curb, before its first read (world 29). After it, the text is "F: Read" |
| F: Go into the dark | An undefined area. World 24 has none, so this text is not in the world now |

# The parchment panel

- The panel shows a text of Orla Venn that the adventurer reads. It is in the middle of the view, 560 points wide or 82 % of the view.
- The background is a gradient from `#ecdcb2` to `#c9b07c`. The text is `#2e2013`, in Georgia, 18 points, with a line height of 1.5.
- The title is italic, 15 points, in the middle, with a thin line below it.
- The foot says "F: Close", in a small sans-serif font. F closes the panel, and a movement closes it.
- The panel has no button. Since world 26 it can have a drawing: a small coal drawing below a text (the stool below the note), or one drawing with no text (the sheet in chalk, on a dark sheet). The view draws each on a canvas, and each has a text for a screen reader.

# The look through a glass

- Since world 33, the theodolite has a look: the screen goes black, with one round picture in its middle. The width of the picture is 60 % of the height of the view. Below it is "F: Close", in the small sans-serif font of the foot of a panel.
- The picture is a canvas of 512 points that the view draws again in each frame (`glassPicture`). It has a text for a screen reader.
- The compass stays above the black screen. The prompt, the start line and the hint do not show. The crosshair of the shell stays.
- F or a step closes the look, as a panel.
- Since world 35, the mouse (left and right) and the arrow keys left and right turn the glass while the look is open, and not the adventurer. The foot then says "Mouse: Turn the glass · F: Close". It is the first text of the view that names the mouse. The picture is a part of a strip that is 3 pictures wide. The ring and the dust do not move with the turn.
- The picture has no words. It uses the forms that exist: the sleeping figure of her last sheet, and the tally of the builders. Its one colour of light is the colour of the lantern, `#ffb060`.

# The field sheet in a run

- Since world 58, the key M opens the field sheet in a run: a parchment panel in the middle of the view, 680 points wide or 88 % of the view, with the colours of the parchment panel.
- The title "Your field sheet" is above the drawing, in Georgia, with a weight of 600. The foot says "M: Close", in the small sans-serif font of the foot of a panel.
- The drawing is the canvas of the end screen, 640 by 440 points. [Line art](/design/line-art.md) has its one new line.
- M, F or a step closes it. A turn leaves it open. The compass stays. The prompt and the start line do not show while it is open.
- M is the first key for an action that is not F. It has no prompt at a thing: the start line and the list of the controls name it.
- The panel covers the middle of the view. The world does not stop behind it, so it can cover the eye of the Listener. This is a known weak point.

# The compass

- The compass is a strip at the top of the view: 260 by 38 points, 12 points from the top (world 3).
- It shows 120 degrees of the horizon, with a mark each 15 degrees and the names N, NE, E, SE, S, SW, W and NW.
- The mark for north is white. The other main marks are `#f3ead6`. A white pointer in the middle is the direction of the look.
- When a wall eye is open, the mark of its direction is orange, `#ff8a2a`, with a glow.
- The compass is the only instrument of the HUD.

# The other texts of the view

| Text | Place | Rule |
|---|---|---|
| Start line | A pill, 64 points from the top | For the first 8 seconds of a run: "Find out what happened to Orla Venn." Since world 58 a second line is below it in the same pill: "M: Field sheet" |
| Hint | A pill, 44 points from the bottom | The keys, until the player moves. Then no hint. |
| Version | Bottom left, 12 points, muted | "World 18 · version 0.18.0" |

- Each text of the view has the class `hud`. A pill has the class `hud hint`, and the shell gives its style.[^shell]
- A text of the view has a dark shadow, so it shows on a bright picture.
- The shell draws the crosshair in the middle of the view. The view does not draw a second one.

# The fonts

| Font | Where |
|---|---|
| Georgia, or a serif font of the device | The parchment panel. The chalk words, in italic. |
| Schibsted Grotesk, or a sans-serif font of the device | The prompts, the hints, the compass, and the body text of the shell |
| Bodoni Moda, or a serif font of the device | The name of the game and the titles of the panels of the shell |

# Rules for a new text

1. Decide the voice first: the game or Orla Venn.
2. A text of the game is Simplified Technical English. A text in the world is not a text of the game.
3. A prompt starts with its key and a colon. It names one action.
4. Do not put a number that changes each step on the screen. A signal is a band or a direction, never the answer.
5. Do not add a text when a visual hint can do the work: see [Taste of the owner](/design/taste.md).
6. The words of Orla Venn that are in a world are final. A new text of hers comes from the change text of the player, or from an advisor through `tools/ask.js`.
7. An ending can have one more line for a thing that the player did in the run. The line is a text of the game, it is one short sentence, and it does not name a winner: "You carry word from Orla Venn." (world 25). A stronger line replaces a weaker one, and the end screen has one such line at most: "You carry word and a map from Orla Venn." (world 26). One short sentence can follow that line for a second thing that the player did: "She has her light again." (world 27). The ending of the Listener can have a first sentence for what the player loses: "The word of Orla Venn stays below." (world 28). An end text must be true: after the lowering, it does not name the lantern.
8. The journal text on the lectern is still a temporary text (default D9). Antigravity must write the final text.

[^view18]: `worlds/18/view.js`, the start of `mount`: the compass, the prompt, the panel and `fillPanel`.
[^core18]: `worlds/18/core.js`, `MAP.objects`, `MAP.zones`, `MAP.intro` and `UNDEFINED_PROMPT`.
[^shell]: `public/shell.css`, the rules for `.hud`.
[^guide]: `CLAUDE.md`, the section "Writing style" and the rule for the keys.
