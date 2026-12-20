---
type: Design
title: Sound
description: Each made sound of the world, how the code makes it, its character, and the rules for a new sound.
tags: [design, sound, audio]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T20:00:00Z }
sources:
  - { id: view18, resource: amendment-3d/worlds/18/view.js }
  - { id: evolution, resource: amendment-3d/docs/EVOLUTION.md }
---

# How the world makes sound

- Until world 58, the world had no sound file: the view made each sound with the Web Audio API.[^view18]
- Since world 59, each sound is a recorded sound: a file that ElevenLabs (model Sound Effects v3) made from a text. The owner asked for this, because the made sounds were rough. The files are in `assets/` of the world, and `assets/sounds.json` names each one, with its takes, its level, its loop points and its text.
- The made sound stays in the code behind each recorded sound. It plays when a file is missing.
- A recorded sound keeps each rule of the made sound in the table below: the moment, the level, the pan and the filter of a direction, and the lower pitch of a refusal. The column "How" of the table tells the made sound.
- A sound that repeats has two takes or more. Each shot selects another take and changes the speed by up to 3 %.
- Each file is mono, 44.1 kHz, with no silence at its two ends and one loudness (an RMS level of -24 dB, with no peak above 0.9). The level in the table then sets how loud the sound is in the world.
- A loop file holds its start again after its end, so the two loop points are in sound and the padding of the MP3 format makes no gap.
- Most sounds are noise through a filter, with a level that changes in time (the function `noiseSound`). Some sounds are a few tones.
- Each sound obeys the preference "sound" of the user.
- A browser gives no sound before the first click or key. Thus the first sound of a run comes after the player moved.

# The three families

| Family | How | Character |
|---|---|---|
| Stone | Low noise, below 400 Hz, or low tones | Heavy and short. A stone that moves grinds. |
| Metal and glass | High, short tones or high noise, above 1400 Hz | Small and clear. |
| Air and paper | Noise in a band | Soft. |

# The recorded sounds

| Sound | Takes | Used for |
|---|---|---|
| foot | 3 | A footstep of the adventurer, and each echo of it. The soft step from below |
| stone_step | 3 | A step of the Listener |
| paper | 2 | The journal, a page, the field sheet |
| stone_tone, lid_tick, dull, rasp_loop | 2 each | A wall eye: it opens, its lid falls, the eyes close, a lid lifts |
| grind | 2 | A slab that sinks, near or far, with its direction |
| wake, grit_loop, caught | 2 each | The Listener: it wakes or sleeps, its head turns, it reaches the adventurer |
| scrape, clunk, release | 2 each | The plate: a step on it, the lock with its bolts, the far bolts |
| bar, door_creak, door_try, latch, clack | 2 each | The service door and the pedestals |
| chalk, coal_scratch, chisel, chalk_tick, steel | 2 each | A mark: chalk, coal, a cut stroke, chalk on wood, the flint and steel |
| rope_creak (3), far_thud, clink, brass_knock, brass_click, brass_creak | 2 each | The rope, the lantern and the brass things |
| stone_knock, hollow_tail | 2 each | A knock at the plug, and the space behind it |
| fall | 2 | A landing in a pit |
| hiss, whoosh, flutter_loop | 2 each | A flame: it dies, it starts, it flutters in the draught |
| hum_loop, breath_loop, leaves | 2, 2, 1 | The wind of the gallery, the air of the bore, the leaves at the entrance |

- The clink of the iron ring has no file of its own: two takes were silent. It is "clink" at a higher speed.
- Claude Code did not hear the files. It selected the takes by measure: one event for a sound of one event, and no silent file. The owner must listen and name each sound that is wrong.

# Each sound

