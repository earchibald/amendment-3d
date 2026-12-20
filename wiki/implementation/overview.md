---
type: Implementation
title: How Amendment 3D is built
description: The parts of the game, the path of a change from a run to a new world, and where the exact rules are.
tags: [implementation, architecture]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T04:20:00Z }
sources:
  - { id: guide, resource: amendment-3d/CLAUDE.md }
  - { id: evolution, resource: amendment-3d/docs/EVOLUTION.md }
  - { id: readme, resource: amendment-3d/README.md }
---

# Parts

| Part | Path | Content |
|---|---|---|
| Stable core | `server/` | A Node web service with no npm dependencies: accounts, storage in SQLite, runs, advisors, the chat bridge, the change procedure.[^guide] |
| Stable shell | `public/` | The page in the browser: sign-in, the tabs Play, World, Settings and Chat, and the crosshair.[^guide] |
| Worlds | `worlds/<n>/` | One directory for each world: `manifest.json`, `core.js` (pure simulation), `view.js` (three.js view), `notes.json`.[^guide] |
| Gate | `tools/check.js` | A headless check. A bot must leave through the entrance, and 200 random walks must cause no fault.[^guide] |
| Record | `docs/EVOLUTION.md` | Each world, each default and each version.[^evolution] |
| Wiki | `wiki/` | This bundle. |

# The path of a change

1. A player ends a run. The server opens one draft for one change.
2. The player writes a text, or asks the advisors. Each advisor gives one suggestion. The player can use it, change it or ignore it.
3. The change goes into the queue. Claude Code, the implementor, builds it as a new world directory.
4. The gate checks the new world. Only a world that passes becomes the active world.
5. Each earlier world stays. The administrator can go back to it.

# The autonomous improvement

A second path makes a world with no player (version 0.21.1). An administrator starts a loop. In each cycle, each advisor gives one idea, the advisors rank the ideas with no names on them, and Claude Code builds the idea with the most points. The gate decides as for each change. The record of each cycle is in the World tab, panel "Autonomous improvement". An administrator can pause the loop and give feedback, and the feedback goes into the next steps.[^guide]

# Fixed points

1. First person. W, A, S and D move the adventurer.
2. The world has an entrance. The run ends when the adventurer goes out through it and confirms with the key for "use" (F from world 11, E before), with no winner and no loser.
3. The adventurer can always get to the entrance.[^guide]

# Worlds so far

