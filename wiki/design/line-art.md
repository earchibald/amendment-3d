---
type: Design
title: Line art and designs on things
description: The eyes, the chalk of Orla Venn, the carved draught lines, the coal, the pages and the soot: how the code draws each one, where it is, what it means, and the rules for a new design.
tags: [design, line-art, eyes, chalk, coal]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T20:00:00Z }
sources:
  - { id: view18, resource: amendment-3d/worlds/18/view.js }
  - { id: core18, resource: amendment-3d/worlds/18/core.js }
  - { id: notes18, resource: amendment-3d/worlds/18/notes.json }
---

# The four hands

Each line in the world comes from one of four hands. A new design must say which hand made it.

| Hand | Look | Who | Example |
|---|---|---|---|
| The carver | A dark cut in stone with a light edge. No colour. | The builders of the rooms. No world says who they are. | The closed eyes, the draught lines |
| The room | A form that glows from inside. | The room itself, when it answers. | The open eyes, the coal |
| The chalk | Rough pale lines, drawn three times. | [Orla Venn](/lore/orla-venn.md), and only she. | The chalk words, the chalk signs, the floor marks |
| The ink and the finger | Dark lines on parchment; clear lines in soot. | Orla Venn for the ink. The finger in the soot is not known. | The journal, the torn page, the eye on the lantern |

All numbers below are points on a canvas that is 256 high, unless the text says another size.[^view18]

# The eye

![The eye in its six forms](/design/images/line-art-eyes.svg)

## The outline

The function `eyePath` makes one outline for each eye that the code draws on a square canvas.

- Two curves from the left corner to the right corner: one above, one below.
- The eye is 0.92 of the canvas wide and 0.44 high. Thus its width is 2.1 times its height.
- The corners are points. The eye has no round end.

## The forms

| Form | Function | How the code draws it | Where | Meaning |
|---|---|---|---|---|
| Closed, carved | `eyeClosed` | A dark line (18, 15, 12 at 0.9, width 7) with a light line below it (190, 180, 165 at 0.55, width 5, 3 lower). The outline, the line of the lid and five short lashes. Round ends. | East wall, west wall and north slab of the first room (0.5 m, at 1.6 m). The plate (0.72 m, flat). The head of the Listener before it wakes (0.3 m). | The thing sleeps. It did not answer yet. |
| Open, orange | `eyeOpen` | A dark ground `#1a0d05` in the outline. A round iris with a gradient: `#fff0b0`, `#ff9a2a` at 35 %, `#b53c00`. A slit pupil `#120803`, 0.22 by 0.7 of the half height. An outline `#ff8a2a`, width 6. The picture has its own light: no lamp lights it. | The three wall eyes after their sighting, with an orange glow and a small orange lamp. The mark of the compass for that direction also becomes `#ff8a2a`. | The room answered a look of the adventurer. |
| Open, pale blue | `eyeBlue` | The same form. Ground `#050a12`, iris `#f2fbff`, `#9fd0ff`, `#2f6fb0`, pupil `#03060c`, outline `#a9d6ff`. | The Listener after it wakes, with a pale blue glow. | The Listener is awake, and it hunts. |
| Open, dim amber | The picture of `eyeOpen` with the tint `#8f6a35` | The orange eye, made dim. The lamp at the eye is `#c98a3a` and weak. | The Listener after the plate locks it. | The Listener is held. |
| Chalk | `chalkSigns`, the sign `eye` | Rough chalk lines of width 11. The outline, a round iris (radius 46) and a filled round pupil (radius 17). The iris and the pupil are to the side of the arrow. | Beside the chalk words in the Listening Chamber. | "Look there." A warning of Orla Venn. |
| Rubbed in soot | `sootPane` | Clear lines in dark soot: the outline, a round iris and a dot. The line is 3.5 % of the pane. The eye is 2 times as wide as it is high. | One pane of the lantern (world 18). The eye is 0.06 m wide. | Not known. See the lore of the Listening Chamber. |