| Sound | Event | How | Since |
|---|---|---|---|
| Footstep | The adventurer walks 0.75 m (0.95 m in a run) | A soft tap of leather: white noise of 0.05 s through a band filter at 900 Hz, level 0.225. Each second step is 8 % lower. The kind of the place gives the echoes: see "Footsteps and places" below. Before world 41: noise of 0.09 s, low pass at 520 to 680 Hz, each 0.8 m, the same at each place | world 1, new in world 41 |
| Paper | Within 2 m of the lectern | Two swishes in 0.55 s, band pass at 3400 Hz | world 2 |
| Stone tone | An eye opens | A low tone of 1.8 s: 65, 87 or 117 Hz. Each tone is higher than the one before. | world 4 |
| Stone rasp | The lid of a wall eye lifts, while the adventurer holds a look at it | Noise in a loop behind a band filter that goes from 300 Hz to 600 Hz with the progress. Level 0.105: 25 % of the stone tone. It stops when the hold ends | world 39 |
| Grit | The head of the sleeping Listener turns | The rasp of the wall eyes in a loop, with its band filter at 300 Hz, level 0.063: 15 % of the stone tone. It has the pan of a step of the Listener from the start of the turn. It stops when the head stops | world 55 |
| Stone rasp, at the return | The 2 seconds after the lantern goes back on its small plate | The same rasp, with the filter from 600 Hz down to 300 Hz, and then the soft stone tick | world 53 |
| Low tone, at the sleep | The Listener is home and sleeps again | The low tone of the waking, one fifth lower and at 60 % of its level, one time | world 53 |
| Stone rasp, at the take | The 2 seconds from the take of the lantern to the waking of the Listener | The same rasp, with the filter from 300 Hz to 600 Hz with the progress of the small plate. Then the wake tone plays | world 46 |
| Stone rasp, at the plate | The lid of the eye on the plate is up, and the Listener walks | The same rasp, with the filter from 300 Hz to 600 Hz with the progress of the plate. One rasp plays for the walls and the plate: the larger progress sets the filter | world 44 |
| Stone tick, at the plate | The lid of the eye on the plate falls shut: the Listener went away | The same tick | world 44 |
| Stone tick | A lid falls shut: the hold ended early | One knock of low noise of 0.07 s, below 900 Hz, level 0.16 | world 39 |
| Stone tick, lower | The wall refuses a full look in a wrong direction, with no open eye | The same knock, below 720 Hz | world 39 |
| Dull sound | The eyes close | Noise of 0.35 s, low pass at 150 Hz | world 4 |
| Grind | The north slab sinks; a door slides | Noise, low pass at 340 Hz, quiet | world 4, quiet since version 0.5.1 |
| Clink | The adventurer takes the lantern or sets it down | Two tones, 1480 and 2210 Hz, 0.4 s | world 5 |
| Wake tone | The Listener wakes | Two tones of 46 and 47 Hz with a slow beat, 2.5 s | world 5 |
| Stone step | The Listener walks 0.5 m | Noise of 0.16 s, low pass at 240 Hz. A nearer step is louder. Since world 38 it has a direction: see "Direction" below. | world 5, direction in world 38 |
| Caught | The Listener reaches the adventurer | Since world 50: one stone step at the level of a step at 1 m, in the middle of the two ears, at 3500 Hz. Then each sound of the world, and each sound from below, goes to 0 in 0.4 s. A lit lantern dies at 0.4 s with the hiss at 50 %, which does not go through the level of the world. After it, no sound plays. Before world 50: noise of 0.9 s, low pass at 120 Hz, at the end of the run | world 5, new in world 50 |
| Scrape | The adventurer steps on the plate | Noise of 0.22 s, low pass at 1100 Hz | world 12 |
| Clunk and bolts | The plate locks | A heavy noise at 110 Hz, then two short high sounds | world 12 |
| Far grind | The east slab rises | Noise of 2.5 s, low pass at 170 Hz, very quiet. Since world 51 it has a direction, a level that grows near the slab, and a quiet rough part: see "Direction" below | world 12, direction in world 51 |
| Latch | The south pedestal | Two short clicks | world 12 |
| Clack | A pedestal with no latch | A hollow noise of 0.14 s at 420 Hz | world 12 |
| Fall | The adventurer falls into a pit | Noise of 0.32 s at 190 Hz | world 12 |
| Wind in leaves | The first time near the daylight | High noise of 2 s that rustles, very quiet | world 15 |
| Hum | In the Survey Gallery | Low noise in a loop, below 150 Hz, without end | world 16 |
| Flutter | The lit lantern in the hand is in the draught, within 4 m of an opening of the gallery | White noise in a loop through a band filter at 500 Hz, with 9 pulses each second. The mean level is the draught value times 0.084: 30 % of the hiss. No direction. It stops with the draught, the flame or the hand | world 43 |
| Hiss | The draught blows the lantern out | High noise of 0.4 s, above 3200 Hz | world 16 |
| Hiss, soft | A torch of the first room dies, two times, 0.7 s apart | The hiss of the lantern at 50 % of its level (0.14), with no direction | world 42 |
| Whoosh | A torch lights the lantern | Soft noise of 0.7 s that grows and goes | world 16 |
| Knock on stone | The adventurer knocks at the plug of the gallery | White noise of 0.05 s through a band filter at 300 Hz, at the level of the clack. Then a hollow tail: a sine tone at 70 Hz that fades in 1.2 s, at 40 % | world 57 |
| Tap from below | The answer to one knock or two knocks, 3 s after the group ends | The knock sound at 50 %, behind the low filter of the sounds from below (700 Hz), with no tail. Two taps are 0.5 s apart. After the lowering, the far clink of brass follows each tap | world 57 |
| Scratch from below | The answer to three knocks or more | The far scratch of coal of the chamber bore, 0.3 s. No tap | world 57 |
| Knock and rattle | The adventurer tries the closed service door from the first room | A dull knock of wood: white noise of 0.09 s through a band filter at 180 Hz. After 0.06 s, two clinks of iron, 0.08 s apart: noise of 0.05 s below 1200 Hz, at 50 % of the knock. Then a quiet creak of 0.15 s below 260 Hz. No direction | world 47 |
| Bar and door | The adventurer lifts the bar of the service door | A scrape of wood of 0.3 s, a heavy clack at 300 Hz, and a low creak of 0.9 s while the door swings | world 20 |
| Chalk | The chalk map shows for the first time in a run | Three short strokes of dry noise in 0.6 s, below 3200 Hz, quiet (level 0.07) | world 21 |
| Steel | The adventurer strikes the flint in the camp | One sharp scrape of high noise of 0.11 s, below 5200 Hz. Two scrapes, 0.14 s apart, when the lantern lights; the whoosh follows after 0.3 s | world 23 |
| Creak | The adventurer pulls the rope, and each jerk of the answer | A noise of 0.38 s below 900 Hz, whose level shakes fast: fibre under load | world 24 |
| Creak and clink, too few | One pull: the rope goes tight and trembles, 3 s after the group ends | The creak at 50 % and one fifth lower (below 720 Hz), at the start. The clink of the ring at 30 % when the rope lets go, 1.7 s later. No thud | world 52 |
| Creaks and clink, too many | Three pulls or more: the rope swings, 3 s after the group ends | Two creaks at 50 %, 0.3 s apart, and the clink of the ring at 30 % with the first. No thud | world 52 |
| Ring | Each jerk of the answer | One quiet high tone of 0.3 s, at 1960 Hz | world 24 |
| Thud | Each jerk of the answer | A low noise of 0.7 s below 80 Hz: far, from below | world 24 |
| Brass knock | The rope goes tight, and each haul | Three short tones (540, 812 and 1290 Hz) behind a filter at 1400 Hz, for 0.45 s: brass on stone, far below. The level goes up with each haul | world 25 |
| Tick | The adventurer takes the chalk from the stool | One dry noise of 0.05 s below 2400 Hz: chalk on wood | world 26 |
| Send | The tube goes down with the chalk | The clink of the ring, and then the creak about each 0.4 s for 3 s, while the rope runs | world 26 |
| Lowering | The lantern goes on the rope and down the shaft | The metal sound of the lantern and the creak, and then the creak each 0.4 s for 11 s. The two jerks have the sounds of an answer | world 27 |
| Far bolts | The plate lets the Listener go, 2 s after the lantern is out of view | Two short iron sounds below 900 Hz, 0.26 s apart, and a stone scrape of 0.3 s: quiet and far (levels 0.07 to 0.09) | world 28 |
| Low tone, again | The adventurer comes within 3 m of the service door or the north doorway, after the release | The low tone of the waking, one time in the run: the sign before the danger | world 28 |
| Rope tight, soft | The rope goes tight with the rolled sheet, 10 s after the lantern is gone | The creak and the clink of the ring, with no brass knock. Each haul has the creak only, and the roll comes over the curb with the paper sound | world 29 |
| Chisel | One stroke is cut into the tally of the shaft, when the lowered lantern passes 2 m | One sharp tap of 0.045 s below 3600 Hz, and a small scrape of 0.18 s below 1500 Hz: quiet (levels 0.2 and 0.06) | world 32 |
| Chisel, at the threshold | One stroke is cut into the tally of the entrance passage, 2 seconds after the start of a run | The chisel sound of world 32 at 60 % of its level (0.12 and 0.036). The player hears it here first, and at the shaft later | world 37 |
| Chisel, at the exit | The tally strikes the stroke of the adventurer out, 0.5 seconds after the step into the exit. Also each new stroke after a way in again | The same chisel sound at 60 % | world 48 |
| Brass click | The adventurer puts the eye to the glass of the theodolite | Two high tones (2350 and 3520 Hz) of 0.09 s, quiet | world 33 |
| Coal scratch | The adventurer adds a stroke to the tally in the camp | One rough stroke of dry noise of 0.3 s below 2000 Hz, quiet (level 0.09) | world 34 |
| Brass creak | The glass of the theodolite turns | A quiet noise of 0.16 s below 1700 Hz, whose level shakes. At most one each 0.3 s. At a limit of the turn, the brass click plays one time | world 35 |
| Listening | The adventurer listens at the bore in the Listening Chamber | Each other sound of the world drops to 30 % in 0.3 s. A breath of air from below plays without end: low noise below 240 Hz | world 36 |
| Sounds from below | While the adventurer listens, in a cycle of 7 s | Four soft steps: since world 41, the tap of a footstep with the echo of a room (dull pats of 0.1 s below 300 Hz before). A scratch of coal of 0.3 s. After the lowering, one small clink at 1480 Hz. Each is behind a low filter at 700 Hz | world 36 |
| Step, in the glass | The shadow in the glass is 0.3 s past the middle of the strip, one time in a run | One tap of a footstep with the echo of a room, behind the low filter at 700 Hz, at half the level of a step at the bore (0.25) | world 45 |
| Paper, at the end | The end screen shows the field sheet, after a run that ended at the exit | The paper sound of the journal, one time | world 49 |
| Paper, at the sheet in a run | The key M opens the field sheet | The paper sound of the journal, one time. The close has no sound | world 58 |
| Paper, at the tube | The panel of the note opens | The paper sound of the journal | world 25 |
| Hum, louder | In the Shaft Head | The hum of the gallery at 1.6 times its level. In the way to the room it has its usual level | world 24 |

