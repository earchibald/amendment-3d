# Amendment 3D: evolution record

This document tracks the world as it changes. Git holds the version history of this file and of the game.

- Game: a local web service. `README.md` gives the start command.
- Description of the world in force: `worlds/<n>/notes.json` of the active world. The World tab of the service shows it.
- Current version: **0.21.0**
- Current world: **21**

## Version scheme

- The **world number** increases by one each time the world changes. Each world has its own directory, `worlds/<n>/`.
- The **version** is `major.minor.patch`. A change to the world increases `minor`. A technical change with no new world increases `patch`.
- The server has its own version, `SERVER_VERSION` in `server/config.js`. It increases when the API or the stored data changes.

## The fixed points

A change can replace each part of the world, but not these three points. They are the starting condition of the game.

| No. | Fixed point |
|-----|-------------|
| F1 | The player is an adventurer and sees the world in first person. |
| F2 | The world has an entrance. A run ends when the adventurer goes out through it and confirms with the key for "use" (F from world 11, E before). That ending has no winner and no loser. |
| F3 | After a run, the player can propose one addition or one change, ask the advisors for input, and put the change in the queue. |

## The world in force (world 21)

| No. | Feature | Source |
|-----|---------|--------|
| W1 | The world is one stone room. It is 8 m wide, 6 m long and 3 m high. | Initial specification |
| W2 | The entrance is a doorway in the south wall. A passage of 3 m goes from the doorway to the daylight. The passage is 1.2 m wide and 3 m high. A stone door frame closes its south end, 3 m from the doorway. The opening of the frame is 0.8 m wide and 2.2 m high. A plane of warm white-gold light fills it: the daylight. It is brighter in the middle and softer at the edges. The adventurer cannot go through it. | Initial specification, change 15 |
| W3 | A run starts just inside the doorway. The adventurer looks into the room, and the entrance is behind. | Initial specification |
| W4 | When the adventurer goes out through the entrance and presses F, the run ends. No player wins, and no player loses. | Initial specification, issue 1 |
| W5 | Two torches light the room. One is in the middle of the east wall, and one is in the middle of the west wall. | Initial build, change 4 |
| W6 | After each run, the player can propose one addition or one change to the world. | Initial specification |
| W7 | A stone lectern stands in the middle of the room. It is 1.1 m high. An open book lies on it, and a small warm light glows over the book. | Change 1 |
| W8 | When the adventurer comes within 2 m of the lectern, a soft paper sound plays and the text "F: Read" shows. | Change 1 |
| W9 | F opens a parchment panel in the middle of the screen. F again closes the panel, and a movement closes it. | Change 1 |
| W10 | The panel shows the last page of the field journal of Orla Venn. The page says that the room was not empty when she arrived, and that the north wall was a door. The page ends in the middle of a sentence. | Change 1 |
| W11 | At the start of each run, one line of text shows: "Find out what happened to Orla Venn." | Change 1 |
| W12 | A compass is at the top of the view during a run. It is the first instrument of the head-up display (HUD). Its marks move when the adventurer turns, and the pointer in the middle shows the direction of the look. At the start of a run, the adventurer looks north. | Change 2 |
| W13 | A torn journal page lies on the floor in the north-east corner, below a small warm glow. Within 1.5 m, the text "F: Read" shows, and F opens the parchment panel. The page says: "Stand at the book. Look east, then west, then north. Hold each look for a breath. The wall will hear you." | Change 4 |
| W14 | A stone eye is carved in the middle of the east wall, the west wall and the north wall, at a height of 1.6 m. Each eye is closed at the start of a run. On the east wall and the west wall, the eye is below the torch. | Change 4 |
| W15 | The first puzzle, the three sightings: the adventurer stands within 2 m of the lectern and keeps the compass pointer within 10 degrees of E for 1.5 seconds. The east eye opens and glows orange, a low stone tone plays, and the E mark of the compass becomes orange. Then the same occurs for W, and then for N. Each tone is higher than the one before. | Change 4 |
| W16 | If the adventurer holds a wrong direction of the three for 1.5 seconds, or goes more than 2 m from the lectern, all open eyes close with a dull sound, and the order starts again. Other directions do nothing. | Change 4 |
| W17 | When the north eye opens, the view shakes a little, a grinding sound plays for 3 seconds, and a slab in the middle of the north wall sinks into the floor. The slab is 1.2 m wide and 2.2 m high. It stays open until the run ends. | Change 4 |
| W18 | Behind the slab is a dark passage, 1.2 m wide and 4 m long. It goes north and opens into the Listening Chamber. | Change 4, change 5 |
| W19 | The Listening Chamber is the second room. It is 6 m wide, 5 m long and 3 m high. The dark passage meets the middle of its south wall. The chamber has no torch. | Change 5 |
| W20 | The lantern of Orla Venn stands on the floor at the middle of the north wall of the chamber, 0.5 m from the wall. It is a brass lamp, 0.2 m wide and 0.24 m high: a base, four corner posts, a pyramid roof and a wire ring. Four glass panes are between the posts. One pane has dark soot, and a finger rubbed an open eye into the soot. That pane looks into the room. A small bright flame burns in the middle, with a round glow. Its warm orange light reaches 3 m. | Change 5 |
| W21 | Chalk words are on the north wall above the lantern, at a height of 1.4 m: "It walks when you do not look. Do not turn your back. O.V." To the left of the words is a chalk sign: an open eye, and an arrow that points left, to the corner where the Listener stands. It tells where to look when you take the lantern. | Change 5, change 9 |
| W22 | The Listener stands in the north-west corner of the chamber, 0.8 m from each wall. It is a stone figure, 1.7 m high, with a stone ball as its head. One closed eye is carved on the head. It does not move while the lantern is in its place. | Change 5 |
| W23 | Within 1.5 m of the lantern, the text "F: Take the lantern" shows. F takes it. The adventurer now carries it: the same lamp hangs in the world at the right hand, 0.35 m to the right of the eye, 0.35 m below it and 0.5 m in front of it. Its light reaches 5 m around the adventurer. It bobs and swings a little in a walk, it follows a turn a moment later, and it comes to rest when the adventurer stands. It is the first thing that the adventurer can carry. | Change 5, change 17 |
| W24 | Two seconds after you take the lantern, a low tone plays, and the eye of the Listener opens and glows pale blue. For 0.25 seconds after its eye opens, the Listener does not hunt: it does not walk, and it does not end the run. | Change 5, change 10 |
| W25 | You see the Listener when its eye is in your field of view: the eye is in the picture on your screen, between the four edges, and no wall is between you and the eye. A wall hides it: then the Listener can walk, also when you look in its direction. While you see it, it stands still and makes no sound. | Change 5, change 8, change 10 |
| W26 | The Listener moves closer only while you do not see its eye: the eye is not in your field of view, or a wall hides it. Then it walks to you at 6 m/s. This is faster than your run. Each 0.5 m, you hear one heavy stone step. A nearer step is louder. The Listener turns its eye to you. | Change 5, change 8 |
| W27 | If the Listener is 0.8 m or less from you while you do not see its eye, the run ends with "The Listener reached you." This ending has no winner and no loser. | Change 5, change 8 |
| W28 | The Listener follows you through the dark passage and the stone room. It cannot go into the entrance passage. To leave with the lantern, walk backward to the entrance and keep the eye of the Listener on your screen. Each time that a wall hides it, it follows until you see it again. The lectern is in your way. | Change 5, change 8, change 10 |
| W29 | No exit ends the run at once. At the end of the entrance passage, the text "F: Leave the dungeon" shows. F ends the run. If the adventurer steps back out of the exit, the text goes away and the run continues. | Issue 1 |
| W30 | An undefined area is a way into a place that no change has built, for example an open end of a passage. It is an exit too. In it, the text "F: Go into the dark" shows, and F ends the run with "You went into the dark." This ending has no winner and no loser. World 20 has one undefined area: the way behind the archway in the east wall of the Survey Gallery. | Issue 1, change 12 |
| W31 | Q turns the adventurer 90 degrees to the left (counterclockwise). E turns 90 degrees to the right (clockwise). The two keys turn at each place, also when a text for F shows and while a panel is open. | Change 11, owner request |
| W32 | F is the key for "use": it reads, it takes, and it confirms an exit. Each text for it starts with "F:", for example "F: Read". When no text shows, F does nothing. | Owner request |
| W33 | A square stone plate is in the floor of the first room, in the south-west part. It is 1.2 m by 1.2 m and 0.04 m above the floor. Its centre is 2 m from the west wall and 1.8 m from the south wall. A closed eye is carved on it. | Change 12 |
| W34 | When the adventurer steps on the plate, it sinks 0.01 m with a brief stone scrape. When the adventurer steps off, it comes back. The adventurer is too light to lock it. | Change 12 |
| W35 | When the centre of the Listener comes within 0.5 m of the centre of the plate, the plate sinks 0.08 m below the floor with a heavy stone clunk, and iron bolts lock it. The eye of the Listener changes from pale blue to dim amber. The Listener then stands still for the rest of the run: it does not hunt, it does not walk, and it cannot end the run. It stays solid. | Change 12 |
| W36 | One second after the clunk, a stone grind plays for 2.5 seconds, far away. In the middle of the east wall of the Listening Chamber, a slab of 1.2 m by 2.2 m rises into the roof. The view does not shake. | Change 12 |
| W37 | Behind the slab is a dark east passage, 1.2 m wide, 1.5 m long and 3 m high. It goes into the Draught Room, the third room. The room is 6 m from west to east, 5 m from north to south and 3 m high. It is as dark as the Listening Chamber. The passage meets the middle of its west wall. | Change 12 |
| W38 | A stone door with iron bands, 1.2 m wide and 2.2 m high, is in the middle of the east wall of the Draught Room. Chalk words are above it: "Lamp-light shows the chalk; only the dark shows the coal. O.V." | Change 12 |
| W39 | Three stone pedestals, 0.4 m square and 1 m high, stand in a line from north to south, 2 m from the east wall. Their centres are 1.5 m apart. In the light, the three look the same: plain grey. | Change 12 |
| W40 | The floor has two open pits, each 1.6 m by 1.6 m. The first is 1.8 m east and 1.2 m north of the west doorway. The second is 3.4 m east and 1.2 m south of it, in front of the south pedestal. In a pit, the eye of the adventurer is 1.2 m lower. Wooden steps at the west edge go out. | Change 12 |
| W41 | Chalk marks on the floor show the way between the pits, to the pedestals and to the door. A mark shows only in the light of the lantern: within 5 m of the adventurer who carries it, or within 3 m of the lantern that stands. | Change 12 |
| W42 | A stone shelf, 0.5 m wide, 0.4 m deep and 1 m high, stands at the west wall, 1 m south of the passage. Within 1.5 m, while the adventurer carries the lantern, the text "F: Set down lantern" shows. F puts the lantern on the shelf, where its light reaches 3 m. Then the text "F: Take the lantern" shows, and F takes it again. A small chalk drawing of a lantern, 0.3 m wide, is on the wall directly above the shelf. It has no arrow and no words. | Change 12, change 14, owner request |
| W43 | When the lantern stands on the shelf and the adventurer is more than 3 m from it in the Draught Room, the adventurer is in the dark. Then coal glows blue-green in two places. Thick veins glow on one pedestal only, the south one, with a soft halo that shows from each place in the room. They mark the latch. A thin seam of coal glows on the rim of each pit, so the outline of the two pits shows in the dark. | Change 12, change 14 |
| W44 | Within 1.5 m of a pedestal, the text "F: Press" shows. At the south pedestal, F clicks a latch, and the door slides open in 2 seconds. At the north or the middle pedestal, F gives a hollow clack and does nothing. | Change 12 |
| W45 | Behind the open door, a dark passage of 1.5 m goes east into the Survey Gallery, the fourth room. The entrance in the first room works as before. | Change 12, change 16 |
| W46 | The Survey Gallery is 5 m from west to east, 8 m from north to south and 3 m high. It is dark. The passage meets the middle of its west wall. A low wind hum plays in it without end. | Change 16 |
| W47 | Three iron vents are in the east wall, 2 m apart. Pale grey dust comes out of them and goes west across the room. Thin seams of coal glow blue-green along the edges of the floor, so the adventurer sees where the walls are. | Change 16 |
| W48 | If the adventurer goes into the gallery with the lit lantern in the hand, the draught blows it out at once, with a sharp hiss. The flame, its glow and its light go off at once, and the panes look dark. The wick is a red point that fades in 3 seconds, and ten grey points of smoke rise from the roof and fade in 2 seconds. When a torch lights the lantern again, the flame grows to its full size in 0.4 seconds. | Change 16, change 17 |
| W49 | When the adventurer carries the unlit lantern within 1.5 m of one of the two wall torches in the first room, it lights again with a soft whoosh. A lantern on the shelf of the Draught Room stays lit, because it does not go into the gallery. | Change 16 |
| W50 | A wooden survey table stands in the middle of the gallery: 1.4 m by 0.9 m, and 0.9 m high. A lump of coal in a brass dish glows blue-green on it, with a dim light of 2.5 m. A brass theodolite on a small tripod points at the north wall. | Change 16 |
| W51 | Within 1.8 m of the table, the text "F: Read" shows. F opens the parchment panel "Orla’s survey sheet": "The draught blows from a deep shaft to the north. My lamp dies at the threshold, so I work by phosphor coal. Tomorrow I break the seal on the shaft—and unbar the south service door back to the entry hall so I need not pass that stone thing again. O.V." | Change 16 |
| W52 | In the middle of the north wall, a stone plug closes an arch of 1.4 m by 2.4 m. Three wavy lines are carved on it, from top to foot. It has no text for F, and it does not open. | Change 16 |
| W53 | In the middle of the east wall, below the middle vent, an open dark archway of 1.2 m by 2.2 m goes 1.2 m to an undefined area. The text "F: Go into the dark" shows there, and F ends the run with "You went into the dark." This ending has no winner and no loser. | Change 16 |
| W54 | The torches, the lantern and the daylight make shadows. A wall stops the light of a lamp. The lectern, the pedestals, the table and the Listener each have a shadow. With the lantern in your hand, the shadow of the Listener is on the wall behind it. | Request of the owner |
| W55 | The view adapts to the light as an eye does. In a dark place, the view gets brighter in about 4 seconds. In a bright place, it gets darker in about 1 second. No place is fully black: a dark place has a weak, cool light, and you see the form of its walls. | Request of the owner |
| W56 | The lantern in your hand lights the room around you, to its walls. Its light is at your right hand, so you see the shadows that it makes. A lantern that stands lights the area around it. | Request of the owner |
| W57 | The light of the lantern is at its flame, in the cage. The four posts make shadows from it: four faint, soft lines go out from the lantern across the floor and the walls. With the lantern in your hand, the lines sway on the walls as you walk. The base makes no shadow. | Change 17 |
| W58 | Each bright thing has a soft light around it, a bloom: the flames of the torches, the flame and the panes of the lantern, the plane of daylight, the coal, the open eyes of the walls and the eye of the Listener. The bloom is weak. A wall in the light of a lamp does not bloom. | Request of the owner |
| W59 | In the south wall of the Survey Gallery, 0.6 m from the west wall, is an open dark doorway: 1.2 m wide and 2.1 m high. A part of the pale dust from the vents turns there and drifts through the doorway. The doorway has no lamp and no text. | Change 18 |
| W60 | Behind the doorway is the service passage: 1.2 m wide and 2.5 m high, of plain dark stone. It goes 7.3 m south, and then 9.2 m west. It has no lamp. | Change 18 |
| W61 | At the west end of the passage is a wooden service door with two iron bands, 1.2 m wide and 2.1 m high. It is in the east wall of the first room, 1.5 m north of the south wall. A wooden bar lies across the door on the side of the passage. | Change 18 |
| W62 | Within 1.5 m of the bar, in the passage, the text "F: Lift bar" shows. F slides the bar aside with a heavy clack, and the door swings open into the passage. It stays open until the run ends. Then the passage connects the gallery and the first room. | Change 18 |
| W63 | From the first room, the closed wooden door shows in the east wall, south of the eye and the torch. It has no text and no use from that side. The Listener cannot go into the service passage. | Change 18 |
| W64 | A wooden stool stands at the north wall of the service passage, 3 m east of the service door: 0.3 m square, 0.4 m high, of pale wood. A white lump of chalk lies on it, and a pale smear of chalk dust is on the floor around it. They show with no lantern. The stool is solid, and it has no text. | Change 19 |
| W65 | Above the stool, the wall has a chalk map by Orla Venn: 2.6 m wide and 2 m high, with its centre 1.4 m above the floor. It shows only while the adventurer carries the lit lantern in the west part of the passage, within 5 m of its centre. It fades in over 0.5 seconds and fades out over 0.5 seconds. With no lit lantern, the wall is plain stone. | Change 19 |
| W66 | The map is a plan of the rooms, with north up, at 0.1 m for each metre, with no words and no letters. White lines of an unsteady hand show each room and each passage, with gaps for the doorways. Signs: a square at the plate, an open eye in the north-west corner of the chamber, two squares for the pits, three wavy lines at the plug, and a short line across the service door. | Change 19 |
| W67 | A line of chalk dashes on the map goes from the entrance through the first room, the chamber, the Draught Room and the gallery, and out through the east archway. Behind the archway are five steps of a stair that goes down, and the dashes end on it. No dashes come back, and no dashes are in the service passage. | Change 19 |
| W68 | The first time in a run that the map shows, a quiet sound of chalk on stone plays for 0.6 seconds. | Change 19 |

