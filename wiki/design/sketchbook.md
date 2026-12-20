---
type: Design
title: Sketchbook
description: The soft part of the design guide: sketches, wireframes, ideas that we kept and ideas that we did not keep, each with its reason and its world.
tags: [design, sketchbook, ideas, decisions]
status: draft
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T20:00:00Z }
sources:
  - { id: evolution, resource: amendment-3d/docs/EVOLUTION.md }
  - { id: notes18, resource: amendment-3d/worlds/18/notes.json }
  - { id: lore, resource: amendment-3d/wiki/lore/index.md }
---

# How to use the sketchbook

- This page is not canon and not a rule. It is the memory of the design work.
- Add an idea when you have it. Add a decision when a change makes it.
- An idea that we did not keep stays here, with the reason. Thus no designer suggests it again with no new reason.
- Each row names the world or the version. The record is `docs/EVOLUTION.md`.[^evolution]

# Sketches

| Sketch | Content |
|---|---|
| [The eye in its forms](/design/images/line-art-eyes.svg) | Six eyes on one sheet, with the rules for a new eye. |
| [The chalk of Orla Venn](/design/images/line-art-chalk.svg) | The words, the signs and the floor marks. |
| [Carved lines and coal lines](/design/images/line-art-carving-and-coal.svg) | The plug of the shaft, a vein and a seam. |
| [The palette](/design/images/palette.svg) | Each colour as a swatch. |

Sketches by the owner: empty for now. The owner can put a file in `wiki/design/images/` and add a row here.

# Wireframes

| Wireframe | Content |
|---|---|
| [The floor plan of world 27](/design/images/floor-plan.svg) | The four rooms, the service passage, the stair, the camp, the Shaft Head and the things in them, from the numbers of the map. The chalk map of world 21 shows the same plan in the world. |
| [The view during a run](/design/images/hud-wireframe.svg) | The places of the compass, the texts and the panel on the stage. |

# Screenshots

Seven pictures of world 19 are in [Light](/design/light.md), part "Screenshots of the light".

A session with a headless browser can fill this part. World 17 had such a check, with 18 fixed views. Put each picture in `wiki/design/images/`, with a name that starts with `shot-` and has the world number, for example `shot-18-listening-chamber.png`. Add a row here with the world, the place and what the picture shows.

| Picture | World | Place | What it shows |
|---|---|---|---|
| (none) | | | |

# Ideas that we kept