# Footsteps and places

Since world 41, the step of the adventurer tells the kind of the place. The simulation gives the kind in the event "foot" (the function `groundOf`). The numbers are in `MAP.footsteps`.

| Kind | Places | Sound |
|---|---|---|
| Room | The first room, the Listening Chamber, the Draught Room, the gallery, the camp | The tap, and one echo after 0.09 s at 30 %: open |
| Narrow way | Each floor that is 1.2 m wide, and each doorway | The band filter at 1400 Hz, and one echo after 0.03 s at 50 %: tight and near |
| Exit | The last 0.7 m of the entrance passage | The tap with no echo: dry, as in open air |
| Shaft Head | The room of the shaft | Two echoes, after 0.18 s at 40 % and after 0.36 s at 20 %: the shaft answers |
| Wood | The floor and the steps of a pit | A hollow knock of 0.08 s at 220 Hz, with no echo |

- An echo is a copy of the tap, later and more quiet. It is not a reverb: the world has no reverb.
- The step is a band and not the answer: it says "a narrow way", and not which one.
- The step of a person is a tap. The step of stone is heavy and low. The steps from below at the bore are taps, so the ear knows that a person walks there.
- Keep the step quiet. It plays many times in a run, and it must not tire the ear.

# Direction

Two sounds have a direction: the stone step of the Listener (world 38), and the far grind of the east slab of the Listening Chamber (world 51). Each other sound has the same level in the two ears.