## Rules for a new eye

1. Use the outline of `eyePath`. Do not draw a round eye or an eye with round ends.
2. A carved eye has no colour. A dark cut and a light edge are its only parts.
3. An eye that glows has a dark ground, a round iris and a slit pupil. Its picture has its own light.
4. An eye from a hand (chalk, soot) has a round iris and a round pupil. Its lines are rough.
5. The colours have meanings. Orange is the room that answers. Pale blue is the Listener awake. Amber is the Listener held. A new colour needs a new meaning, and the lore page must have it.
6. An eye is at the eye height of the adventurer, 1.6 m, when it is on a wall.
7. Do not put an eye on a thing with no reason. Each eye in the world is a thing that looks or that asks for a look.

# The chalk of Orla Venn

![The chalk words, signs and floor marks](/design/images/line-art-chalk.svg)

## How the code draws chalk

- The colour is 236, 232, 220. Each stroke or each line of words is drawn 3 times, with an opacity from 0.5 to 0.7 and a small shift: 1.2 points for words, 2.5 points for a sign.
- After that, the code takes away 2600 small points for each area of 1024 by 256. The result looks like chalk on rough stone.
- A sign has a line of width 11, with round ends and round corners.
- The picture is a flat plane, 6 mm in front of the wall. A lamp lights it, as it lights the wall.

## The words

- The function is `chalkWords`. The font is italic Georgia, or a serif font of the device.
- The canvas is 1024 by 256. The lines are in the middle. Three lines have a size of 64 points.
- On the wall, the words are 2 m wide and 0.5 m high.
- Each chalk text ends with "O.V.".

| Text | Where | Since |
|---|---|---|
| "It walks when you do not look. Do not turn your back. O.V." | North wall of the Listening Chamber, above the lantern, at 1.4 m | world 5 |
| "Lamp-light shows the chalk; only the dark shows the coal. O.V." | Above the door of the Draught Room, at 2.55 m | world 12 |

## The signs

The function is `chalkSigns`. A sign is a drawing with no words.

| Sign | Form | Where | Since |
|---|---|---|---|
| `arrow-west` and `eye` | An arrow to the left on 60 % of the width, and an eye that looks along the arrow. 1.2 m by 0.3 m. | Beside the words in the Listening Chamber. It points to the Listener. | world 8 |
| `lamp` | A lantern: a ring, a roof, a box, a foot and a flame. 0.3 m wide. | On the wall above the shelf in the Draught Room | world 13, alone since world 14 |
| `sleep` | A closed eye: one arc that hangs down, 240 points wide, with five lashes below it. It has no iris. 0.12 m wide on the wall. | On the south wall of the camp, 0.1 m east of the first stroke of the tally. It says that a stroke is a sleep. Only the lit lantern shows it. | world 23 |
| `arrow-down` | An arrow that points down. | Not in use. World 14 removed it: see the [sketchbook](/design/sketchbook.md). | world 13 only |

## The map