The story of the world: the adventurer is the apprentice of the mapmaker Orla Venn. She went into this room one month ago to map it, and she did not come out.

## Defaults (world 21)

| No. | Default |
|-----|---------|
| D1 | The adventurer walks at 3.2 m/s and runs at 5.2 m/s. The eye height is 1.6 m. |
| D2 | The adventurer cannot go through a wall, the lectern or the Listener. The adventurer slides along them. |
| D3 | The exit starts 2.3 m after the doorway, in the passage. It is 0.7 m long and goes to the plane of daylight. The body of the adventurer can be at each place of it, up to the plane. The centre of the adventurer stops 0.3 m before the plane, because the adventurer has a radius of 0.3 m. |
| D4 | The lectern is 0.6 m wide and 0.5 m deep. The 2 m are from the centre of the adventurer to the centre of the lectern. A run starts 2.1 m from the lectern. |
| D5 | The paper sound plays each time that the adventurer comes within 2 m of the lectern. It does not play when the panel opens, and it does not play at the torn page. |
| D6 | W, A, S, D and the arrow keys up and down close the panel. A look with the mouse or a turn does not close it. F does not open the panel while the adventurer moves. |
| D7 | The start line shows for the first 8 seconds of a run, below the compass. |
| D8 | The north wall looks like a usual wall with a carved eye until the slab sinks. |
| D9 | The journal text on the lectern is a temporary text of 84 words. Claude Code wrote it from the outline, because the job could not run agy. Gemini must write the final text. The words of the torn page come from the change text of the player. |
| D10 | The compass is a strip, not a dial. It shows 120 degrees of the horizon, with a mark each 15 degrees and the names N, NE, E, SE, S, SW, W and NW. The mark for north is white. Orange is only for the mark of an open eye. |
| D11 | The compass shows always during a run, also when the journal panel is open. It does not show the entrance, the lectern or the torn page. |
| D12 | The HUD has only the compass. Each other instrument needs its own change. |
| D13 | The two torches moved to the middle of their walls, at a height of 2.3 m. Before, they were 1.2 m to the north of the middle, at 1.9 m. Thus each eye is in the middle of its wall and below its torch. |
| D14 | The north eye is on the slab. It sinks with the slab. |
| D15 | The torn page is 0.6 m from the east wall and 0.6 m from the north wall. Its glow is 0.4 m above the floor. The title of its panel is "A torn page of the journal". |
| D16 | A look has one effect. After a sighting or a wrong look, the adventurer must look away before the same direction counts again. A direction whose eye is open does nothing. |
| D17 | A wrong look makes the dull sound only when an eye is open. With no open eye, a wrong look does nothing. |
| D18 | The puzzle also works while the adventurer moves and while a panel is open, if the adventurer is within 2 m of the lectern. Only the compass direction counts: a look up or down has no effect. |
| D19 | The slab blocks the adventurer until it is fully down, 3 seconds after the north eye opens. The view shakes 8 mm at most during these 3 seconds. |
| D20 | The passage starts behind the north wall, which is 0.3 m thick. Its walls, floor and roof are darker than the room, and it has no lamp. Its roof is 3 m high, and the opening in the wall is 2.2 m high. |
| D21 | After the slab opens, the three eyes stay open and the three compass marks stay orange until the run ends, also away from the lectern. |
| D22 | The server cut the change text of world 5 after the words "While it is not look". No copy of the full text exists. Claude Code wrote the rule for the time when you do not look (W26, W27, W28) and the defaults D23 to D30. An advisor wrote the part before the cut. |
| D23 | The Listener walks at 6 m/s. The adventurer walks at 3.2 m/s and runs at 5.2 m/s. Thus its eye in your view is the only defence when the Listener is near. |
| D24 | The Listener goes around walls and the lectern on the shortest way. In the dark passage, it fills the way: you cannot go past it there. |
| D25 | A Listener whose eye you see is safe to touch. It is solid, and it catches you only while its eye is not in your view. Its eye is at 1.9 m, above your eye. Nearer than 0.6 m, with a level look, the eye is above the top of your screen: look up a little. |
| D26 | The lantern cannot go back to its place, and no action puts the Listener to sleep again. A new run starts with the lantern in its place and the Listener asleep in its corner. |
| D27 | The Listener stops 0.4 m north of the south doorway of the stone room. In the entrance passage, 0.8 m or more from the doorway, you are safe. |
| D28 | The lantern has no use other than its light. The run ends in the same way with the lantern and without it. |
| D29 | A look up or down counts for the Listener: if you look at the floor or at the roof, its eye can go out of your view. The Listener can catch you while a journal panel is open, and a panel does not hide its eye. |
| D30 | The chamber starts directly at the north end of the passage. Its south wall is 0.3 m thick and is on both sides of the passage. The Listener looks south before it wakes. The take of the lantern makes a short metal sound. |
| D31 | An object in range wins over the exit: F then uses the object. No exit of world 21 has an object in range. |
| D32 | F confirms an exit only when the text already showed before the key press. F in the same moment as the step into the exit does nothing. |
| D33 | The confirmation is the text and F. No second question follows. The text has the same place and style as the text of an object. |
| D34 | An undefined area that has no text of its own shows "F: Go into the dark". It ends the run with the ending "unknown", unless the map gives it another ending. The view draws nothing more for it: the dark beyond the open end is the empty scene. |
| D35 | The Listener stops 0.4 m north of the south doorway (D27). The exit starts 3 m south of that line. Thus the Listener cannot reach the adventurer while the text "F: Leave the dungeon" shows. |
| D36 | This change comes from GitHub issue 1 of the owner, not from a change in the queue. Claude Code wrote the texts "F: Leave the dungeon" and "F: Go into the dark", and the ending "You went into the dark." |
| D37 | The field of view is the picture on the screen. From its top to its bottom, it is 72 degrees. Its width follows the shape of the window: 104 degrees for a window of 16 to 9. A wider window sees more to the left and to the right. |
| D38 | The eye is in view when its centre is in the picture. The eye is on the front of the head of the Listener, 1.9 m above the floor. |
| D39 | A wall hides the eye, and the slab hides it until it is down. The lectern is 1.1 m high and does not hide the eye, which is at 1.9 m. The dark does not hide the eye. The body of the Listener does not hide it: if you are behind the figure and its head is on your screen, you see the eye. |
| D40 | The compass pointer has no effect on the Listener now. The rule of 30 degrees of world 5 and world 6 is removed. |
| D41 | The player asked for one of two things: a Listener that is easier to notice, or a hint in the message. World 8 has the hint. The Listener looks the same as before. |
| D42 | The hint is a drawing with no words, because the chalk words of Orla Venn are final. Claude Code made the drawing: an arrow that points west and an open eye whose pupil looks along the arrow. |
| D43 | The sign is 1.2 m wide and 0.3 m high, at a height of 1.4 m. It starts 0.15 m to the left of the words. The point of the arrow is 0.7 m from the west wall, above the place of the Listener. |
| D44 | A take with a look to the north still ends the run less than 3 seconds later, if the adventurer does not turn to the Listener. A take with the eye of the Listener on the screen is safe. The adventurer can take the lantern from 1.5 m with a look at the Listener. |
| D45 | "Its eye has been lit" is the moment when the Listener wakes: the low tone starts, and the eye opens. The 0.25 seconds start then. They also run while the adventurer looks at the Listener. |
| D46 | "Hunt" is to walk and to end the run. In the 0.25 seconds, the Listener does not do the one or the other. After them, the rules are as before. |
| D47 | The line of sight is a straight line from the eye of the adventurer (1.6 m) to the centre of the eye of the Listener (1.9 m). Each wall, each lintel and the slab can block it. One point of the eye counts, so the edge of a wall hides the eye at once. |
| D48 | When a wall hides the eye and the adventurer looks in its direction, the Listener walks only until the adventurer sees its eye again. Thus it follows from corner to corner. It can catch the adventurer if it comes around a corner 0.8 m or less away. |
| D49 | The way from the chamber to the entrance has two places where a wall hides the eye: the dark passage, and the doorway of the entrance passage. A test walks this way backward with the look to the Listener, and the adventurer gets out. |
| D50 | E was the key for "use" before world 11. In world 10, it had two functions: "use" when a text showed, and the quarter turn to the right at each other place. The owner asked for one function for each key. Thus E is only the quarter turn to the right, and "use" has the new key F. |
| D51 | A quarter turn is 90 degrees from the direction of the look. It does not go to the nearest compass point. |
| D52 | A quarter turn needs 0.2 seconds. It is not a jump. The adventurer can move and look with the mouse during the turn. A second key press during a turn adds 90 degrees, and the limit is a half turn to each side. A key that the player holds gives one turn. |
| D53 | A quarter turn changes only the compass direction. The look up or down stays. The arrow keys left and right still turn slowly. |
| D54 | A quarter turn has no sound. It can take the eye of the Listener out of the view, and then the Listener walks. |
| D55 | The owner asked for a new key for "use" and gave no name. Claude Code selected F: it is adjacent to D, and no other function has it. The texts of world 10 stay, with "F:" in the place of "E:". |
| D56 | E does not close a panel now. F closes it, and a movement closes it. A quarter turn with Q or E leaves the panel open. |
| D57 | Antigravity (Gemini) wrote the change text of world 12 as a suggestion, and the player selected it. The chalk words above the door come from that text. Claude Code wrote the text "F: Press". |
| D58 | To lock the Listener, the adventurer must bring it over the plate. It walks to the adventurer on the shortest way while the adventurer does not see its eye. A good place is directly south of the plate, at the south wall, with the back to the room: the Listener then comes over the plate from the north. The plate locks it before it can reach the adventurer, if the adventurer is more than 1.3 m from the centre of the plate. |
| D59 | The plate locks the Listener also when the adventurer sees it, if it stands within 0.5 m of the centre. The lock comes before the catch. The plate does not lift the eye of the adventurer, and it does not stop the adventurer. |
| D60 | The view shows a locked plate 0.08 m down in its hole, with four iron bolts at its corners. The closed eye on the plate stays closed. |
| D61 | The slab in the chamber stops the adventurer until it is fully up, 3.5 seconds after the clunk. It stays open until the run ends. The Listener cannot go into the east passage or the Draught Room. |
| D62 | The east passage starts at the east wall of the chamber, which is 0.3 m thick, and then goes 1.5 m. The Draught Room has the same north and south limits as the Listening Chamber. The positions of the pits use this rule: east is +x, and south is +z. |
| D63 | The change text gives the pits a depth of 2 m and an eye that is 1.2 m lower. Thus each pit has a wooden floor 1.2 m below the floor of the room. The view shows this wooden floor and three wooden steps at the west edge. In a pit, each other edge is a wall. |
| D64 | The numbers of the change text put the south pedestal in the east part of the south pit. The pedestal stands there as a pillar from the wooden floor, with its top 1 m above the floor of the room. The adventurer can press it from the floor east of the pit, or from the pit. |
| D65 | Only the centre of the adventurer counts for a pit. The adventurer falls in when the centre is over it. |
| D66 | The latch works also in the light: the dark shows it, but the dark is not a condition for it. After the door starts, the south pedestal has no text and no use. The door stops the adventurer until it is fully open. |
| D67 | "The dark" is only in the Draught Room. In the dark, the view has little light other than the lantern on the shelf and the coal. The seams of coal show where the pits are. The dark does not hide the eye of the Listener (D39). |
| D68 | The chalk marks are short lines, 0.4 m apart. One line of marks goes from the doorway east between the pits, north around the middle pedestal, and south to the east side of the south pedestal. A second line goes to the door. |
| D69 | The door slides north, into the wall. Since world 16, the passage to the Survey Gallery is behind it. |
| D70 | The change text says "or F if use is bound to F". In this world, F is the key for "use" (world 11), so each new text starts with "F:". |
| D71 | The sounds of world 12 are made sounds: the scrape, the clunk with two bolt sounds, the far grind, the latch click, the hollow clack, the landing in a pit, and a metal sound when the lantern goes on the shelf. |
| D72 | The player asked for a way to see the pits, and for more guidance to the latch. The text gave no method. Claude Code selected three things that agree with the chalk words "only the dark shows the coal": coal on the rims of the pits, a stronger glow on the latch, and a drawing above the shelf. |
| D73 | The seam of coal is a line of 0.045 m on the floor around each pit, and a second line on each inner wall of the pit, 0.1 m below the rim. The seams show only in the dark, as the veins do. With the lantern in the hand, the adventurer sees the pits by its light and by the chalk marks. |
| D74 | The veins on the south pedestal are 3 times as thick as in world 12. Their light reaches 4.5 m and also shows the floor near the south pit. The north and the middle pedestal have no coal. In the light, the three pedestals look the same, as before. |
| D75 | The drawing above the shelf is a chalk drawing of Orla Venn, with no words. Her words on the walls are final, so Claude Code added a drawing and not a sentence. Since world 14, it is only a lantern, with no arrow: the owner wants a visual hint, not an instruction. |
| D76 | The dark is a little less dark than in world 12. The rules did not change: the places of the pits, the latch, the texts for F and the 3 m of the dark are the same. |
| D77 | The drawn lantern is 0.3 m wide and 0.44 m high. "0.3 m above its top" is the distance from the top of the shelf to the foot of the drawn lantern. The lantern on the shelf is 0.24 m high, so it stands below the drawing and does not cover it. |
| D78 | The change of world 14 comes from a message of the owner in the Chat tab, not from a change in the queue. |
| D79 | "The doorway of the first room" is the south face of the south wall, as for the start of the exit (D3). The back of the door frame and the plane of daylight are 3 m from it. |
| D80 | The change text says that the opening of the frame has the size of the doorway of the first room. That doorway is 1.2 m wide and 2.1 m high, and it did not change. The frame has the numbers of the text: jambs of 0.2 m, a lintel of 0.2 m, and an opening of 0.8 m by 2.2 m. |
| D81 | The lintel is from 2.2 m to 2.4 m. Above it, stone closes the passage up to the roof at 3 m. |
| D82 | In the middle of the frame, the centre of the adventurer goes to 2.7 m from the doorway, and the body touches the plane at 3 m. At the sides, the jambs stop the adventurer 0.2 m earlier. |
| D83 | The light of the daylight replaces the light of world 14, which was at the same end of the passage and reached 12 m. The new light reaches 2.5 m, as the text says. Thus the south part of the first room gets no light from the entrance now. From the room, the bright plane shows through the doorway. |
| D84 | "Within 0.5 m of the daylight plane" is the distance from the centre of the adventurer to the plane. The wind sounds one time in a run. It is a made sound of 2 seconds, and it is quiet. |
| D85 | No step ends the run. Only F in an exit, and the Listener, end it. A test walks into the plane of daylight and into the end of the undefined area: the run goes on, and the texts stay. |
| D86 | Antigravity (Gemini) suggested the change text of world 16, and the player selected it. The words of the survey sheet come from that text. The text named a north door of the Draught Room. The door is in the east wall, and the owner decided that it stays there. Thus the gallery is to the east, as the text describes it. |
| D87 | The change text also asked for a passage from the gallery to a barred wooden door in the first room. With the numbers of the text, that passage does not get to the first room: the way is about 16 m. The owner decided that world 16 has no such passage. The survey sheet names the door. World 20 has the passage and the door, with a way of 16.5 m. |
| D88 | The draught blows the lantern out when the centre of the adventurer is on the floor of the gallery, 1.5 m behind the door. The lantern does not light again by itself, and no thing in the gallery or the Draught Room lights it. An unlit lantern can stand on the shelf: it stays unlit there. |
| D89 | With an unlit lantern, the adventurer has no light and sees no chalk marks. In the Draught Room, the adventurer is then in the dark at each place, so the coal shows there. In the gallery, the adventurer is in the dark at each place. |
| D90 | The long side of the survey table is from west to east. The table is in the line from the passage to the archway, so the adventurer walks around it. The coal dish is at its west end, and the theodolite is at its east end. |
| D91 | The north and the south vent are 1.8 m high. The middle vent is 2.5 m high, because the archway of 2.2 m is below it. The dust is 180 pale points. It does not push the adventurer, and it has no effect on the rules. |
| D92 | The arch in the north wall has straight sides in the wall. Its round top is only in the carving on the plug. The plug is a wall for the adventurer. |
| D93 | The wind hum plays while the adventurer is in the gallery or in the way behind the archway. The hiss, the whoosh and the hum are made sounds. The Listener cannot come into the gallery. |
| D94 | This world comes from a request of the owner in a terminal session, not from a change in the queue. The owner said that the light was not smooth and that the dark was "irritatingly dark". The request gave no numbers. Claude Code took pictures of 18 fixed views after each step and selected the numbers from them. |
| D95 | The map and the rules are the same as in world 16: the places of all things, the 3 m of the dark, the draught, the Listener and the texts for F. Only the view changed. The dark does not hide the eye of the Listener (D39). |
| D96 | The stone of the dark places has almost the same colour as the stone of the first room. Before, it gave back 7 % of the light, so the lantern showed almost nothing. The dark places are dark now because they have no lamp. |
| D97 | The light of a lamp gets weak with the distance more slowly than in nature. The rooms are small: with the law of nature, the wall near the lamp gets all the light. |
| D98 | The lectern, the plate, the pedestals, the shelf and the Listener have a lighter stone than before, so that you see them in front of a wall. The shelf makes no shadow. Since world 19, only a thin bar in each post of the lantern makes a shadow (D111). |
| D99 | The flames change with a slow random motion, not with a regular pulse: 14 % for a torch and 7 % for the lantern. The seams of coal are 0.045 m wide (0.07 m before) and less bright. The dust of the gallery shows less in the dark. |
| D100 | The tone mapping is ACES, as before. Claude Code also tried AgX: the picture was pale and flat. No file came into the repository: the shadows and the exposure are parts of three.js r170. |
| D101 | Claude suggested the change text of world 18, and the player selected it. The change is in the view only. The rules are the same: the reach of 3 m and 5 m, the places, the texts for F, the draught and the Listener. |
| D102 | The roof of the lantern is a pyramid with four sides, and the ring is a small torus. The other parts are boxes and flat panes. The roof and the ring make no shadow, so the roof of the room above the lantern has light. The text names only the posts and the base for shadows. |
| D103 | The heights are 0.03 m for the base, 0.15 m for the posts, 0.04 m for the roof and 0.02 m for the ring: 0.24 m together. The soot pane is 0.16 m wide, and the eye in it is 0.06 m wide. |
| D104 | In the hand, "0.35 m below your eye" is the height of the flame. The lantern follows the turn to the left and right, not the look up and down: it hangs from a hand. So a look far up takes it out of the view. |
| D105 | "Walls must not cut it": when a wall is at the place of the lantern, the lantern comes nearer to the adventurer, down to 0.2 m from the centre. Thus the lantern and its light are never in a wall. Very near a wall, the lantern is large in the view. |
| D106 | In the hand, the soot pane with the eye looks at the adventurer. The lantern swings about its ring. "Comes to rest in 1 second" is a smooth end of the motion: after 1 second, less than 2 % of it is left. |
| D107 | The glow around the flame is 0.4 m wide. In the hand it is near the eye, so it is weaker there than on the floor or on the shelf. |
| D108 | On the floor of the Listening Chamber, the soot pane looks south, to the passage. On the shelf of the Draught Room, it looks east, into the room. The light of a lantern that stands is now 0.1 m above its foot, not 0.3 m, so it lights the floor at a flat angle. |
| D109 | The ember and the smoke show only after the draught blows the flame out in this run. The smoke rises 0.3 m above the roof of the lantern and moves with the lantern. |
| D110 | This world comes from three requests of the owner in a terminal session, not from a change in the queue: add a bloom; make the shadows of the lantern cage less hard; and repair the halo of the open eyes in the first room, of which a wall cut a part. The map and the rules are those of world 18. Only the view changed. |
| D111 | The base of the lantern makes no shadow now: its shadow made the floor below the adventurer black. Each post makes no shadow itself. A bar of 2 mm in each post makes a thin shadow, and the edge of each shadow of the lantern is wide and soft. Thus four faint lines go out from the lantern, and they still sway when you walk. The shadows of the other things in the light of the lantern are softer too. |
| D112 | The glow of an open eye was a picture that always looked at the camera. It went into the wall, and the wall cut a part of it, a different part from each place. The glow is now flat on the wall. The flame of a torch is 0.2 m from its wall and at most 0.38 m wide for the same reason. The halo of world 17 around a torch is gone: the bloom does this work. The halo of the lantern is not wider than twice its height above the foot of the lantern, so the floor does not cut it. |
| D113 | Claude Code wrote the bloom as one file of the world, `bloom.js`, with three.js only. No file came into `public/vendor/`. The bloom has a strength of 0.3 and starts at a light of 1.1 after the exposure. One point gives at most a light of 3 to the bloom, so the brass of the lantern near its flame does not fill the view with glare. A graphics card that cannot make the bloom shows the view with no bloom. |
| D114 | Not repaired: the glow of the Listener, the halo over the veined pedestal and the halo of the coal lump are still pictures that look at the camera. The head, the pedestal or the table can cut a small part of them. |
| D115 | Hermes suggested the change text of world 20, and the player selected it. Claude Code wrote no text for the world: "F: Lift bar" is from the change text. |
| D116 | The numbers of the text fit the map. "7.3 m south" is from the south wall of the gallery to the middle line of the west part. "9.2 m west" is from the west side of the south part to the east wall of the first room. "1.5 m north of the south wall" is the middle of the door. |
| D117 | The walls of the passage are 0.3 m thick. Its roof is at 2.5 m, and the two doorways are 2.1 m high. The roof of the first room and of the gallery stays at 3 m. |
| D118 | The door is a slab of wood, 0.1 m thick, at the room side of the wall. It swings about its north edge, to the east, in 1 second. Before that, the bar slides to the north for 0.4 seconds. The open door lies along the north wall of the passage and does not stop the adventurer. The door stops the adventurer until it is fully open. |
| D119 | The bar is 1.1 m above the floor and 1.4 m long, in two iron brackets. The text for it shows only while the adventurer is on the floor of the west part of the passage. Thus no text shows in the first room, also directly at the door. After the door starts, the bar has no text. |
| D120 | One point in four of the dust turns: at the west side of the gallery, it goes south, through the doorway and 2.5 m into the passage. The dust has no effect on the rules. |
| D121 | The draught blows the lantern out only on the floor of the gallery, as before. A lit lantern stays lit in the service passage. So the adventurer can carry a lit lantern from the first room into the passage, up to the doorway of the gallery. |
| D122 | The passage is not "the dark" of the rules: no coal is in it. With no lantern, it has only the weak cool light of a dark place. The wind hum of the gallery stops in the passage. |
| D123 | The Listener cannot go through the service door, also when it is open, and it cannot go into the gallery. In a usual run, it is locked on the plate before the adventurer gets to the gallery. |
| D124 | The sound of the bar is a made sound: a short scrape of wood, a heavy clack, and a low creak while the door swings. |
| D125 | The centre of the chalk map is 3 m east of the west face of the service door, which is the face of the wall of the first room. |
| D126 | At 0.1 m for each metre, the floors need 2.01 m from north to south, and the map is 2 m high. Thus the drawing shows 20 m: the two lines of the entrance passage go to the lower edge and stop there, 0.3 m of the map short of the daylight. The south end of the entrance has no line. |
| D127 | The map shows only while the adventurer is on the floor of the west part of the passage. In the first room, behind the wall, it does not show and its sound does not play, also within 5 m. The distance is from the adventurer to the centre of the map, on the floor plan. |
| D128 | The stair on the map is five lines across the way behind the archway. Each space between two lines is smaller than the last one, which shows that the stair goes down. The map has no arrow. No line closes the end of the stair. |
| D129 | The dashes are 0.5 m long on the scale of the map, with spaces of 0.4 m. The line goes around the lectern and around the survey table. The open eye is 1.1 m wide on that scale. The wavy lines are 0.9 m long, in the gallery at the plug. |
| D130 | The stool leaves a way of 0.85 m to its south. The adventurer must go around it. The lump of chalk and the smear of dust have no effect on the rules. |
| D131 | The map shows the three closed doors as gaps, as each other doorway. It does not change when a door opens or when the bar is lifted. |
| D132 | Claude suggested the change text of world 21, and the player selected it. The stair behind the archway is on the map only: no world has built it, and the archway is still an undefined area. |