- The grind of the east slab has its source in the middle of the slab. The function `grindSound` gives its pan (0.85 times the sine of the bearing), its filter (1800 Hz in front, 500 Hz behind) and its level (1 at 8 m or more, to 2 at 1 m).
- The grind lasts 2.5 seconds, so it follows the look and the place while it plays. Each value glides to its new value in 0.1 seconds. A short sound, as a step, has one value and no glide.
- The grind has the heavy body below 170 Hz and a quiet rough part above 400 Hz at 35 %, for the same reason as the step.

The rules of the step:

- The simulation gives three values for each step, with the function `stepSound`: a pan, a filter frequency and a level factor.
- The pan is 0.85 times the sine of the bearing of the Listener from the look. It is never 1: each step plays a little in the two ears.
- In front (a bearing of 90 degrees or less), a low-pass filter is at 3500 Hz. Behind, it is at 700 Hz: dull and low.
- If a wall hides the eye of the Listener, the step has 60 % of its level.
- The step has two parts: the heavy body below 240 Hz, and a quiet rough part above 600 Hz at 35 %. The filter at 700 Hz removes the rough part. Without that part, the front and the back would sound the same.
- The values do not glide between two steps. A browser with no stereo panner plays the old step.
- A direction is a signal, not the answer: it says where the Listener is, and the player must still turn and see its eye.