- The function is `chalkPlan` (world 21). It draws a plan of `MAP`, with north up: the outline of each floor, with a gap where two floors meet. The lines come from `planOf` in `core.js`, so the plan agrees with the map.
- One metre of the map is 0.1 m on the wall and 50 points on the canvas. The canvas is 1300 by 1000 points.
- A wall line has a width of 5 points. A sign or a dash has a width of 3 to 4 points. Each long line has a point each 0.8 m that is a little off the straight line: an unsteady hand.
- The signs: a square for the plate and for each pit, an open eye for the Listener (round iris, filled round pupil), three wavy lines at the plug (as on the plug itself), a short line across the service door for the bar.
- Her route is a line of dashes of 0.5 m with spaces of 0.4 m. It ends on a stair: five lines across the way, with smaller and smaller spaces. The map has no arrow, no words and no letters.
- The map is on the north wall of the service passage. Only the carried, lit lantern shows it, within 5 m, with a fade of 0.5 seconds.
- A second plan is on the north wall of the camp (world 23): 1.6 m by 1 m, on a canvas of 800 by 500 points. The same function draws it from the floors of the stair and the camp. It adds a circle for the dish, two side lines for a way that no world has built, and three wavy lines at its end: the sign of the shaft, as on the plug. The dashes go one way.
- The drawing of the rope is on the north wall of the Shaft Head (`chalkRope`, world 24): 0.5 m by 0.9 m, on a canvas of 250 by 450 points, with lines of 6 points. A circle of radius 26 at the top is the ring. A line straight down is the rope. Two short strokes are to the right of the circle. An open eye is at the foot, with a round iris and a filled round pupil. It has no arrow and no words. Only the lit lantern in the room shows it.
- The sheet in chalk is in the panel, not on a wall (`chalkSheet`, world 26): a canvas of 480 by 600 points. It is white chalk on a dark sheet (`#262422`), because white chalk does not show on parchment. It has a square with three wavy lines, two side lines, a circle of radius 190 in parts, twelve upright eyes on a ring (eleven with the form of `sleep`, one open with a round iris and a filled pupil), a rectangle, a line of dashes and "O.V." in italic Georgia.
- On that sheet, four strokes are not chalk: each is exactly straight, 34 points long and 14 points apart, black with a light edge (`#b9b2a6`). This is the look of the carver, on her sheet. The difference between the two hands is the message: do not make these strokes rough.
- The last sheet (`chalkRoom`, world 29) has the same dark sheet and the same canvas of 480 by 600 points. A circle of radius 212 with a gap at the south is the round room. Twelve plinths are squares of 26 by 18 points on a ring of radius 142. A figure on a plinth is a body of 16 by 24 points and a head of radius 10, with one closed eye: an arc with three lashes, because the head is small. The figure is the Listener as a sign: a box and a ball, as its model. Each figure stands upright. The open eye and the four straight strokes of the first sheet are above the empty north plinth. A small lantern has the form of the sign `lamp`, with eight rays.
- A coal drawing on parchment is new in world 26 (`coalStool`): dark lines (`rgba(40,30,20)`), each drawn 3 times, on a transparent canvas of 168 by 140 points. It is below the note: a stool with three legs and a lump. Coal on a wall glows; coal on parchment is dark, as ink.
- The drawing of the lock is on the north wall of the first room (`chalkLock`, world 31): 1.2 m by 0.6 m, on a canvas of 1200 by 600 points, with lines of 7 to 8 points and thick marks of 13 points. It has two plans, each 0.5 m wide. The signs are those that exist: the open eye with a round iris and a filled pupil, the closed eye with five lashes, a square for the plate as on her map, and the small lantern with eight rays of her last sheet. New are the five thick marks for the heavy steps and the four ticks for the bolts. It has no arrow: the order of the two plans, from left to right, tells the before and the after.
- A closed eye is new in world 23. The rule of the eye says that an eye from a hand has a round iris and a round pupil. A closed eye has none of the two: it is the sign for sleep, and not a look.

## The floor marks

- Short lines of 0.22 m by 0.05 m, 0.4 m apart, along a way (`MAP.trails`).[^core18]
- The colour is `#ece8dc`, with an opacity of 0.85 at most.
- A mark shows only in the light of the lantern: 5 m around the adventurer, or 3 m around the lantern that stands.
- They are in the Draught Room, between the pits (world 12).

## Rules for new chalk

1. Chalk is the hand of Orla Venn. No other thing in the world has chalk.
2. Her words on the walls are final. A change does not edit them. A change can add a new text only with the words that the player gives.
3. A hint from her is a drawing, not a sentence. It has no arrow that points at the answer (world 14).
4. Chalk has one colour. It does not glow. It needs a lamp.
5. Use the signs that exist before you make a new sign. A new sign has the same line of width 11 and the same rough stroke.
6. A drawing of the map comes from the numbers of `MAP`, as `chalkPlan` does. Do not draw a room by hand: the drawing must not disagree with the world.