## Known properties (world 21)

- The gate bot leaves through the entrance after 1.1 s and 3.6 m. In 200 random walks, 28 leave through the entrance. The gate does not get to the chalk map: the tests do.
- A test checks the plan against the map: a line at each wall, a gap at each doorway, no line at the south end of the entrance, five steps behind the archway with smaller and smaller spaces, and a route that goes through each room in order, ends on the stair and does not touch the service passage.
- A second test walks from the gallery with an unlit lantern past the stool (no map), lifts the bar, lights the lantern at the east torch (no map in the room), and goes back into the passage: the map shows, and the event "chalk" comes one time. At more than 5 m the map does not show. With no lantern, it does not show.
- The stool stops the adventurer on the middle line of the passage. A way of 0.85 m is free to its south.
- No check looked at the picture of world 21: the chalk lines on the wall, the fade, the stool, the lump of chalk and the smear of dust.

The properties below are from world 20.

- The gate bot leaves through the entrance after 1.1 s and 3.6 m. In 200 random walks, 28 leave through the entrance. The gate does not get to the service passage: the tests do.
- A test walks the loop with inputs only, from the door of the Draught Room: through the gallery, 7.3 m south and 9.2 m west to the bar, F, through the open door into the first room, to the east torch (which lights the lantern again) and out through the entrance.
- The same test checks the numbers of the text against the map: the doorway, the two parts of the passage, the sum of 16.5 m, and the place and the size of the door.
- From the first room, the closed door stops the adventurer, and no text shows, also with F at the door.
- A second test puts a free Listener in the first room and the adventurer in the passage with the door open. After 10 seconds with no look at it, the Listener is still in the room. In the room, the same Listener ends the run.
- The world now has a loop: first room, dark passage, Listening Chamber, Draught Room, Survey Gallery, service passage, first room. The loop opens only from the side of the gallery.
- No check looked at the picture of world 20: the wooden door, the bar, the swing, the roof at 2.5 m and the dust that turns.