| Idea | Reason | World |
|---|---|---|
| The eye is the one motif of the rooms: closed, open, and in more than one colour. | One form with states is easy to learn, and each new use adds to the story. | 4, then 5, 8, 12, 18 |
| Chalk is the hand of Orla Venn. | The player knows at once who left a mark. | 5 |
| A drawing in chalk, not a sentence, for a hint. | Her words are final, and the owner wants hints with no words. | 8, 13, 14 |
| "Only the dark shows the coal": blue-green coal that glows with no lamp near. | One rule gives the latch, the rims of the pits and the light of the gallery. | 12, 13, 16 |
| The compass as a strip at the top, not a dial. | A strip is easy to read in a first-person view. | 3 |
| Each prompt starts with its key: "F: Read". | The player sees which key has an effect, and no key has two functions. | 2, 11 |
| Each exit asks first, and an undefined area is an exit with its own ending. | A player must not leave by accident. | 6 |
| The Listener stops only while the player sees its eye on the screen, with a free line of sight. | The rule agrees with the picture. | 7, 9 |
| A plate that only the Listener can lock. | The adversary becomes the key to the next room. | 12 |
| The door of daylight: a frame with a plane of light. | The end of a run is a place. | 15 |
| One table, `LIGHT`, for each number of the light. | A change to the light is one number, and a designer finds it. | 17 |
| A dark room has a weak, cool light. | The player sees the form of a room. | 17 |
| The lantern as a model in the world, with its light at its flame and shadows from its posts. | The lamp is a thing of Orla Venn, and its shadows show that the light is real. | 18 |
| The rules of the keys of the shell in a module with tests. | A browser test does not exist, so the rules need a test in Node. | 0.15.1 |
| A weak bloom around each bright thing. | It makes a flame and an eye read as a source of light, and the owner asked for it. | 19 |
| The south service door: a loop back to the first room, with a bar on the far side. | The player sees the closed door from the first room as a promise, and opens it at the end of the way. A loop is better than a dead end. | 20 |
| A door with a text on one side only. | The bar is on one side, so only that side has a use. The other side is silent. | 20 |
| Dust that drifts into a doorway. | It shows the doorway in the dark with no text and no arrow: a visual hint. | 20 |
| A chalk map by the mapmaker, with no words, that only the lit lantern shows. | She is a mapmaker. The map uses the rule "lamp-light shows the chalk", and the loop gives the lit lantern at that place. Her dashes tell where she went, with no sentence. | 21 |
| A thing to notice in the dim below a hidden drawing: a stool, a lump of chalk and dust. | The player with no light sees that the wall has a meaning, and comes back with the lantern. A visual hint with no words. | 21 |
| The code draws the chalk map from the numbers of the map. | The drawing cannot disagree with the world, and a test checks its lines. | 21 |
| The camp at the foot of the stair, with a tally in coal and no words. | The map promised the stair. The camp tells where she lived, and the 26 strokes stand against "one month ago". The player reads it with no sentence. | 22 |
| A tally in coal, not in chalk. | No lit lantern gets to the camp, so chalk has no light there. She works "by phosphor coal". | 22 |
| A flint and steel that lights the lantern below the draught. | The camp gets lamp-light, and the rule of the gallery stays whole: the draught still blows the lantern out above. | 23 |
| A strike with no lantern gives a flash, and the chalk shows weakly in it. | A player with empty hands sees that the walls have chalk, with no words: a hint to bring the lantern. | 23 |
| A closed eye for "sleep" before the tally. | It answers what a stroke counts, with one sign and no word. The eye is the motif of the rooms, and this is its first use by her hand for herself. | 23 |
| A plan of the camp whose dashes go to the sign of the shaft. | It links the way into the dark to the shaft of the survey sheet, and it leaves the place itself open. | 23 |
| A rope that answers: two pulls get two jerks from below. | It is the first thing in the world that answers the player from a place that the player cannot see. The rule is small, and the player can learn it from the chalk. | 24 |
| The chalk at the rope shows two strokes, not a number and not an arrow. | It tells the signal with her hand, and the player must still try it. | 24 |
| An open eye at the foot of the rope, after the closed eye of the camp. | One motif, two states: a sleep in the camp, and one who is awake below. | 24 |
| A world with no undefined area. | The way into the dark became a place. The entrance is the one exit that the player selects. | 24 |
| The rope brings up a brass tube with a note, after the first answer. | The two-pull signal gets a thing that the player can hold in the hand. The note answers who is below, in her own words, and it opens a new question. | 25 |
| The haul: four presses of F, with a knock that gets louder. | The player feels the weight come up. The geometry is one cylinder. | 25 |
| One more line on the end screen for a player who read the note. | The way back to the entrance gets a meaning, and the run still has no winner. | 25 |
| The chalk on the stool is a thing to take and to send down. | A thing that was only a picture gets a use, and the loop through the service passage gets a purpose. The hint is a drawing of a stool, with no words. | 26 |
| The sheet in chalk: a plan of a round room with twelve eyes, and four strokes of a different hand. | It is the first look at the place below, and it does not build it. Two hands on one sheet tell that she is not alone, with no sentence. | 26 |
| White chalk on a dark sheet in the parchment panel. | A reviewer saw that white chalk has no contrast on parchment. | 26 |
| The player gives the lantern away: it goes down the shaft and does not come back. | It is the first choice with a cost. The light that moves down the stone is the reveal, and the walk back in the dim is the price. | 27 |
| A carving that shows only in the light of a lamp. | The tally is in the black of the shaft, and the player must bring light to it. The cuts have no light of their own. | 27 |
| The four strokes of the sheet are the end of a long tally of the builders. | The sheet gets its answer in the world, and the count is much older than her month. The foot of the shaft stays out of view. | 27 |
| The Listener wakes again after the lowering, in the first room only. | The lowering gets a second cost, and the walk out gets a danger that the player knows already. A sound, a tone and a lit doorway tell it before it hits. | 28 |
| Each passage is safe, and the hunt needs the adventurer on the floor of the room. | The player can stop in a doorway, look, and plan. The entrance is always in reach. | 28 |
| A sound from far away for a thing that the player cannot see. | The player hears the bolts at the shaft and sees the plate 30 m later. No text shows. | 28 |
| A last sheet for the player who waits: the round room by lamp-light, with eleven sleeping figures and one empty plinth. | The lowering gets an answer from her, and the eyes of the first sheet get their meaning with no word. The player then meets the one that is awake, above. | 29 |
| The figure of the Listener as a small sign: a box, a ball and one eye. | The player knows the form from the rooms above, so the sheet needs no word. | 29 |
| A number on the back of the Listener, which shows only while the plate holds it. | The player who locks the figure can walk around it and count twelve. With the last sheet, the player knows which plinth is empty, with no word. | 30 |
| A chalk drawing in the first room that shows the lock of the plate, in two plans with no words. | Each later room needs the lock, and no hint for it was in the world. The drawing is on the wall that the player faces on the way back with the lantern, and only the lantern shows it. | 31 |
| Hidden chalk in a room that has torches. | The rule "lamp-light shows the chalk" counts also where torches burn. The player learns that her lantern, not light in general, shows her hand. | 31 |
| The tally of the shaft gets one stroke while the lantern goes down. | The wait of the lowering gets a moment that the player can see, and her line "Something below counts for me" gets a picture. It is an idea of Hermes. | 32 |
| A look through the theodolite, with a before and an after. | An instrument of the mapmaker gets a use. Before the lowering the glass is black, and after it the player sees one sleeper in the light of the lamp that the player gave away. The picture is a flat canvas. | 33 |
| A tally of seven on the plinth in the glass. | With the twelve on the back of the Listener, the player can see that the figures have numbers, with no word. | 33 |
| The player adds the twenty-seventh stroke to her tally, with the lump of coal that she left. | The lump was only a picture. The act is small and needs no word, and the walk back through the camp finds it. It is an idea of Hermes. | 34 |
| The glass turns, and it answers also before the lowering. | The player has an action at the instrument. Before the lowering, the creak and the click answer. After it, the turn shows a second plinth, her lamp and her chalk, and it does not show her. | 35 |
| A chalk eye on the floor below that looks up at the glass. | She answers the look in her own signs, with no word: the eye that is awake, and the two strokes of the rope. | 35 |
| A new sense: the adventurer listens at a bore in the floor, and the other sounds go quiet. | The Listening Chamber gets the reason for its name, and the player hears a person below before a world shows her. The sounds need no word and no picture. | 36 |
| The bore is under the first place of the Listener. | The figure hides it at the start, so the player finds it only after the lock. The ring of twelve cuts has the number of the plinths. | 36 |
| A clink of brass after the scratch, only after the lowering. | The gift of the lantern gets an answer that the player can hear. | 36 |
| A tally at the threshold that counts the player, behind the back, in the first 2 seconds. | Each run meets it, at the one place that each run passes two times. It tells with no word what a stroke counts, and the player knows the tap before the shaft. | 37 |
| Steps of the Listener with a direction: the ear of its side, dull behind, quiet behind a wall. | The steps said that it walks, and not where. Now they are a signal that the player can read: a direction, not the answer. It pays most on the way out with no lamp. | 38 |
| A step with a heavy body and a quiet rough part. | A filter can only remove what is in the sound. The rough part is the difference between the front and the back. | 38 |
| The lid of a wall eye lifts while the look holds, with a rasp, and a refused look gets a tick. | The 1.5 seconds of the first puzzle were silent, and a wrong look had no answer. Now the wall answers each look. The lid is the same for a right and a wrong eye: a signal, not the answer. | 39 |
| The open eye of the Listener is a weak lamp with shadows: pale blue, and amber on the plate. | A Listener that came from behind showed nothing in the view. Now its light comes first: a signal with a direction and a strength, as its steps are for the ear. | 40 |
| Footsteps that tell the kind of the place with an echo: open, tight, dry, the shaft, wood. | The player walks backward for much of a run and cannot see the way. The step is a band that the ear reads: it says "a narrow way", and not which one. | 41 |
| The steps from below with the tap of a person. | The ear knows a step of a person from a step of stone, with no word. | 41 |
| The two torches die when the Listener hunts again, and the last crossing is in the dark. | The last crossing was the easiest one: a bright room and 4 m. The change removes light and adds no thing. The eye lamp, the steps with a direction and the footsteps are then the tools that the player must read. | 42 |
| The flame leans and flutters in the draught, before the gallery blows it out. | The flame died at once, with no sign before. Now the danger shows before it hits: a signal with a direction and a strength. In the Draught Room, the flame points back to the shelf. | 43 |
| The eye on the plate begins to open as the Listener comes near, and it is open while the plate holds it. | The plate gave no sign before the lock: the player turned the back and hoped. Now the player can look down at the plate and read how near the Listener is. The open eye agrees with her chalk drawing. | 44 |
| A shadow passes the lamp in the glass, one time, after the last sheet, with one soft step. | She stays unseen: light and shadow are the reveal. It pays for the full chain of a run: the lowering, the last sheet, and one more look. It is an idea of Hermes. | 45 |
| A small plate under the lantern that rises at the take, with the lid and the rasp of a wall eye. | The 2 seconds before the waking were silent and had no cause in the world. Now the player sees and hears them, and sees why the Listener wakes: the lantern was the weight. | 46 |
| The closed service door answers a try: a knock, the rattle of the bar on the far side, and dust. | It is the first door that a new player walks to, and it was silent. Now it says with no words that a bar holds it, and the survey sheet later names that bar. | 47 |
| The tally strikes the stroke of the adventurer out in the exit, and the first stroke stays whole. | The exit gave no sign from the world. Now the player reads with no words what a stroke counts: a person who is inside now. One person is still inside. | 48 |
| A field sheet on the end screen: a plan in ink of the places where the adventurer walked. | The end screen had only words, and a run that saw two rooms ended as a run that saw ten. The apprentice of a mapmaker carries out a map. The catch of the Listener costs it: a stake with no winner and no loser. | 49 |
| A slab that did not open is plain wall on the sheet, and a way that was not walked is empty parchment behind a gap. | The sheet shows no secret, and it shows what is still to find. | 49 |
| The catch has a moment: the look turns by itself to the eye of the Listener, the lantern dies, and the picture goes black. | A catch that ended at once taught nothing: the player did not see where the Listener came from. The side of the turn tells it, with no shake and no word. | 50 |
| The far grind of the east slab has a direction and follows the look while it plays. | The grind said that a thing opened, and not where. The player often looks south at that moment. Now the ear finds the slab: a direction, not the answer. | 51 |
| The rope answers a wrong number of pulls: a hold after one pull, a swing after three or more. | One pull got silence, and a new player went away. The chalk hint needs a lit lantern. Now the hand below answers each group, with a direction (more, or less) and not the number. | 52 |
| The lantern goes back on its small plate, and the Listener walks home and sleeps. | A new player who woke the Listener had no retreat, and learned by the catch only. Now the plate is true in the two directions: the lantern is the weight. The way on still needs the large plate. | 53 |
| The glass shows her coal before the lowering: a dish that glows, the end of her bedroll, and her sign in coal. | The first look through the glass was black and paid nothing. Coal glows in the dark, and she works by coal. A weak haze at the right edge tells the player to turn the glass. The plinths stay a reveal for the lantern. | 54 |
| The sleeping Listener turns its head to a step that it does not see, and a look stops it. | A new player learned its rule only by the catch. Now the chamber shows the rule in small, before the danger: her chalk says "It walks when you do not look", and the stone shows it. | 55 |
| The awake Listener bows its head to the adventurer, and its eye and its lamp bow with it. | A player who looked straight at the Listener from very near lost its eye above the screen and was caught: a danger with no sign. Now a level look is safe at each distance, and the figure looks down at the player. | 56 |
| The plug of the gallery answers a knock, with taps from below through its bore. | The plug was a dead thing that each gallery run walks to. The coal sign in the glass gives the number two, and now it pays at once, three rooms before the rope. | 57 |
| The key M opens the field sheet in a run, and the floor where the adventurer is has a thick outline. | The apprentice of a mapmaker had a map only after the run. The dark half of the world has ten places, and the compass gives only a direction. The thick outline is a band and not a point: the player still reads the place. The world does not stop, so the look at the map has a price. | 58 |
| A floor with a level, and steps that the adventurer walks over. | A stair needs no key and no new state. The eye follows the floor, as in a pit. | 22 |

