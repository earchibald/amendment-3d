---
type: Implementation
title: What a change can do
description: The technical limits and the existing building blocks that an advisor must know before it suggests a change.
tags: [implementation, limits, advisors]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T04:20:00Z }
sources:
  - { id: guide, resource: amendment-3d/CLAUDE.md }
  - { id: core5, resource: amendment-3d/worlds/5/core.js }
  - { id: core6, resource: amendment-3d/worlds/6/core.js }
  - { id: core7, resource: amendment-3d/worlds/7/core.js }
  - { id: core9, resource: amendment-3d/worlds/9/core.js }
  - { id: core12, resource: amendment-3d/worlds/12/core.js }
---

# Limits

- The implementor cannot see the 3D view. A change with simple geometry and exact numbers has the best result.[^guide]
- The view uses three.js r170 only. No other library is possible.[^guide]
- No image, sound or model files. The view draws textures on a canvas and makes sounds with the Web Audio API.[^guide]
- The simulation is pure and seeded. The same seed and the same inputs give the same run.[^guide]
- A bot must be able to leave through the entrance. For a lock, a key or a moving wall, the world gives the bot a solver.[^guide]
- One change is one thing. A list of five things is five changes.
- The shell draws a crosshair in the middle of the view. A change can use "the point that the adventurer looks at" with that precision.
- The server stores no state of the world between runs. Each run starts new. A thing that must stay from run to run needs a change to the server.

# The keys (world 11)

- W, A, S and D move. The mouse looks. Shift runs. The arrow keys turn slowly and move.
- F is "use" when a text for F shows: read, take, leave. At each other place, F does nothing. Before world 11, E was "use".
- Q is a quarter turn to the left, and E is a quarter turn to the right, at each place. A quarter turn is 90 degrees in 0.2 seconds.
- A change that gives F a new use needs a text for it, as the uses that exist. A change that wants a new key must not take W, A, S, D, Q, E, F or Shift.
- The shell has its own keys outside a run: the digits 1 to 4 select the tabs Play, World, Settings and Chat, and Enter enters the world from the start panel. A change to the world must not take these keys.

# Building blocks that exist (world 54)

A note for the implementor: the gate reads `view.js` for imports. A comment with the word "from" before a word in quotation marks counts as an import and fails the gate. Use other words in such a comment.