The properties below are from world 19.

- World 19 comes from requests of the owner in a terminal session. It changes only the view: `core.js` differs from world 18 in its number, its version and its first comment. The world has one more file, `bloom.js`.
- A check in a headless browser with the graphics card of one computer took pictures of world 18 and of world 19. With the lantern in the hand and a look down at the floor, 55 % of the picture of world 18 was almost black, because of the shadow of the base. In world 19, it is 1 %. The time of a frame did not change in that measurement (2.2 ms).
- Seven pictures of world 19 are in `wiki/design/images/`, with names that start with `shot-19-`.
- World 18 changes only the view and the numbers of the lantern model in the map. A test checks these numbers, and it checks that each other part of the map is the same as in world 17.
- The same inputs give the same run in world 17 and world 18, also with the lantern in the hand in the draught of the gallery.
- No check looked at the picture of world 18. The check in a headless browser of world 17 did not run for this world. The owner must look at the model, the shadows, the motion in the hand, the ember and the smoke.
- A possible fault to look for: the lantern in the hand is 0.6 m from the eye, and its glow is near the edge of the view. If it covers too much, a later change can make the glow smaller in the hand.

The properties below are from world 17.

- World 17 comes from a request of the owner in a terminal session, not from a change in the queue. It changes only the view: `core.js` differs from world 16 in its number, its version and its first comment.
- A check in a headless browser took pictures of 18 fixed views of world 15 and of world 17. With the lantern in the hand in the Listening Chamber, 97 % of the picture of world 15 was almost black (a luma below 10 of 255). In world 17, it is 4 %. In the first room, the median luma went from 41 to 78.
- The time of a frame did not change in a measurement on one computer with a fast graphics card: 2.2 ms for world 17 and 2.1 ms for world 15. No slow computer was in the check.
- The gate bot leaves through the entrance after 1.1 s and 3.6 m. In 200 random walks, 28 leave through the entrance. The gate does not get to the gallery: the tests do.
- A test checks the gallery of world 16: the sizes of the passage, the room, the table, the plug and the vents; a walk to the table and the survey sheet; the plug as a wall; and the archway with the undefined area, where only F ends the run with "unknown".
- A second test checks the lantern: it burns in the passage, the draught blows it out at the first step on the floor of the gallery, it stays unlit on the shelf, and each of the two torches in the first room lights it again within 1.5 m.
- These two tests start in the Draught Room with a state that the test makes. The way from the start to the Draught Room has its own tests (worlds 12 to 15), and the test of the plate and the pits also runs for world 16.
- The world has four rooms and one undefined area. No passage goes from the gallery to the first room yet (D87).
- No check can see the new parts of the view: the dust, the vents, the table with its things, the carving on the plug, the seams along the floor and the dark lantern.