# Ideas that we did not keep

| Idea | Why not | World |
|---|---|---|
| Only made sounds, from noise and tones | The owner found them rough. Since world 59 they are the fallback behind the recorded sounds. | world 59 |
| One shared directory of sounds for all worlds | The server gives a world only the files of its own directory, and a world must stay complete when an administrator goes back to it. The files are in `assets/` of each world. Git keeps one copy of an equal file. | world 59 |
| A fifth tab for the autonomous improvement | The tabs have the keys 1 to 4, and the loop is a part of how the world changes. Thus it is a panel at the top of the World tab, and the strip above the view shows it in the Play tab. | version 0.21.1 |
| One vote for one idea in the review | With three reviewers and three ideas, each idea can get one vote. A ranking with points gives a result more often, and the comments on each idea stay in the record. | version 0.21.1 |
| Three buttons Start, Pause and Resume that show and hide | A button that hides loses the keyboard focus. One button changes its text. | version 0.21.1 |
| An arrow in the chalk drawing above the shelf, which points down to the shelf. | The owner: it is too explicit. A small lantern alone is the hint. | Built in 13, removed in 14 |
| A ring of soot and wax on the shelf, in the place of the drawing. | The owner selected the smaller change: the drawing with no arrow. The idea is free for a later use. | Not built (14) |
| AgX tone mapping. | The picture was pale and flat. ACES stays. | Tried in 17 |
| Hard shadows of the posts and the base of the lantern. | The owner said that they were much too harsh. The base made the floor below the adventurer black. World 19 keeps only faint lines. | Built in 18, changed in 19 |
| A halo sprite around a torch, and a glow sprite on an open eye. | A wall cut a part of the picture, a different part from each place. The bloom and a flat glow replace them. | Built in 17 and 4, replaced in 19 |
| The bloom pass of three.js (extra files in `public/vendor/`). | A small file of the world does the same work with no new vendor file. | Not built, 19 |
| The Listener stops when the compass pointer is within 30 degrees of it. | It did not agree with the picture: the player saw the Listener, and it walked. | 5 and 6, removed in 7 |
| Walls do not count for the look at the Listener. | The owner: it can advance when it is not in the line of sight. | 5 to 8, removed in 9 |
| E for "use" and also for a quarter turn. | One key had two functions. | 10, removed in 11 |
| A flat lantern at the lower right of the screen. | It was a picture on the view, not a thing in the world. | 5 to 17, removed in 18 |
| An orange mark for north on the compass. | Orange must mean "this eye is open". North is white. | 3, removed in 4 |
| An end of the entrance passage with a plane of light and no frame. | The end of a run was the edge of the world, with no visible cause for the stop. | 1 to 14, removed in 15 |
| Thin veins of coal, 3 points wide. | The player did not see them from a distance and found the latch by luck. | 12, thick in 13 |
| Seams of coal of 0.07 m, at full brightness. | They were too strong with the new light. They are 0.045 m and less bright. | 13 to 16, changed in 17 |
| A grind sound with a level of 0.5. | It was too loud, and it clipped. | 4 and 5, quiet in 0.5.1 |
| A dark with almost no light. | The owner: "irritatingly dark". The player fell into the pits. | 12, changed in 13 and 17 |
| A door in the north wall of the Draught Room. | The door is in the east wall. A text asked for the north; the owner decided for the east. | Not built (16) |
| A passage of 2.5 m from the Survey Gallery to a barred door in the first room. | The two places are 16 m apart. The owner moved the shortcut to a later change. World 20 has it, with a passage of 16.5 m. | Not built (16) |
| An arrow on the chalk map that shows that the stair goes down. | The owner does not want an arrow. Steps with smaller and smaller spaces show the same. | Not built (21) |
| The chalk map shows at each place within 5 m, also in the first room behind the wall. | The chalk sound then plays in the first room, where the player cannot see the map. The map shows only on the floor of the passage. | Not built (21) |
| The camp on the chalk map. | The map is as she drew it in world 21. The stair on it is her sign, and the dashes end there. | Not built (22) |
| A tally that glows only in "the dark" of the rules, as the seams do. | The camp has no lamp at any time, so the rule gives no difference. The tally glows at all times, as a lump of coal does. | Not built (22) |
| A flap of the satchel that stands up behind it. | The flint and steel must lie on the flap. The flap lies flat on the floor. | Built in 22, changed in 23 |
| One chalk sound for each of the two drawings of the camp. | The two show at the same moment, so two sounds are one loud sound. The two give one sound together. | Not built (23) |
| An answer of the rope that still comes after a new pull in the wait. | Two answers and a new group at the same time are not clear. A new pull starts a new group, and the old answer does not come. | Not built (24) |
| A shaft that the adventurer can fall into. | The text asks for a solid curb. A way down must be a decision of the player. | Not built (24) |
| The nearer of the ring and the tube has the text, from the moment that the tube is up. | The player stands at the ring then, and the text would stay "F: Pull the rope". The tube wins until the first read. | Not built (25) |
| The line of the end screen as a second paragraph. | The shell shows the text of an ending as one paragraph, and a world change does not change the shell. The line is the last sentence. | Not built (25) |
| A model of the chalk in the hand. | The text asks for no model. The lantern is the one thing that shows in the hand. | Not built (26) |
| Eyes on the sheet that turn to the middle of the circle. | Upright eyes are simpler to draw with no look at the picture, and each eye reads as an eye. | Not built (26) |
| Groups of the shaft tally that are 0.2 m apart from end to start. | A row of 7 groups is then 1.83 m wide, and the face is 1.6 m wide. The 0.2 m are the pitch of the groups. | Not built (27) |
| A lantern that comes back up after the answer. | The text gives the lowering a cost. The lantern is gone for the run. | Not built (27) |
| The new sentence of the catch as the last sentence of the end text. | The text asks that it follows the title. It is the first sentence. | Not built (28) |
| A Listener that follows into the passages after the release. | The text gives it two limits. Without them, the long way back in the dim is not fair. | Not built (28) |
| A rope that goes tight only while the adventurer waits at the shaft. | The text says that the state stays. The rope goes tight after 10 seconds at each place, and the roll waits. | Not built (29) |
| Five lashes on the closed eye of each small figure. | The head is 20 points wide. Three lashes read better. | Not built (29) |
| A new rule that stops the turn of the held Listener. | The simulation had that rule since world 12. World 30 adds a test for it and changes no rule. | Not built (30) |
| A cue that tells the player to look at the back of the held figure. | The text asks for no text and no sound. A reviewer saw the risk that a player does not look. The idea is free for a later change. | Not built (30) |
| An arrow from the first plan to the second plan of the lock. | The owner does not want an arrow. The order from left to right tells the before and the after. | Not built (31) |
| A mark on the drawing for the place where the player must stand. | A reviewer saw that the second plan is near to the answer already. The drawing shows the method only. | Not built (31) |
| A light or a glow at the new cut, so that the player does not miss it. | The text asks for no light. A reviewer saw that a player can miss the 0.2 seconds. The idea is free for a later change. | Not built (32) |
| A view of the round room in the 3D world, through the bore. | The text asks for a drawn picture in a glass. The place below is not built, and the picture shows one plinth only. | Not built (33) |
| The dust below the bore as chalk dust. | The plug is stone. The dust is pale stone dust, with the same look. | Not built (33) |
| A line on the end screen for the added stroke. | The text says that the ending does not change. Two reviewers said that the stroke answers no question. | Not built (34) |
| A dim floor through the full strip of the glass. | The middle picture must be exactly that of world 34. The dim floor ends at the edge of the middle picture. | Not built (35) |
| A glass that shows Orla Venn. | The text says that the glass does not show her. Her lamp, her bedroll and her chalk are there, and she is not. | Not built (35) |
| A voice or a word from below at the bore. | The text asks for steps and a scratch only. She speaks in chalk and coal, and no world has a voice. | Not built (36) |
| A sound from below that has a direction. | The adventurer stands on the bore, so the sound comes from each side equally. | Not built (36) |
| Listening while the adventurer walks. | A step ends the listening. The player must select: to listen, or to move. | Not built (36) |
| A cue that turns the player to the cut at the threshold. | The text asks for no text and no shake. Two reviewers saw that a player can miss the cut until the walk out. The tap is the one cue. | Not built (37) |
| A tap at the threshold that has a direction. | No sound of the world has a direction. The tap is only more quiet. The idea is free for a later change. | Not built (37) |
| A direction for each sound of the world. | The text gives a direction to the steps only. The other sounds are answers to an action or come from far away. | Not built (38) |
| A mark on the compass or the screen for the place of the Listener. | The text says that the HUD does not change. The ear has the signal, and the eye has the rule. | Not built (38) |
| The progress of the lid on the compass. | The text says that the compass does not show it. Orange on the compass means an open eye and nothing else. | Not built (39) |
| Lid lines that move up with the progress, or two eye textures that blend. | A slit behind the fixed lines is the smaller form, and it needs no look at the picture. The idea is free for a later change. | Not built (39) |
| An eye lamp that flickers, and that shines through a wall. | The eye had such a lamp before world 40. Stone light is steady, and a light that a wall does not stop tells a wrong place. | 5 to 39, replaced in 40 |
| A measure of the speed of the graphics card that turns the shadow of the eye lamp off. | The text only permits the form with no shadow. A switch in the middle of a run makes a jump in the picture. The form is one number in the light table. | Not built (40) |
| One dull footstep each 0.8 m, the same at each place. | It said that the adventurer walks, and nothing about the place. The step of world 41 replaces it. | 1 to 40, replaced in 41 |
| A step in the exit only by the plain rule of 0.75 m. | The exit has 0.4 m for the centre, so a straight walk gave no dry step. The first step in the exit comes 0.3 m after the last step. | Not built (41) |
| A reverb for each room. | The text asks for one echo, a copy of the tap. It is simple to make and clear to read. | Not built (41) |
| A first room that is "the dark" of the rules after the torches die. | The text says that it is not. It is a dark place for the view only: dim and cool. | Not built (42) |
| A reason in the world for the death of the torches. | The text says that the world does not say why. The lore has two readings, not canon. | Not built (42) |
| A lantern that the draught blows out by degrees, before the gallery floor. | The text says that no rule changes. The lean is the warning, and the gallery floor is the line. | Not built (43) |
| A lean of the lantern on the shelf, and a lean in the Shaft Head. | The text gives the lean to the lantern in the hand only. The Shaft Head keeps its flicker of 20 %. | Not built (43) |
| A closed eye on a locked plate. | The right plan of her chalk drawing shows the open eye in the square. The eye is open and orange while the plate holds the Listener. | 12 to 43, changed in 44 |
| A lid on the plate for the step of the adventurer. | The text says that the plate does not answer to the adventurer: the scrape only. | Not built (44) |
| A slower lid, so that it is a band also when the Listener walks straight to the plate. | The numbers of the text stay: 2 m at 6 m/s are about 0.3 seconds. A reviewer saw this. The idea is free for a later change. | Not built (44) |
| A shadow in the glass with the form of a person. | The text says: no figure, no face. The band is a shape of light only. | Not built (45) |
| A shadow that comes again at each look. | The text says one time in a run. A thing that comes one time stays in the memory. | Not built (45) |
| A way to put the lantern back on its plate, so that the Listener sleeps again (not built in world 46, built in world 53). | In world 46, the text said that the lantern still cannot go back (D26). The idea is free for a later change. | Not built (46) |
| A closed door with no text and no answer. | Silence is the worst answer. The door has a text and a refusal now. | 20 to 46, changed in 47 |
| A sound of the knock that the Listener hears. | The text says that the try does not wake or call the Listener. The idea is free for a later change. | Not built (47) |
| An exit that waits for the strike before it ends the run. | The text says that F ends the run at once. A reviewer saw that a fast player does not see the strike. The idea is free for a later change. | Not built (48) |
| More than four upright strokes. | The text has the limit. A fifth stroke would need a rule for a group. | Not built (48) |
| A view of the world that puts the sheet into the result panel of the shell by itself. | The shell owns the result panel. The shell asks the view for one part, and the view gives a node or nothing. | Not built (49) |
| A field sheet that grows from run to run. | No state stays between runs without a change to the server. Each run has its own sheet. The idea is free for a later change. | Not built (49) |
| A field sheet in the view during a run, or a map on the HUD. | The text of world 49 said that the sheet does not show during a run. The HUD has only the compass. World 58 has the sheet behind the key M. A map that is always on the HUD is still not built. | Not built (49), changed in 58 |
| A point or an arrow on the sheet at the place of the adventurer. | The text has a thick outline of the floor. A point gives the answer, and the outline leaves the read of the place to the player. | Not built (58) |
| A sheet that stops the world while it is open. | The text says that the world does not stop. A reviewer saw the price: the panel can cover the eye of the Listener. | Not built (58) |
| A catch that ends the run at once, with one heavy sound. | The clean rule of worlds 5 to 49. A reviewer preferred it: a locked moment with a turn and a fade is against the restraint of the owner. If the moment is too much, make it shorter. | 5 to 49, changed in 50 |
| A key that saves the run in the moment of the catch. | The text says that a catch is not undone. | Not built (50) |
| A black panel over the view for the fade. | The fade of the exposure lets the glow of the eye go last, as the text asks. | Not built (50) |
| A direction for the clunk of the lock. | The text says that the clunk stays in the middle: the plate is at the feet of the adventurer. | Not built (51) |
| A grind that a wall makes more quiet, as a step of the Listener. | The text gives no rule for a wall. The slab is two rooms away at each time, so a wall is always between. | Not built (51) |
| A thud from below for a wrong number of pulls. | The text says that no thud plays. The thud is the sign of the true answer only. | Not built (52) |
| A rope of more than one part, so that the swing has a curve. | The text says that the rope is one straight cylinder, as before. It turns about its top end. | Not built (52) |
| A Listener that walks home with its back to the adventurer. | In the hunt it keeps its face to the adventurer. It does the same on its way home, so the rule of the eye is the same. | Not built (53) |
| A Listener that goes home also while the adventurer sees its eye. | The text says that it goes home by its own rule. It stands while the eye is on the screen. | Not built (53) |
| A plinth or a sleeper in the coal light of the glass. | The text says that the lantern keeps this reveal. The coal shows only her things. | Not built (54) |
| An arrow in the glass that points to the right. | The owner does not want an arrow. A haze that grows toward the right edge does the same work. | Not built (54) |
| A sleeping Listener that is dead stone, with no motion. | W22 of worlds 5 to 54. A reviewer preferred it: a sleeper that moves stretches "closed is asleep". The body still does not move. | 5 to 54, changed in 55 |
| A sleeping Listener that turns its body, or that opens its eye a little. | The text says: only the head, and the eye stays closed. | Not built (55) |
| A final text of the journal in the voice of Orla Venn (the idea that lost the draw). | It fills default D9, and it is free for a later change. | Not built (55) |
| An eye of the Listener at a fixed height of 1.9 m, and the advice "look up a little". | D25 of worlds 5 to 55. The eye was above the screen nearer than 0.6 m with a level look. The head bows now. | 5 to 55, changed in 56 |
| A larger field of view, or a lower figure, to keep the eye on the screen. | The text changes the figure only at its head. The field of view and the sizes stay. | Not built (56) |
| A plug that opens after the right knock. | The text says that the plug does not open. The knock is an answer, and not a key. | Not built (57) |
| A different answer scheme at the plug than at the rope. | The text uses the groups of the rope. A reviewer saw that the two are close. One signal for the one below is simpler to learn. | Not built (57) |
| A round compass dial. | A strip was the smaller and clearer form. | Not built (3) |
| The body of the Listener hides its own eye, and the figure turns to the player. | The smaller change was that only walls hide the eye. | Not built (9) |
| A lantern that makes no shadow. | The posts make shadows since world 18, and faint ones since world 19. | 17, removed in 18 |
| Letters as hotkeys of the tabs (P, W, S, C). | W and S are keys of a run. The digits 1 to 4 have no conflict. | Not built (0.15.1) |