# The carved lines

![The draught lines and the coal](/design/images/line-art-carving-and-coal.svg)

- The function is `draughtLines`. It draws the carving on the stone plug of the shaft in the Survey Gallery (world 16).
- A dark line (14, 12, 10 at 0.92, width 7) has a light line beside it (190, 180, 165 at 0.5, width 5, 3 points to the right and below). This is the same pair as on a carved eye.
- The edge of an arch is 10 points from the sides, with a round top.
- Three wavy lines go from the top to the foot, at 30 %, 50 % and 70 % of the width. Each has 2.5 waves.
- The meaning is a draught: moving air.

The tally in the shaft (`shaftCuts`, world 27) is the second carving of the builders that the code draws on a wall. It is on the north face of the shaft, below the floor of the Shaft Head, on a canvas of 640 by 2400 points (400 points for each metre). Each cut is a dark line of 4 points with a light line of 1.6 points at its right side. Each stroke is exactly straight: the code uses no random number for it. A group is four strokes with a fifth across them, from the lower left to the upper right. The rows and the groups come from `cutRows` in `core.js`. The material has no light of its own, so the tally shows only in the light of a lamp: this is new for a carving. The closed eyes show in the weak light of a dark place, and this tally does not.

Since world 32, one stroke of that tally is cut in a run: the stroke across the four loose strokes of the top row. It is on its own small plane, 2 mm in front of the tally, with the same dark cut and light edge, at 800 points for each metre. It appears from left to right in 0.2 seconds, and six pale chips (`#b9b2a6`) drop 0.2 m and fade. It is the first carving that changes while the player looks. A carving is "as old as the room": this stroke is the exception, and the exception is the message.

A third use of the tally is in the picture of the glass (`glassPicture`, world 33): seven strokes of 14 points on the front of a plinth, 6 points apart, with a dark cut of 2.6 points and a light edge of 1 point. In the same picture, the sleeping figure is not a line drawing: it is a grey body and a grey ball with shade, as the model of the Listener, with a dark closed eye of three lashes.

Since world 35, the strip of the glass has a second plinth with a tally of six, at 40 % of the brightness, and her chalk on the floor below: an open eye of 70 points with a round iris and a filled pupil, and two short strokes to its right. Each chalk line is drawn two times with a fixed shift, because the picture is drawn again in each frame and the chalk must not move. The lantern on the strip is 60 points high, with the parts of the model: a base, two posts, a roof and a ring.

The slit of a wall eye (`eyeSlit`, world 39) is the shape of the eye, full of orange, with no pupil and no outline: `#ffb04a` in the middle to `#a83800` in the corners. It is a plane of its own, 2 mm behind the closed carving, so the lines of the lids are in front of it. The view makes it flat: its height is the progress times 60 % of the height of the open eye. Its material has its own light at 65 %, so it shows below a torch and stays below the bloom. The lines of the closed eye do not move.

Her coal in the glass (world 54) is on the strip of `glassPicture`, in points of the picture of 512 points, for the time before the lowering. A dark brass dish of 40 by 14 stands on the floor line, 102 points left of the later lantern. A blue-green lump of 20 (`#2fae90`) is in it, with a round glow of 180 at 50 %, and a flat patch of floor of 260 by 90 below it. The rolled end of the bedroll shows at 25 %. Her sign in coal has the form of her chalk sign, with lines of 3 points at 60 %, each drawn 2 times with a small fixed shift: an eye of 70 points and two strokes of 26 points. A haze of 0 to 6 % is on the floor line in the last quarter of the middle picture. Nothing flickers: coal light is steady. Blue-green is coal only.