- The gate bot leaves through the entrance after 1.1 s and 3.6 m. In 200 random walks, 28 leave through the entrance. In world 14, the number was 46: the exit is shorter now, so fewer random walks press F in it.
- A test checks the entrance of world 15: the numbers of the frame, the light and the exit; a walk of 10 seconds into the daylight with no ending and no step past the plane; the text "F: Leave the dungeon" from the start of the exit to the frame; the wind one time; and F for the ending "exit".
- The same test walks into the end of the undefined area behind the door of the Draught Room. The run goes on, the text stays, and F ends the run with "unknown".
- In the worlds 6 to 14, the same was true: no step ended a run, and "unknown" came only from F in an undefined area. Before world 15, the end of the entrance passage was a plane of light with no frame at the edge of the map, where the adventurer stopped with no visible cause.
- The two tests of world 12 for the plate and the Draught Room run for the worlds 12 to 15.

- World 14 changes one drawing. A test checks that the drawing is a lantern only, 0.3 m wide, with its foot 0.3 m above the shelf, and that each other part of the map is the same as in world 13.
- The same inputs give the same run in world 13 and world 14. The two tests of world 12 run for the worlds 12, 13 and 14.

- World 13 changes only what the adventurer sees in the Draught Room. The simulation gives the same run as world 12 for the same inputs: the two tests of world 12 run for the two worlds.
- A test checks the data of world 13: each pit has coal, only the latch has veins, the drawing is on the wall above the shelf, and the words of Orla Venn are the same.
- No check can see the seams, the halo or the drawing. The owner must look at them in a run.