# Open ideas

These ideas are in the record or the lore, and no world has them. They are not canon.

| Idea | Source |
|---|---|
| The deep shaft to the north of the Survey Gallery, behind the plug. | The survey sheet (world 16) |
| The round room below, with its twelve eyes, and the one who cuts the straight strokes. | The sheet in chalk (world 26) |
| A second thing to send down to her, or a way to answer her sheet. | The tube and the rope (world 26) |
| The round room itself, with its plinths, and what comes when a second figure wakes. | The last sheet (world 29) |
| The one who cuts the tally, and the next stroke of the top row. | The tally in the shaft (world 27) |
| What she writes below with coal, again and again, and a sound at the bore that changes with more states. | The listening bore (world 36) |
| Whom the first stroke at the threshold counts, and a tally there that remembers earlier runs (this needs a change to the server). | The tally of the threshold (world 37) |
| A direction for one more sound: the tap at the threshold, or the rope. | The steps of the Listener (world 38) |
| The place above the hole in the roof of the Shaft Head. | The Shaft Head (world 24) |
| The final text of the journal, from Antigravity. | Default D9 |
| A hint that makes the Listener easier to notice before the take, other than the chalk sign. | Change 9 gave two options, and world 8 built one. |

# Notes for the next designer

- Before a new sign, look at the sheets of the line art. A fifth hand in the world needs a reason.
- Before a new colour, look at the palette. Blue-green, orange and pale blue have meanings.
- When a change rejects an option, write it in the table "Ideas that we did not keep" in the same job.

[^evolution]: `docs/EVOLUTION.md`, the change log, the defaults and the version history.