The field sheet (`fieldSheet`, world 49) is the third hand of the world: ink. Chalk is the hand of Orla Venn, a cut is the hand of the builders, and ink is the hand of the apprentice. The sheet is a parchment of 640 by 440 points (`#e2d2a8`, a little darker at its edges, with weak spots). The lines are dark brown (`#3b2412`), 2 points wide, with square ends: straight and steady, with no doubled line and no shake. A closed door is a line of 5 points across its gap. A thing that the adventurer used is a circle of 6 points with a line of 1.5 points. The sheet has no words, no letters, no arrow and no number. The simulation gives each line (`sheetOf`), with one scale for the full map.

The field sheet in a run (`sheetCanvas`, world 58) is the same drawing, from the state of the moment. One line is new, in that panel only: each wall line of the floor where the adventurer is has a width of 4 points, not 2, in the same ink. It is a band that shows a place. It is not a point, not an arrow and not a colour. A door line stays at 5 points. The sheet on the end screen has no thick outline.

The strike of the threshold tally (world 48) is a level cut of 0.02 m across the middle of one upright stroke, on its own plane 6 mm in front of the wall: a dark line of 7 points and a light line of 2.8 points below it, at 800 points for each metre. It appears along the wall, from south to north, in 0.15 seconds. It is shorter than the space between two strokes (0.03 m), so it touches one stroke only. It is not the fifth stroke of a group: a group stroke goes across four strokes at an angle.

The plate under the lantern (world 46) is a block of 0.4 m, with its top 2 mm above the floor and a black square 0.42 m wide below its edge: the groove. On its top are the three pictures of a wall eye, 0.3 m wide: the closed carving, the slit 1 mm below it, and the open eye. The base of the lantern (0.2 m) hides the middle, so only the two corners of the eye show before the take. The block has the weak cool light of a dark room.

The shadow in the glass (world 45) is a dark band on the strip of `glassPicture`: black at 65 % cover in its middle third, with soft edges to each side, so each thing below it keeps 35 % of its brightness. It goes from the top of the strip to its foot, in 16 rows: 20 % of the width of the picture at the foot and 75 % of that at the top. It is drawn after the things of the strip and before the ring and the dust. It is a shape of light and not a figure: do not give it a head or a limb.

The eye on the plate (world 44) uses the three pictures of a wall eye, flat on the top of the plate and 0.72 m wide: the closed carving, the slit (`eyeSlit`) 1 mm below it, and the open eye. The slit has the height of the progress times 60 %. At the lock, the slit grows to the full height in 0.1 seconds, and then the open eye shows in its place. The glow is a flat picture on the plate, and the small lamp is 0.3 m above it. The Listener that stands on the plate hides only the middle of the eye.

The tally of the threshold (world 37) is on the west wall of the entrance passage. Each stroke is its own small plane, with a canvas of 800 points for each metre: a dark line of 8 points and a light line of 3.2 points at its right side, as the cut of the count in the shaft. The stroke of the count appears from top to foot: the plane grows down from its top edge, and the texture shows the same part. The planes have no light of their own.

The listening bore (`boreStone`, world 36) is the first carving of the builders in a floor: a square of lighter stone (`#8f8a80`) of 0.5 m, on a canvas of 512 points, with a dark joint at its edge. Twelve cuts of 0.04 m stand on a ring of 0.3 m, each along the line from the middle to the edge: a dark line of 9 points and a light line of 3 points. The bore in the middle is a black circle of 0.06 m. The square shows in the weak light of a dark place, as the floor does, because the player must find it with no lamp.

The mark on the back of the Listener (`backMark`, world 30) is the same tally at a smaller size: twelve strokes of 0.05 m in one row, on a canvas of 600 by 200 points (2000 points for each metre). Each cut is a dark line of 9 points with a light line of 3.4 points at its right side. It is on a plane of 0.3 m by 0.1 m, 0.005 m outside the back of the body, and it turns with the figure. It has no light of its own, as the tally of the shaft. It is the first carving on a thing that moves.