- The gate bot leaves through the entrance after 1.1 s and 3.6 m. In 200 random walks, 46 leave through the entrance. The gate does not test the lock of the plate or the Draught Room: the tests do.
- A test in `test/world.test.js` plays the full new part with inputs only: it opens the north wall, takes the lantern, leads the Listener over the plate, goes through the east slab, sets the lantern on the shelf, falls into the north pit and climbs out, presses the three pedestals, and ends the run in the undefined area with "unknown".
- A second test checks the south pit at the latch, the take of the lantern from the shelf, the audit and the start of a new run.
- The world now has two exits: the entrance (ending "exit") and the way behind the door of the Draught Room (ending "unknown").
- The plate is a second answer to the Listener. Before, only the look and the entrance passage were safe.
- The view has new parts that no check can see: floors with holes, the insides of the pits and of the plate hole, the moving slab and door, the chalk marks, the veins and the dim light in the dark.

- World 11 comes from a request of the owner in a terminal session, not from a change in the queue. F is "use", and E is only the quarter turn to the right.
- In 200 random walks, 46 leave through the entrance, as in world 9. In world 10, the number was 24, because "use" turned the walker at most places.
- A test in `test/world.test.js` checks world 11: each prompt starts with "F:", "use" with no prompt does nothing, E turns near the journal and in the exit, and F opens, closes and leaves.
- The input fields are as in world 10: `use` and `quarter`. Only the keys changed, and the view gives -1 for `quarter` when the player presses E. Thus `tools/check.js` and the input record need no change.
- In the lines below, "E" for "use" is the key of the worlds 2 to 10. World 11 has F in its place.

- In 200 random walks of world 10, 24 leave through the entrance. In world 9, the number was 46: a random walk presses E often, and E turned the walker at most places in world 10.
- A test in `test/world.test.js` checks the quarter turns of world 10: Q and E turn 90 degrees in 0.2 seconds, E does not turn near the journal or in the exit, and Q does not close a panel.
- The input of a step has a new field, `quarter`. The input record of a run stores each field, so `tools/replay.js` needs no change.

- Two tests in `test/world.test.js` check world 9. The Listener stands still for 0.25 seconds after it wakes, also with no look at it. In the dark passage, the wall of the chamber hides its eye, and it walks while the eye is in the field of view. The adventurer still gets to the exit.
- The worlds 7 and 8 let the adventurer hold the Listener through each wall. World 9 does not. Thus the way out with the lantern is harder: the Listener follows the adventurer.
- The 0.25 seconds are a short time. A take with a look away from the Listener still ends the run, as the test shows, unless the adventurer turns to it at once.

- From the usual place in front of the lantern, the Listener is 68 degrees to the left of north. A view of 16 to 9 shows 52 degrees to each side. Thus a look at the words does not show the Listener. The chalk sign is between the words and the Listener.
- A test in `test/world.test.js` checks the two takes in world 8: a take with a look to the north ends with "caught", and a take with a look along the arrow leaves the Listener awake and still.

- The gate bot leaves through the entrance after 1.1 s and 3.6 m. It uses the path search. It does not solve the puzzle, and it does not meet the Listener. It presses E in the exit zone to confirm.
- In 200 random walks of 30 s, 46 leave through the entrance. A random walk presses E in about one step of five, so some walks confirm the exit. No random walk gets to the chamber.
- Three tests in `test/world.test.js` check the confirmation: an entry does not end the run, a step back removes the prompt, E ends the run, an undefined area ends with "unknown", and an object in range wins over an exit. The test adds the undefined areas to the map for its own time only.
- With the Listener awake, the adventurer can wait in the exit with the back to the room. The Listener does not reach the exit.
- Three tests in `test/world.test.js` open the wall, take the lantern and meet the Listener in world 5, with the old rule of 30 degrees: a constant look brings the adventurer out, a turned back ends the run with "caught", and the Listener stops before the entrance passage.
- Two tests in `test/world.test.js` check the field of view in world 7. The Listener stands still with its eye 50 degrees from the middle of a view of 16 to 9, and it walks when the view is 1 to 1, or when the adventurer looks down. With the eye in view, the adventurer gets from the lantern to the exit.
- The view sends the shape of the window with each step (`input.aspect`). A step with no such value, as from the gate bot, uses 16 to 9.
- With a view of 16 to 9, the eye can be 52 degrees to the left or right of the middle. In worlds 5 and 6, the limit was 30 degrees. Thus the Listener is easier to hold in a level look, and a look at the floor or the roof is a new risk.
- The world has a second ending, "caught". It has no winner and no loser.
- A player who takes the lantern and runs at once gets to the entrance before the Listener: it wakes after 2 seconds, and the way is 17 m.
- If the Listener stands in the dark passage and the adventurer is north of it, the adventurer must look away to let it come into the chamber, and then go around it. This is hard, but it is possible.
- The shortest solution needs three looks of 1.5 seconds and two turns at the lectern. Then the slab needs 3 seconds.
- The title and the text of the journal panel have 90 words together.

## Change log