| Block | In `MAP` | What it does |
|---|---|---|
| Floor | `floors` | A rectangle to walk on, with a kind of surface and a kind of roof. With `height`, its roof is lower than the 3 m of the map (world 20). With `level`, the floor is below the ground: a step of a stair, or a low room. The adventurer walks from a floor to the next one, the eye follows (`levelAt`), and the view draws the front of each step (world 22). The dark kinds have no warm fill light: they have a weak, cool one (world 17).[^core5] |
| Solid | `solids` | A box that blocks the adventurer: a wall, a lintel, the lectern.[^core5] |
| Door | `solids`, with `door: true` | A slab that sinks into the floor. It blocks the adventurer until it is fully down. One puzzle opens it.[^core5] |
| Object | `objects` | A thing to use with F inside a range. The use `read` opens a panel with a title and a text. It can have a prompt and a sound. The kinds are a book and a page. The use `take` puts the object in the list of carried things (`S.carried`). The lantern is the only one. Since world 18, the view shows it as a model in the world at the hand of the adventurer, with its light at its flame. The object has the numbers of its form (`model`), of its place in the hand (`hand`) and of the end of its flame (`out`). A new carried thing can use the same pattern.[^core5] |
| Actor | `actors` | A thing that moves. The Listener is the only one: it sleeps until an object is taken, it waits a short time after it wakes (`grace`), it stands still while the adventurer sees its eye, and it walks on the shortest way to the adventurer at other times. It has a speed, a reach that ends the run, and a limit to the south.[^core9] |
| Field of view | `view` | The angle of the view from top to bottom, and the shape of the window. The function `inView()` tells if a point is in the picture on the screen. It knows the look to the left and right, and up and down. The view sends the shape of its window with each step.[^core7] |
| Line of sight | `solids` | The function `lineOfSight()` tells if a straight line from the eye of the adventurer to a point is free. Each solid blocks it with its full height, and a slab with the height that it has now. The function `sees()` is the two together: in the picture, and with a free line. A change can use it for each thing that reacts to a look.[^core9] |
| Gate | `gates`, and `solids` with `gate` | A solid that opens one time in a run. It waits for a delay, and then it moves for a time: up into the roof, to the north into the wall, or in a swing about one edge (`move: 'swing'`, world 20). It blocks the adventurer and the line of sight until it is fully open. A plate or a latch starts it.[^core12] |
| Plate | `plates` | A square stone in the floor. The adventurer presses it a little. An actor within its radius locks it: the actor then stands still for the rest of the run, and a gate starts.[^core12] |
| Pit | `pits` | A hole in the floor. The adventurer falls in, the eye is lower, and the way out is over one edge with steps. A pit does not end the run. The view cuts the hole in the floor. A pit with `coal: true` has a seam on its rim that glows in the dark (world 13).[^core12] |
| Shelf | `objects`, with the use `set` | A place for one carried object. The prompt shows only while the adventurer carries that object. The object is then in the world again, with its usual use `take`.[^core12] |
| Thing to press | `objects`, with the use `press` | With `opens`, it is a latch that starts a gate one time. With `within`, it is in range only from one floor, so a door has a text on one side only: the bar of the service door (world 20). Without `opens`, it makes a sound and does nothing.[^core12] |
| The dark | `dark` | A floor, an object and a distance. The adventurer is in the dark when the object stands on its shelf, the adventurer is on that floor, and the object is farther than the distance. The view then dims the light and shows the `veins` of an object and the coal of each pit.[^core12] |
| Trail | `trails` | A line of chalk marks on the floor. A mark shows only in the light of the lantern.[^core12] |
| Writing | `texts` | Lines of chalk on a wall (`lines`), or chalk drawings with no words (`signs`). The drawings that exist are an arrow to the west and an open eye (world 8), and a lantern and an arrow that points down (world 13). A writing is 4 times as wide as it is high, unless it has its own `height` (world 14). With `plan`, it is a chalk plan of the map itself, with signs, a route of dashes and a stair (world 21). With `lamp`, `floor` and `within`, it shows only while the adventurer carries the lit lantern on that floor, within that distance, and the event `chalk` comes one time (`chalkShown`, world 21). With `tally`, it is a tally of coal strokes in groups, which glows with no lamp (`tallyOf`, world 22). A plan can show a part of the map (`floors`), with `extra` lines, `waves` and `circles`; the writings of one `group` give one chalk sound; and with `flash`, a strike of the flint shows the writing weakly (world 23). The sign `sleep` is a closed eye (world 23). With `draw`, the view has a drawing of its own for the writing: `rope` (world 24) and `lock`, the two plans of the plate (world 31).[^core5] |
| Draught with a strength and a direction | `draught.openings`, and `draughtOf` | Each opening of the room of the draught is a line on the floor plan, with the floors where it counts and, if it has one, its gate. The simulation gives a value from 0 to 1 and the direction of the wind for a place. The view tilts the flame of the carried lantern, makes its flicker stronger and plays a flutter (world 43). A change can use the value for one more thing, for example dust or a sound. |
| Torch that dies | `dying`, and `torchOut` | After a start event, each torch of a list dies at its time: the event `torch-out`. The view fades the flame and the light, shows an ember and smoke, and makes the room a dark place for its own weak light and for the exposure. A dead torch lights no lantern. The start is the low tone at a doorway now (world 42). A change can give a different start, or light a torch again. |
| Footsteps with a kind of place | `footsteps`, and `groundOf` | The simulation counts the real motion of the adventurer and gives the event `foot` with the kind of the place: room, narrow, exit, shaft or wood. Each kind has its echoes, its band filter and its time in the map. A change can add a kind (for example water, or sand) with a rule for its places (world 41). |
| Lamp on an actor | `lamp` of an actor, and `lampOf` | A point light that moves and turns with the actor, with a state (off, awake, held), a level and a place from the simulation. It makes shadows, and the actor itself makes no shadow from it. A moving lamp with shadows has a cost: the world has two now, the lantern and the eye (world 40). Ask for a third one only with a good reason. |
| Strip of the glass with two states | `coal` of the glass, and `stripOf` | The strip of the look has one picture before the lowered lantern is out of view (her coal) and one after it (the lamp, the plinths). The function `stripOf` names the things on the strip for a state, so a test can read them (world 54). A change can add one more thing to one of the two pictures, with its place in points of the picture of 512 points. |
| Event in a look, one time in a run | `shadow` of the glass, and `shadeOf` | After a flag of a page is set, a thing moves across the strip of the glass one time, with a wait after the look opens. It moves only while the look is open, and the state holds its place. An event at a point of the way plays a sound (world 45). A change can use the same form for one more thing on the strip. |
| State before an ending | `catch` of an actor, `caught`, `fadeOf` | An ending can have a short state before it. In the state, no input has an effect and the world stands still. The simulation turns the look to a point on a smooth curve, and the view fades the picture to black and takes the sounds to 0. Only the catch has it (world 50). A change can give the exit a moment in the same way, but the owner prefers restraint. |
| Record of a run, and a part on the end screen | `seen`, `used`, `sheet`, `sheetOf`, and `result` of the view | The state keeps the floors where the adventurer walked and the things that the adventurer used. The simulation makes a plan from them. The view draws it, and the shell shows it in the result panel, above the text of the ending (world 49). A change can put one more thing on the sheet, or give a different part for a different ending. The part cannot stay between runs. |
| Answer to a wrong number | `wrong` of the rope, and `ropeOf` | A group of pulls with a wrong number gets its own answer after the wait: a hold (too few) or a swing (too many), with the events `rope-hold` and `rope-shake`. The state has the answer that is due and the motion with its time. A pull ends the motion (world 52). The form "a wrong try gets a direction, and not the answer" is free for one more thing with a number. |
| Door to try | `objects`, with the use `try`, and `pushOf` | A closed gate has a text from one floor. F pushes it: the event `door-try`, a small motion of the door and of its bar, a sound and dust. The door does not open. The state has only the time of the push. After the gate starts, the object has no text (world 47). A change can give a second closed door the same answer. |
| Thing that goes back, and an actor that goes home | `objects` with the use `return`, `home` of an actor | With the thing in the hand, F sets it back on its rest plate. The actor then does not hunt: it walks to its first place while the adventurer does not see its eye, waits if the adventurer is in its way, and sleeps there (the event `sleep`). A take wakes it again (world 53). The walk uses the grid of the hunt, with the first place as its target. |
| Rest plate under a thing | `rests`, and `restOf` | A small plate below the first place of a thing. From the take of the thing to the waking of an actor, it rises and the lid of its carved eye lifts, with the rasp. After the waking, the eye is open to the end of the run. It reads the state of the actor and has no state of its own (world 46). |
| Eye that follows a distance | `eye` of a plate, and `plateEyeOf` | The carved eye on a plate has a progress from the distance of its actor, as a function of the state. The view shows the slit of a wall eye, flat on the plate, and plays the rasp while the actor walks. The event `plate-lid` tells that the progress fell back to 0. While the plate holds the actor, the eye is open (world 44). |
| Progress of a hold | `puzzle.lift`, and `liftOf` | While a look is held at a closed eye, the simulation gives a progress from 0 to 1, as a function of the state. The view shows it (a slit in the carving) and plays a sound in a loop whose filter follows it. The events `lid` and `refuse` tell that a hold ended with no result (world 39). A change can ask for a progress for one more hold. |
| Long sound with a direction | `sound` of a gate, and `grindSound` | A sound that lasts some seconds follows the look and the place of the adventurer while it plays: the view asks the simulation in each picture, and each value glides. The level grows near the source. Only the grind of the east slab uses it (world 51). A sound whose body is low needs a quiet rough part, or a filter for front and back has no effect. |
| Sound with a direction | `sound` of an actor, and `stepSound` | The simulation computes a pan, a filter frequency and a level factor from two places, the look and the line of sight, and puts them in an event. The view plays the sound through a stereo panner and a low-pass filter. Only the steps of the Listener use it (world 38). A change can ask for it for one more sound. |
| Tally that counts out and in | `out` and `again` of a tally, `strikesOf` | After a time in a zone, the newest stroke of the adventurer gets a strike: the event `strike`. After a strike, the first moment on a floor adds a stroke: the event `count` with the number of the stroke. The tally has a limit for its strokes. The state keeps the count in `outs` (world 48). No state stays between runs: a tally that remembers earlier runs needs a change to the server. |
| Tally on a wall | `tallies` | Upright cuts of the builders, flat on a face of a solid, with light from lamps only. With `count`, one more stroke is cut at a time of the run: the event `count`, a chisel tap at a level, and chips. `strokesOf` gives the number in a state (world 37). |
| Thing to listen at | `objects`, with the use `listen` | The listening bore. F starts the listening (`S.listening`), and F or a step ends it: the events `listen` and `listen-end`. With `clear`, the object is in range only while an actor is far from it. The view then sends each sound of the world through one level and makes it quiet, and it plays the sounds of `heardBelow` in a cycle (world 36). |
| Thing to make a mark with | `objects`, with the use `mark` | The small lump of coal. After a flag of the run, F uses it at once: it is gone, and the writing that it names has one stroke more (`addedStroke`, `strokeAdded`, the event `mark`). The adventurer does not carry it (world 34). |
| Thing to look through | `objects`, with the use `look` | The glass of the theodolite. F opens a round picture on a black screen, and F or a movement closes it, as a panel. The picture depends on the state (`glassOf`): the view draws it on a canvas in each frame. With `nearer`, the object is in range only while the adventurer is nearer to it than to a place, and with `wins` it then wins over the other objects (world 33). With `pan`, the mouse and the turn keys turn the glass while the look is open, and not the adventurer: the input `pan`, the state `S.glass`, the function `panOf`, and the events `pan` and `pan-stop`. The picture is then a part of a strip (world 35). |
| Thing to pull | `objects`, with the use `pull` | The rope. Each F is one pull. The state counts the pulls of a group (`S.rope`), and a group with the right number gets an answer after a wait: the events `pull`, `pull-end` and `answer`. The answer changes no other rule (world 24). With `brings`, the first answer of a run makes the rope tight: the text is then `haul`, and a number of hauls brings up an object with `from` (the events `catch`, `haul` and `tube-up`, world 25). |
| Thing that comes later | `objects`, with `from`, `fresh`, `flag` and `again` | An object that is not in the world until the rope brings it up. Until the first read it wins over each other object in range. The first read sets a flag of the run, and the text changes to `again` (world 25). With `takes`, `send` and `second`, the adventurer sends a carried thing down in it: the event `send`, a wait, the jerks, the hauls, and a second page (`pageOf`, world 26). |
| Page of a panel | `pageOf(S, o)` | The title and the text that the panel shows. A page can have a small drawing below the text (`sketch`), or it can be one drawing with no text (`sheet`). The view draws each on a canvas (world 26). |
| Second thing to carry | `objects`, with the use `take` | The lump of chalk. A carried thing with no model shows nothing in the hand. A thing that went down in the tube is gone (`S.rope.cargo`, world 26). |
| Shaft | `shafts` | A square hole in the floor and in the roof of a floor, with stone sides and a black end, and dust that rises. Solids of the map close it (world 24). With `cuts`, one face has a tally of straight cuts that takes light from lamps only (`cutRows`, world 27). With `count`, one more stroke is cut when the lowered lantern passes a depth: the event `cut`, one time in a run (`countOf`, world 32). |
| Thing that goes down on the rope | `objects` with `lowers`, and `S.lamp.down` | After a flag of the run, F at the rope puts the carried lit lantern on it. The state has its depth and its phase: going, hold, answer, sink, gone. Its light moves with it, and a weak light stays. The lantern is gone for the run (the events `lower`, `lamp-stop` and `lamp-gone`, world 27). |
| Mark on an actor | `actors` with `mark` | A tally of straight cuts on a flat plane on the back of the body, as a child of the figure, lit by lamps only (`markOf`). A locked actor does not turn, so the adventurer can see its back (world 30). |
| Actor that is free again | `actors` with `again`, and `frees` at the rope | After a time, the plate lets the actor go: the event `release`. The actor then hunts only while the adventurer is on one floor, it stays on that floor with a margin from the walls, and the event `warn` comes one time near a doorway. An ending can have a first sentence for a flag of the run (`lead`, world 28). |
| Thing that the rope sends after a time | `sends` at the rope, and `objects` with `rolled` | A time after the lowered lantern is gone, the rope goes tight with no pull of the player: the event `roll-catch`. Soft hauls bring up an object whose page is one drawing (`sheet`): the events `haul` with `soft`, and `roll-up` (world 29). |
| Thing to strike | `objects`, with the use `strike` | The flint. Its text depends on the hand (`promptOf`): with the unlit lantern, F lights it after the time of the sparks; with no lantern, F gives sparks and a flash in the view. With the lit lantern, it is not in range (world 23). |
| Eye | `eyes` | A carving on a wall, with a closed face and an open face that glows. It has a compass direction. It can be on a door and move with it.[^core5] |
| Puzzle | `puzzle` | The three sightings: a place, a range, an order of directions, a tolerance in degrees, a hold time and the door that it opens. The world has one puzzle.[^core5] |
| Slab | `solids` with `door: true` | A solid that sinks into the floor. It blocks the adventurer until it is fully down.[^core5] |
| Eye | `eyes` | A carving on a wall that opens when the adventurer holds a look in its compass direction.[^core5] |
| Zone | `zones` | A rectangle on the floor. A zone with `ends` is an exit. It does not end the run on entry: a prompt shows (`prompt`, for example "F: Leave the dungeon"), and F ends the run with the value of `ends`. A step out removes the prompt. An object in range wins over the exit.[^core6] |
| Undefined area | `zones`, with `undefined: true` | A way into a place that no change has built, for example an open end of a passage. It is an exit with data only: it shows "F: Go into the dark" and ends the run with `unknown`, unless it has its own `prompt` or `ends`. World 20 has one, behind the archway in the east wall of the Survey Gallery.[^core6] |
| Draught | `draught` | A floor where the wind blows a carried object out, and the kind of light that lights it again within a distance. The state has `lamp.lit`. An unlit lantern gives no light (world 16). |
| Vent and dust | `vents` | An iron vent on a wall. The view sends pale points from the vents across the room of the draught. They have no effect on the rules (world 16). |
| Prop | `props` | A thing that the view draws and that has no rule: a coal lump in a dish, a theodolite (world 16), a lump of chalk, a smear of chalk dust (world 21), a small lump of coal (world 22). A table is a solid of the kind `table`, and a stool is a solid of the kind `stool`. A bedroll and a satchel are solids of their own kinds, and a solid of the kind `none` has no picture (world 22). |
| Light | `lights` | A torch, daylight, a glow or a lump of coal. Since world 17, a torch, the daylight and the lantern make shadows, and a wall stops their light. The view has one table, `LIGHT`, with each number of the light: the power and the falloff of each lamp, the fill light and the exposure. A new kind of lamp needs a row there. Since world 19, each bright thing has a bloom (`bloom.js`): a new lamp gets it with no code. Since world 15, the daylight is a soft light with a reach, and it names a solid as its plane. The first time that the adventurer is near that plane, the event `wind` comes one time.[^core5] |
| Plane of light | `solids`, with the kind `daylight` | A solid that the view draws as a flat plane of warm light in an opening, with no box. It stops the adventurer as a wall does. It is the end of the entrance passage (world 15). |
| HUD instrument | `hud` | An instrument on the screen. The compass is the only one. Its marks for E, W and N become orange with the eyes.[^core5] |
| Start line | `intro` | One line of text at the start of a run.[^core5] |
| Ending | `ENDINGS` | A title and a text for each way that a run can end. A new ending is permitted. The endings are `exit`, `unknown` (an undefined area) and `caught`. World 24 has no undefined area, so no run ends with `unknown` now. An ending can have one more line for a flag of the run: `endingOf(S, reason)` gives the title and the text of the end screen (world 25).[^guide] |