| World | Version | Title | What it added |
|---|---|---|---|
| 1 | 0.1.0 | The first room | The stone room, the entrance, two torches. |
| 2 | 0.2.0 | The journal of Orla Venn | The lectern, the journal, the reading panel, the start line. |
| 3 | 0.3.x | The compass | The first instrument of the head-up display. |
| 4 | 0.4.x | The three sightings | The first puzzle: a torn page, three stone eyes, a slab that sinks, a dark passage. |
| 5 | 0.5.0 | The Listening Chamber | The second room, the lantern (the first carried thing) and the Listener (the first adversary and the second ending). |
| 6 | 0.6.0 | Exits that ask first | Each exit asks for a confirmation. An undefined area is an exit with its own ending. |
| 7 | 0.7.0 | The eye in view | The Listener stands still only while its eye is in the field of view. The simulation knows the field of view of the adventurer. |
| 8 | 0.8.0 | The chalk sign | A chalk drawing beside the words of Orla Venn, an eye and an arrow, points to the Listener. |
| 9 | 0.9.0 | The line of sight | The Listener waits 0.25 seconds after it wakes. A wall hides its eye, and then it walks. The simulation knows the line of sight. |
| 10 | 0.10.0 | Quarter turns | Q turns 90 degrees to the left. E turns 90 degrees to the right when no text for E shows. |
| 11 | 0.11.0 | The key F | F is the new key for "use". E always turns 90 degrees to the right. |
| 12 | 0.12.0 | The plate and the Draught Room | A plate that locks the Listener, a second slab, and the third room: pits, a shelf for the lantern, the dark, a latch, and a door to an undefined area. |
| 13 | 0.13.0 | Coal on the pits | More guidance in the Draught Room: coal on the rims of the pits and a stronger glow on the latch in the dark, and a chalk drawing above the shelf. The rules are the same. |
| 14 | 0.14.0 | A quieter hint | The chalk drawing above the shelf is only a small lantern, with no arrow. A writing on a wall can have its own height. |
| 15 | 0.15.0 | The daylight door | A door frame with a solid plane of daylight closes the entrance passage. The exit goes to the frame. A sound plays one time near the light. |
| 16 | 0.16.0 | The Survey Gallery | The fourth room, with a draught that blows the lantern out, a torch that lights it again, a table with things on it, vents with dust, and a new undefined area. |
| 17 | 0.17.0 | Light and shadow | A new light in the view: shadows, a fill light for each material, an exposure that adapts to the place of the adventurer, and one table of numbers. The map is that of world 16. |
| 18 | 0.18.0 | The lamp of Orla Venn | The lantern is a model with a flame and a light at the flame. Its posts make shadows. In the hand, it is in the world and not on the screen. |
| 19 | 0.19.0 | Bloom and soft shadows | A bloom in the view (`bloom.js`), faint shadows of the lantern posts, and glows that a wall does not cut. The map is that of world 18. |
| 20 | 0.20.0 | The south service door | A passage with a lower roof, a door that swings, a bar that is in range from one floor only, and dust that leaves a room. The rooms are a loop. |
| 21 | 0.21.0 | The chalk map of Orla Venn | A writing that is a plan of the map (`planOf`), and that only the lit lantern shows (`chalkShown`). A stool, a lump of chalk and a smear of dust. |
| 22 | 0.22.0 | The stair and the camp of Orla Venn | A floor with a level below the ground (`levelAt`), a stair of five steps, a fifth room, and a tally of coal strokes (`tallyOf`). The source is Improvement 1 of the autonomous improvement. |
| 23 | 0.23.0 | The flint and steel of Orla Venn | A thing to strike whose text depends on the hand (`promptOf`), a lantern that lights below the draught, a flash, and two chalk drawings in the camp. The source is Improvement 2 of the autonomous improvement. |
| 24 | 0.24.0 | The Shaft Head and the rope | A way and a sixth room, a shaft in the floor and the roof, a thing to pull with groups of pulls and an answer, a hum with levels, and a flame that flickers more on one floor. No undefined area. The source is Improvement 3 of the autonomous improvement. |
| 25 | 0.25.0 | The brass tube and the note of Orla Venn | A rope that goes tight and brings up an object after four hauls, an object that comes later, a text that changes after the first read, and an ending with one more line (`endingOf`). The source is Improvement 4 of the autonomous improvement. |
| 26 | 0.26.0 | The chalk goes down, and a sheet comes up | A second thing to carry, a thing that goes down in the tube, a second load of the rope, a panel with a drawing (`pageOf`), and a second line for the exit. The source is Improvement 5 of the autonomous improvement. |
| 27 | 0.27.0 | The lantern goes down the shaft | A lantern that moves on the rope with its light, a tally of cuts on a face of the shaft, a light that stays, a cost (no lamp for the rest of the run), and one more sentence for the exit. The source is Improvement 6 of the autonomous improvement. |
| 28 | 0.28.0 | The Listener wakes again | A plate that lets the Listener go, a hunt that is limited to one floor, a warning tone near a doorway, and a first sentence for the ending "caught". The source is Improvement 7 of the autonomous improvement. |
| 29 | 0.29.0 | A sheet by lamp-light | A rope that goes tight after a time, a third thing on the curb, and a second drawing in the panel: the round room with eleven sleeping figures. The source is Improvement 8 of the autonomous improvement. |
| 30 | 0.30.0 | The number on the back of the Listener | A mark on an actor: a tally of twelve cuts on the back of the Listener. No rule changes: a held Listener did not turn before. The source is Improvement 9 of the autonomous improvement. |
| 31 | 0.31.0 | The chalk drawing of the plate | One more writing with the lantern rule, in the first room: a drawing in two parts that shows the lock of the plate. No rule changes. The source is Improvement 10 of the autonomous improvement. |
| 32 | 0.32.0 | The tally counts one time | A carving that changes in a run: one stroke is cut into the shaft tally when the lowered lantern passes 2 m, with chips and a sound. The source is Improvement 11 of the autonomous improvement, an idea of Hermes. |
| 33 | 0.33.0 | The glass of the theodolite | A thing to look through: a round picture on a black screen that changes with the state, a bore in the plug, and a theodolite that points at it. The source is Improvement 12 of the autonomous improvement. |
| 34 | 0.34.0 | The twenty-seventh stroke | A thing to make a mark with: after the note, the lump of coal adds one stroke to the tally in the camp. No rule changes. The source is Improvement 13 of the autonomous improvement, an idea of Hermes. |
| 35 | 0.35.0 | The glass turns | A look whose picture is a part of a strip: the mouse and the turn keys pan it, with a new input `pan`. The strip has a second plinth, the lantern, the bedroll and a chalk eye. The source is Improvement 14 of the autonomous improvement. |
| 36 | 0.36.0 | The listening bore | A thing to listen at: a state for the listening, one level for each sound of the world, and sounds from below in a cycle. A flat carving in a floor. The source is Improvement 15 of the autonomous improvement. |
| 37 | 0.37.0 | The tally of the threshold | A tally on a wall (`MAP.tallies`, `strokesOf`), and the first event that comes from the time of the run: one stroke is cut 2 seconds after the start. No rule changes. The source is Improvement 16 of the autonomous improvement. |
| 38 | 0.38.0 | The steps have a direction | The first sound with a direction: a pure function `stepSound` gives a pan, a filter and a level for each step of the Listener, and the view plays the step through a stereo panner. No rule changes. The source is Improvement 17 of the autonomous improvement. |
| 39 | 0.39.0 | The lid lifts | A progress of a hold that the view can show (`liftOf`), with no new value in the state: a slit in a carved eye, a sound in a loop that follows the progress, and events for a hold that ends early and for a refusal. The source is Improvement 18 of the autonomous improvement. |
| 40 | 0.40.0 | The eye is a lamp | A lamp on an actor that moves, with shadows (`lamp` of the actor, `lampOf`): a second moving shadow picture, and meshes that make no shadow from one lamp only. No rule changes. The source is Improvement 19 of the autonomous improvement. |
| 41 | 0.41.0 | The steps tell the place | Footsteps that the simulation counts (`footsteps`, the event `foot`), a kind for each place (`groundOf`), and a tap with echoes in the view. The steps from below use the same tap. No rule changes. The source is Improvement 20 of the autonomous improvement. |
| 42 | 0.42.0 | The torches die | Lamps of the map that die in a run (`dying`, `torchOut`, the event `torch-out`): a flame that fades, an ember, smoke, and a room whose own weak light and whose exposure go to those of a dark place. No rule of the Listener changes. The source is Improvement 21 of the autonomous improvement. |
| 43 | 0.43.0 | The flame leans | A draught with a value and a direction near each opening of a room (`draught.openings`, `draughtOf`), with no new state. The flame of the carried lantern tilts, its flicker grows, and a flutter plays. No rule changes. The source is Improvement 22 of the autonomous improvement. |
| 44 | 0.44.0 | The eye on the plate | An eye on a plate that follows the distance of an actor (`eye` of the plate, `plateEyeOf`, the event `plate-lid`), with no new state: the slit, the rasp and the tick of the wall eyes, and an open eye while the plate holds the actor. No rule changes. The source is Improvement 23 of the autonomous improvement. |
| 45 | 0.45.0 | A shadow in the glass | An event in a look that comes one time in a run and moves only while the look is open (`shadow` of the glass, `shadeOf`, the events `shade` and `shade-step`): a dark band on the strip, and one step from below. The source is Improvement 24 of the autonomous improvement, an idea of Hermes. |
| 46 | 0.46.0 | The plate under the lantern | A rest plate under a thing (`rests`, `restOf`), with no state of its own: it rises and opens its carved eye in the time from the take to the waking of an actor. No rule changes. The source is Improvement 25 of the autonomous improvement. |
| 47 | 0.47.0 | The door answers | A door to try (the use `try`, `pushOf`, the event `door-try`): a refused action with a motion, a sound and dust, in range only from one floor and only while the gate is closed. The source is Improvement 26 of the autonomous improvement. |
| 48 | 0.48.0 | The tally counts you out | A wall tally that strikes a stroke out in a zone and adds a stroke on a floor (`out` and `again` of the tally, `strikesOf`, the event `strike`), with a limit for the strokes. No rule changes. The source is Improvement 27 of the autonomous improvement. |
| 49 | 0.49.0 | The field sheet | A record of the floors and of the used things in the state (`seen`, `used`), a plan from them (`sheet`, `sheetOf`), and one part of the world in the result panel of the shell (the function `result` of the view). It has a small change to the shell. The source is Improvement 28 of the autonomous improvement. |
| 50 | 0.50.0 | The moment of the catch | A state before an ending (`catch` of the actor, `caught`, `fadeOf`, the event `caught`): the world stands still, the simulation turns the look to a point, a lantern dies, and the view fades to black. The source is Improvement 29 of the autonomous improvement. |
| 51 | 0.51.0 | The grind has a direction | A sound with a direction that follows the look while it plays (`sound` of a gate, `grindSound`): a pan, a filter for front and back, a level that grows near the source, and a glide. No rule changes. The source is Improvement 30 of the autonomous improvement. |
| 52 | 0.52.0 | The rope answers each pull | An answer to a wrong number of pulls (`wrong` of the rope, `ropeOf`, the events `rope-hold` and `rope-shake`): a hold with a tremble, and a swing of the rope about its top end. A pull ends the motion. The source is Improvement 31 of the autonomous improvement. |
| 53 | 0.53.0 | The lantern goes back | A thing that goes back on its rest plate (the use `return`), an actor that walks home and sleeps (`home` of the actor, the event `sleep`), and a rest plate that sinks (`sinks`, the event `rest-shut`). The take wakes the actor again. The source is Improvement 32 of the autonomous improvement. |
| 54 | 0.54.0 | Her coal in the glass | A second picture on the strip of the glass, for the time before the lowering (`coal` of the glass, `stripOf`): a dish that glows, a haze that points to it, and a sign in coal. The state has no new value. The source is Improvement 33 of the autonomous improvement. |
| 55 | 0.55.0 | The head follows your steps | A part of an actor that turns by itself (`heed` of the actor, `head` in its state, the events `head-turn` and `head-stop`): the head of the sleeping Listener follows the last footstep in its room, while its eye is not seen. The eye point follows the head. No rule changes. The source is Improvement 34 of the autonomous improvement. |
| 56 | 0.56.0 | The Listener looks down at you | A bow of the head of an actor (`bow` of the actor, `pitch` in its state, `bowOf`, `faceOf`): the eye point and the lamp are on the line of the bowed face. It changes when the adventurer sees the eye at a near distance. The source is Improvement 35 of the autonomous improvement. |
| 57 | 0.57.0 | The plug answers a knock | A thing to knock at (the use `knock`, `knock` in the state, the events `knock` and `plug-answer`): groups of knocks as at the rope, and an answer from below with taps or a scratch, with dust out of a bore. The source is Improvement 36 of the autonomous improvement. |
| 58 | 0.58.0 | The field sheet in your hand | A panel of the view behind a key of its own (the input `sheet`, `sheet` in the state, the events `sheet-open` and `sheet-close`, `now` and `where` of `sheetOf`): the world does not stop, and F, the same key or a step closes it. The source is Improvement 38 of the autonomous improvement. |
| 59 | 0.59.0 | Recorded sounds | `sounds.js`: recorded sounds in `assets/` with a table, takes that change, loop points, and the made sound as the fallback. |

`docs/EVOLUTION.md` is the authority for this table.[^evolution]

# Related

- [What a change can do](/implementation/what-a-change-can-do.md)
- [Amendment](/experiments/amendment.md), the sibling that gave the design of the core.

[^guide]: `CLAUDE.md` of the repository.
[^evolution]: `docs/EVOLUTION.md`.
[^readme]: `README.md`.