| Change | Run | Player | Text | World |
|--------|-----|--------|------|-------|
| 1 | 1 | earchibald | Add a stone lectern, 1.1 m high, in the middle of the room, with an open book and a small warm light. Within 2 m, a paper sound plays and "E: Read" shows. E opens a parchment panel with the last page of the field journal of Orla Venn, at most 90 words. E again or a movement closes it. Show "Find out what happened to Orla Venn." at the start of each run. The entrance stays the same. | 2 |
| 2 | 2 | earchibald | We should begin our HUD implementation. First: A compass! | 3 |
| 4 | 4 | earchibald | Add the first puzzle, the three sightings. A torn journal page in the north-east corner gives the order: east, west, north. A stone eye is carved in the east wall, the west wall and the north wall. Near the lectern, a look of 1.5 seconds within 10 degrees of a direction opens its eye. A wrong direction or a distance of more than 2 m closes the eyes. The north eye opens a slab of 1.2 m by 2.2 m in the north wall. Behind it is a dark passage of 4 m that ends at a plain wall. The text that the job got stops at "The entran". | 4 |
| 5 | 5 | earchibald | Add the next room, the Listening Chamber, with the lantern of Orla Venn and one adversary, the Listener. The chamber is 6 m wide and 5 m long, at the end of the dark passage. The lantern stands at the north wall, below chalk words of Orla Venn. E takes the lantern. Two seconds later, the Listener wakes. It stands still while the compass pointer is within 30 degrees of it. The server cut the text at this point (1500 characters). Claude Code wrote the rest of the rule: see D22. | 5 |
| Issue 1 | - | earchibald | The source is GitHub issue 1, not a change of the queue. An undefined area (a way into a place that no change has built) is a dungeon exit for now. Each exit asks for a confirmation, so that a player does not leave by accident. | 6 |
| 8 | 14 | earchibald | The Listener should only move closer when its eye is not in your field of view | 7 |
| 9 | 15 | earchibald | When the adventurer takes the lantern, the Listener is not in the field of view, and the run ends with no warning. The player needs a way to notice the Listener more clearly, or a hint in the message, which can be cryptic, about the safe direction of the look for the take. | 8 |
| 10 | 16 | earchibald | the listener should not begin to hunt until 250ms after its eye has been lit. The listener can advance even if technically in your FOV if not in actual line of sight. | 9 |
| 11 | 17 | earchibald | add Q and E controls to turn 90 degrees CCW and CW respectively. | 10 |
| 12 | 18 | earchibald | Add a stone pressure plate in the first room and the Draught Room east of the Listening Chamber. The plate is 1.2 m square, in the south-west part of the first room. The adventurer is too light to lock it. The Listener locks it, and then the Listener stands still for the rest of the run, with an amber eye. A slab in the east wall of the chamber rises, and an east passage of 1.5 m goes to the Draught Room (6 m by 5 m). The room has a stone door with iron bands and an undefined exit behind it, chalk words above the door, three pedestals, two pits with wooden steps, chalk marks on the floor that the lantern shows, and a shelf for the lantern. In the dark, veins of coal show on the south pedestal, which is the latch of the door. Antigravity suggested the text, and the player selected it. This row is a short form of the text. | 12 |
| 14 | 20 | earchibald | Clean up the experience of the Draught Room. It is still a bit too much bouncing around in the dark to be entertaining. There needs to be some way beyond muscle memory and luck to get a glimpse of the pits. The player pressed the pillar by luck, after the option to press showed: there was not enough guidance. | 13 |
| 15 | 22 | earchibald | Close the entrance with a daylight door, so that the end of a run is a place and not the end of the world. A stone door frame closes the south end of the entrance passage, 3 m from the doorway, with jambs of 0.2 m, a lintel of 0.2 m and an opening of 0.8 m by 2.2 m. A solid plane of warm white-gold light fills it and stops the adventurer. A soft light at 2.6 m, 2 m high, reaches 2.5 m. The exit starts at 2.3 m and is 0.7 m long, and "F: Leave the dungeon" shows in all of it. No step ends the run. The first time within 0.5 m of the plane, wind in leaves sounds for 2 seconds. This row is a short form of the text. | 15 |
| 16 | 24 | earchibald | Add the fourth room behind the door of the Draught Room: the Survey Gallery (5 m by 8 m, dark), at the end of a passage of 1.5 m. A wind hum plays, and three iron vents in the east wall blow pale dust west. The wind blows a carried lantern out at once, and a wall torch in the first room lights it again within 1.5 m. A wooden survey table has a coal lump in a brass dish, a brass theodolite, and the survey sheet of Orla Venn ("F: Read"). A stone plug with three wavy lines seals an arch in the north wall. An open archway in the east wall goes to an undefined exit. The text asked for an adaptation to a north door and for a passage with a barred door to the first room. The owner decided in the chat: the door stays in the east wall, and the passage is not in this change. This row is a short form of the text. | 16 |
| Request | - | earchibald | The source is a request of the owner in a terminal session, not a change of the queue: tune the lighting, which was not smooth and was "irritatingly dark" when it was dark, and give more attention to the rendering. | 17 |
| 17 | 25 | earchibald | Rebuild the lantern of Orla Venn as a real lamp in the world, with no rule changes. The model: a brass base, four corner posts, a pyramid roof, a wire ring, and four glass panes. One pane has soot with an open eye that a finger rubbed into it. A flame of 0.06 m with a glow of 0.4 m is in the cage, and the warm orange light is at the flame, with a flicker of 7 %. The posts and the base make shadows. In the hand, the same model hangs in the world, 0.35 m right, 0.35 m below and 0.5 m in front of the eye: it bobs, swings, follows a turn late and comes to rest. When the draught blows it out, the wick is a red point that fades, and smoke rises. A new flame grows in 0.4 seconds. Claude suggested the text, and the player selected it. This row is a short form of the text. | 18 |
| Request | - | earchibald | The source is three requests of the owner in a terminal session: "yes, add bloom"; the shadows from the lantern cage are much too harsh, wash them out; and the halo of the activated eyes in the first room has a cut-off segment that changes as the viewer moves. | 19 |
| 18 | 27 | earchibald | Open the south service door of Orla Venn: a loop of 16 m from the Survey Gallery back to the first room. A dark doorway (1.2 m by 2.1 m) is in the south wall of the gallery, 0.6 m from the west wall, and dust drifts through it. A passage, 1.2 m wide and 2.5 m high, goes 7.3 m south and 9.2 m west. At its west end, in the east wall of the first room, 1.5 m north of the south wall, is a wooden door with two iron bands. A bar holds it on the side of the passage: "F: Lift bar" opens it until the run ends. The room side has no prompt. The Listener cannot enter the passage. Hermes suggested the text, and the player selected it. This row is a short form of the text. | 20 |
| 19 | 29 | earchibald | Add a chalk map by Orla Venn on the north wall of the west part of the service passage, 3 m east of the service door: 2.6 m wide and 2 m high, a plan of the real map with north up, at 0.1 m for each metre, with no words. It shows the rooms, small signs, and a line of dashes that goes out through the east archway and ends on five steps of a stair that goes down. Only the lit lantern shows it, within 5 m, with a fade of 0.5 seconds and a quiet chalk sound the first time. A solid stool of pale wood with a lump of chalk stands below it, with a smear of chalk dust on the floor. No other rule changes. Claude suggested the text, and the player selected it. This row is a short form of the text. | 21 |

## Technical changes

| No. | Change | Version |
|-----|--------|---------|
| T1 | A job of the implementor can ask an advisor for text through the server: the route `POST /api/v1/job/ask`, the tool `tools/ask.js`, and a token for each job. The implementor had no permission to run `agy` (change 1, default D9). | 0.3.1 |
| T2 | The wiki in `wiki/`: lore, implementation notes, and the design lessons from the owner's other games. Each advisor gets `wiki/advisor-brief.md` in its prompt. The implementor keeps the lore pages current. | 0.3.2 |
| T3 | The text of a change can have 6000 characters (before: 1500) and keeps its paragraphs. A suggestion is no longer cut in the middle of a word, and the advisors know the limit of 3000 characters. Each advisor prompt asks for text only, with one more attempt when an advisor tried to use a tool. | 0.4.1 |
| T4 | An administrator restarts the server in the browser: Settings, section System, or the strip when the files of the server changed. `npm start` runs a supervisor (`server/start.js`) that starts the server again. The page continues by itself and says which version runs. The header shows the server version and the build. | 0.4.2 |
| T5 | A crosshair in the middle of the view shows the exact point that the adventurer looks at. The shell draws it, so each world has it. The preference "Crosshair" in Settings turns it off. A panel of the world covers it. | 0.4.3 |
| T6 | The grinding sound of the slab is quieter (GitHub issue 2). Its gain is 0.1 (before: 0.5), and its level changes less. Before, the sound clipped. Now its level is below the stone tones of the eyes. This is a fix in world 5, with no new world. | 0.5.1, 0.6.1 |
| T7 | The sessions of the implementor have fixed names and a register on the server. The conversation of the Chat tab is `implementor-<user>`. An orchestrator session (Claude Code in a terminal, with an API key) makes more sessions, sends a message to a session by its name and reads the answer: `tools/session.js`. Claude Code gets the same name with the prefix `a3d-`. A message from an orchestrator to the main session shows in the Chat tab with a mark. | 0.8.1 |
| T8 | The top bar has a world selector. It shows the active world. An administrator opens a list of the installed worlds and activates one. When the active world is not the newest, a second button goes to the newest world; its tooltip tells what that world brought. The text comes from the field `change` of the manifest, else from the first row of the world in the version history. `GET /api/v1/bootstrap` gives the list `worlds`. Issue 4. | 0.9.1 |
| T9 | Input telemetry: the shell records the input, the dt and the events of each step of a run, and sends them in parts to the server (migration 003, `public/telemetry.js`). Worlds 8 and 9 call `api.telemetry.step()`; an earlier world gives no record. `tools/replay.js` plays a run again in Node, compares it with the record and prints an analysis. Only an administrator reads the records, also with an API key. A record holds no data about the device. One record is 4 MB at most. Issue 5. | 0.9.2 |
| T10 | Job events: the event stream (`GET /api/v1/events`) gives the event `job` for each state of a job of each session (queued, running, done, failed, stopped), and the event `job.tool` for each tool call. The first event, `hello`, has the state of the jobs. The stream works with an API key. `node tools/session.js watch [name] [--once] [--tools]` prints the events, and `--once` ends with the next job. | 0.12.1 |
| T11 | A restart from the top bar: when the files of the server become newer than its process, the notice "Restart needed" shows in the top bar with no reload of the page. For an administrator, the notice is a button. One click gives a question, and the confirmation restarts the server. The event stream gives an administrator `stale` in `hello` and the event `system`. | 0.12.2 |
| T12 | A new world from a chat job: when a job of the Chat tab or of an orchestrator session can change files and adds a world directory, the server runs the gate and activates the newest new world after the job, as it does for a change from the queue. A system message in the conversation gives the result. If the gate fails, the active world stays. | 0.14.1 |
| T13 | Keys of the shell. Enter enters the world from the start panel, as the button "Enter the world" does. From the result panel, Enter starts a new run only when no change can get lost. The digits 1, 2, 3 and 4 select the tabs Play, World, Settings and Chat. A key of the shell does nothing in a text field, in a dialog and during a run, and Enter does nothing on another button or link. Each tab shows its key in its tip and has `aria-keyshortcuts`. The start button gets the focus when the start panel shows, and the focus ring on the light panel is dark. The rules are in `public/keys.js`, with tests in `test/shell.test.js`. A standing rule of the owner is in `CLAUDE.md`: each part of the shell that a change touches must be operable with the keyboard. | 0.15.1 |
| T14 | The design guide in `wiki/design/`: the line art, the palette, the materials, the light, the sound, the texts, the shell, the geometry and the taste of the owner, with a sketchbook of ideas that we kept and did not keep, and six SVG sheets. `CLAUDE.md` says that a change to a design updates the guide. The advisor brief has the style rules in short form. This is documentation: no file of a world, the server or the shell changed, so no version changed. | No new version |
| T15 | The size of the advisor brief, and its compaction (`server/brief.js`, `tools/brief.js`). The server counts the text that an advisor gets and gives it a state: ok, large (more than 7800 characters) or cut (more than 9000). Settings, section "Advisors", shows the size of each part and has the button "Compact the brief now": Claude Code makes the brief 6500 characters or shorter as a job of the kind `brief`, by the rules in CLAUDE.md. After a job that can change files, the server starts a compaction when the brief is not ok (option `autoBrief`, on by default). `npm test` fails when the brief is cut. New in the API: `GET /api/v1/admin/brief`, `POST /api/v1/admin/brief/compact`, the field `brief` of `GET /api/v1/admin`, and the event `brief`. The brief was compacted by hand from 7463 to 6500 characters. | 0.20.1 |