The state of a run holds the state of the puzzle: the number of open eyes, the look that the adventurer holds, and the time of the slab. The view has sounds for a stone tone, a dull sound and a grinding sound, and a small shake of the view.

The bot of the gate does not solve the puzzle. It leaves through the entrance, which is always open. It gives "use" in the exit zone to confirm. A test in `test/world.test.js` solves the puzzle.

# What is cheap and what is costly

- Cheap: a new solid, object, light or zone of a kind that exists; a new text; a new sound; a changed number.
- Medium: a new kind of object or use; a new HUD instrument; a second door or a second puzzle; a second room; a new ending.
- Costly: a thing that moves by itself, a creature, state that stays between runs, more than one player.

This list is a judgement of the session that wrote this page, from the code of world 4 and world 5. It is not a measured result.

# A good change text

- It says what the player sees, hears and can do.
- It gives sizes and positions in metres, or relative to a thing that exists ("on the north wall, in the middle").
- It says what stays the same.
- It adds to the lore or uses it. See [lore](/lore/).

[^guide]: `CLAUDE.md` of the repository, sections "Contracts that you must keep" and "How to implement a change".
[^core5]: `worlds/5/core.js`, `MAP`.
[^core6]: `worlds/6/core.js`, `MAP.zones`, `zoneAt()` and `step()`.
[^core7]: `worlds/7/core.js`, `MAP.view`, `MAP.actors`, `eyeOf()`, `inView()` and `listener()`.
[^core9]: `worlds/9/core.js`, `MAP.actors`, `lineOfSight()`, `sees()` and `listener()`.
[^core12]: `worlds/12/core.js`, `MAP.gates`, `MAP.plates`, `MAP.pits`, `MAP.dark`, `MAP.trails`, `MAP.objects` and `step()`.