Rules for a new carving:

1. A carving is a dark cut with a light edge. It has no colour and no glow.
2. The line weights are 7 and 5 on a canvas of 256. Keep them for a new carving of the same size.
3. A carving is a sign of the builders. It is as old as the room. It is never a message to the adventurer in words.

# The coal

- Coal is the only blue-green thing in the world. Its colour in a line is `#2fae90` (`LIGHT.coal.color`).
- Coal glows only in the dark (`MAP.dark`). In the light of a lamp, it does not show. The lump on the survey table is the exception: it glows at all times.
- A **vein** is a line that branches, on a pedestal (`coalVeins`): a glow of width 26, a core of width 9 and branches of width 5. Only the pedestal with the latch has veins (world 12, thick since world 13).
- A **seam** is a straight line on the floor: 0.045 m wide on the rim of a pit (world 13), and 0.05 m wide along the edge of the floor of the Survey Gallery (world 16).
- A **lump** is 0.15 m wide, in a brass dish, with a halo and a weak lamp (world 16).
- The meaning comes from the chalk words: "only the dark shows the coal."
- A **tally** is the one mark that a hand made with coal (`coalTally`, world 22). Orla Venn drew it with a lump of coal on the south wall of her camp: 26 strokes of 0.12 m, 0.03 m apart, in groups of five with the fifth across, and 0.1 m between the groups. The canvas is 1200 by 240 points, and each stroke is drawn 3 times with a width of 9 to 13 points. It glows at all times, as a lump does, with the opacity of a seam.
- Since world 34, the adventurer can add one stroke to the tally. It is on its own small plane of 0.06 m by 0.16 m, at 1000 points for each metre, with the same rough stroke of 9 to 13 points and the same coal colour. It is 0.03 m past the 26th stroke, and it fades in over 0.5 seconds. It is the first mark in the world from the hand of the adventurer.
- The tally is an exception to the rule of the hands: it is the hand of Orla Venn in the colour of the room. The reason is in the lore: her lamp dies in the gallery, so she works "by phosphor coal", and chalk has no light in the camp. The small lump below the last stroke shows what she drew with.

Rules for new coal:

1. Coal marks a thing that the adventurer must find or must not step into. It is a signal, not a decoration.
2. Do not use blue-green for a thing that is not coal.
3. Coal does not show in the light of the lantern. A design that needs coal needs the dark.
4. A mark of her hand in coal is for a thing that she must see with no lamp. It has no words. The tally of the camp is the one such mark (world 22). Since world 23 a lantern can be lit in the camp, and her chalk there needs it, as chalk does in each other place.

# The pages and the journal

- The open book on the lectern has the texture `bookPages`: parchment `#e6d6ad`, a dark spine, and lines of writing in the colour 40, 26, 14 at 0.8.
- The writing on the right page stops in the middle of line 8. The journal text stops in the middle of a sentence, and the book shows it.
- The torn page (`tornPage`) is parchment `#e2d2a8` with a rough top edge and four lines of writing.
- The survey sheet on the table has the texture of the book pages.
- The lines on a page are bars, not letters. The adventurer reads the text in the parchment panel: see [Text and HUD](/design/text-and-hud.md).

# What is not line art yet

Empty for now: no world has a map, a drawing on parchment with forms, a mark of a mason, or a number on a thing. Orla Venn is a mapmaker, so a map is a probable next design. When a change adds one, write its rules here.

[^view18]: `worlds/18/view.js`, the functions `eyePath`, `eyeClosed`, `eyeOpen`, `eyeBlue`, `chalkWords`, `chalkSigns`, `draughtLines`, `coalVeins`, `sootPane`, `bookPages` and `tornPage`.
[^core18]: `worlds/18/core.js`, `MAP.eyes`, `MAP.texts`, `MAP.trails`, `MAP.pits` and `MAP.dark`.