## Version history

| Version | World | Server | Date | Content |
|---------|-------|--------|------|---------|
| 0.1.0 | 1 | 1.0.0 | 2026-12-19 | The first room, the web service, the change procedure and the gate. |
| 0.2.0 | 2 | 1.0.0 | 2026-12-19 | Change 1: the lectern, the field journal of Orla Venn, the reading panel and the start line. |
| 0.3.0 | 3 | 1.0.0 | 2026-12-19 | Change 2: the compass, the first instrument of the HUD. |
| 0.3.1 | 3 | 1.1.0 | 2026-12-19 | T1: a job can ask an advisor for text. A server does not remove the job lock of another server. |
| 0.3.2 | 3 | 1.1.0 | 2026-12-19 | T2: the wiki, and the advisor brief in each suggestion prompt. |
| 0.4.0 | 4 | 1.1.0 | 2026-12-19 | Change 4: the three sightings, the first puzzle. The torn page, the three eyes, the slab and the dark passage. |
| 0.4.1 | 4 | 1.1.1 | 2026-12-19 | T3: longer change texts, and advisor prompts that ask for text only. |
| 0.4.2 | 4 | 1.2.0 | 2026-12-19 | T4: the restart in the browser, and the version in the header. |
| 0.4.3 | 4 | 1.2.1 | 2026-12-19 | T5: the crosshair and its preference. |
| 0.5.0 | 5 | 1.2.1 | 2026-12-19 | Change 5: the Listening Chamber, the lantern of Orla Venn (the first carried thing), and the Listener (the first adversary and the second ending). |
| 0.5.1 | 5 | 1.2.1 | 2026-12-19 | T6: a quieter sound for the slab. |
| 0.6.0 | 6 | 1.2.1 | 2026-12-19 | Issue 1: each exit asks for a confirmation (a prompt and E). An undefined area is an exit with its own ending, "unknown". The gate bot confirms the exit. |
| 0.6.1 | 6 | 1.2.1 | 2026-12-19 | T6 in world 6: the quieter sound for the slab. |
| 0.7.0 | 7 | 1.2.1 | 2026-12-19 | Change 8: the Listener stands still only while its eye is in the field of view of the adventurer. The rule of 30 degrees on the compass is removed. |
| 0.8.0 | 8 | 1.2.1 | 2026-12-19 | Change 9: a chalk sign beside the words of Orla Venn, an eye and an arrow, points to the Listener. |
| 0.8.1 | 8 | 1.3.0 | 2026-12-19 | T7: named sessions of the implementor, and the tool for an orchestrator session. |
| 0.9.0 | 9 | 1.3.0 | 2026-12-19 | Change 10: the Listener does not hunt for 0.25 seconds after its eye opens. A wall hides its eye: with no line of sight, it walks. |
| 0.9.1 | 9 | 1.3.1 | 2026-12-19 | T8: a world selector in the top bar, with a quick button to the newest world. |
| 0.9.2 | 9 | 1.4.0 | 2026-12-19 | T9: input telemetry for each run, and the replay tool. |
| 0.10.0 | 10 | 1.4.0 | 2026-12-19 | Change 11: Q turns 90 degrees to the left. E turns 90 degrees to the right when no text for E shows. |
| 0.11.0 | 11 | 1.4.0 | 2026-12-19 | Owner request: F is the new key for "use". E always turns 90 degrees to the right. |
| 0.12.0 | 12 | 1.4.0 | 2026-12-19 | Change 12: the pressure plate that locks the Listener, the east slab and passage, and the Draught Room with its pits, shelf, pedestals, latch and door to the dark. |
| 0.12.1 | 12 | 1.5.0 | 2026-12-19 | T10: job events in the event stream, and the command `watch` of `tools/session.js`. |
| 0.12.2 | 12 | 1.5.1 | 2026-12-19 | T11: the notice "Restart needed" in the top bar is a button with a confirmation, and it shows with no reload. |
| 0.13.0 | 13 | 1.5.1 | 2026-12-19 | Change 14: in the dark of the Draught Room, coal glows on the rims of the pits, and the latch glows more. A chalk drawing above the shelf shows where the lantern goes. |
| 0.14.0 | 14 | 1.5.1 | 2026-12-19 | Owner request: the chalk drawing above the shelf has no arrow. It is a small lantern, 0.3 m wide, directly above the shelf. |
| 0.14.1 | 14 | 1.5.2 | 2026-12-19 | T12: the server runs the gate and activates a new world after a chat job, as after a job of the queue. |
| 0.15.0 | 15 | 1.5.2 | 2026-12-19 | Change 15: a stone door frame with a plane of daylight closes the entrance passage. The exit goes to the frame. Wind in leaves sounds one time near the light. |
| 0.15.1 | 15 | 1.5.2 | 2026-12-19 | T13: Enter enters the world, and the digits 1 to 4 select the tabs. The rule for keyboard operation of the shell. |
| 0.16.0 | 16 | 1.5.2 | 2026-12-19 | Change 16: the Survey Gallery behind the east door of the Draught Room, with the draught that blows the lantern out, the survey table and sheet of Orla Venn, the sealed shaft and a new way into the dark. |
| 0.17.0 | 17 | 1.5.2 | 2026-12-19 | Request of the owner: a new light. Shadows from the torches, the lantern and the daylight; a weak, cool fill light in the dark places; an exposure that adapts; a softer falloff; a lighter stone for the carved things. The map and the rules are those of world 16. |
| 0.18.0 | 18 | 1.5.2 | 2026-12-19 | Change 17: the lantern is a real lamp in the view, with a flame, shadows of its posts, a place at the hand in the world, and an ember and smoke when the draught blows it out. |
| 0.19.0 | 19 | 1.5.2 | 2026-12-19 | Requests of the owner: a bloom around each bright thing (`bloom.js`, three.js only); faint, soft shadows of the posts of the lantern, and no shadow of its base; the glow of an open eye flat on its wall, so that the wall does not cut it. The map and the rules are those of world 18. |
| 0.20.0 | 20 | 1.5.2 | 2026-12-19 | Change 18: the south service door. A dark passage of 16.5 m goes from the Survey Gallery to a barred wooden door in the east wall of the first room, and "F: Lift bar" opens it. |
| 0.20.1 | 20 | 1.6.0 | 2026-12-19 | T15: the size of the advisor brief in Settings, a compaction by Claude Code from a button, and an automatic compaction after a job when the brief is large. |
| 0.21.0 | 21 | 1.6.0 | 2026-12-19 | Change 19: the chalk map of Orla Venn on the north wall of the service passage. Only the lit lantern shows it. A stool with a lump of chalk stands below it. |