# The character

- The rooms are quiet. A sound is an answer to an action or a sign of danger.
- A danger has a sound before it hits: the wake tone comes 2 seconds after the take, and each step of the Listener has a sound. Since world 43, the draught has the flutter of the flame before it blows the lantern out.
- A refused action has an answer too: the dull sound, the clack, the lower tick of the wall (world 39), the knock and the rattle of the barred door (world 47), the hold and the swing of the rope (world 52). The far thud is only for the true answer of the rope.
- An action that takes time has a sound while it goes on: the rasp of the lid in the 1.5 seconds of a look (world 39).
- Sounds in a row can rise: the three stone tones go up, so the player hears progress.
- A far thing is quiet and low. A near thing is louder.
- A thing behind the adventurer is dull, and a thing behind a wall is more quiet (the steps of the Listener, world 38).

# Rules for a new sound

1. Make it with the Web Audio API. Do not add a sound file.
2. Select the family first: stone, metal and glass, or air and paper.
3. One event has one sound. Do not put two sounds on one event, apart from a short second part (the bolts after the clunk).
4. Keep it quiet. In version 0.5.1, the grind of the slab was too loud and clipped, and its level went from 0.5 to 0.1.
5. A sound with no end (the hum) is only for a place, and it stops when the adventurer leaves the place.
6. Give each action an answer, also a refused action.
7. Add the sound to the table of this page.
8. Send each sound through the function `out` of the view, and not directly to the output. Since world 36, the listening makes each sound of the world quiet with this one level. Only the sounds from below go around it, through `below`.

# Music

Empty for now. No world has music. The owner did not ask for music.

[^view18]: `worlds/18/view.js`, the part "Sound": `footstep`, `paper`, `stoneTone`, `noiseSound` and the functions after it.
