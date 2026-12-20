# Amendment 3D: evolution record

This document tracks the world as it changes. Git holds the version history of this file and of the game.

- Game: a local web service. `README.md` gives the start command.
- Description of the world in force: `worlds/<n>/notes.json` of the active world. The World tab of the service shows it.
- Current version: **0.4.3**
- Current world: **4**

## Version scheme

- The **world number** increases by one each time the world changes. Each world has its own directory, `worlds/<n>/`.
- The **version** is `major.minor.patch`. A change to the world increases `minor`. A technical change with no new world increases `patch`.
- The server has its own version, `SERVER_VERSION` in `server/config.js`. It increases when the API or the stored data changes.

## The fixed points

A change can replace each part of the world, but not these three points. They are the starting condition of the game.

| No. | Fixed point |
|-----|-------------|
| F1 | The player is an adventurer and sees the world in first person. |
| F2 | The world has an entrance. A run ends when the adventurer goes out through it. That ending has no winner and no loser. |
| F3 | After a run, the player can propose one addition or one change, ask the advisors for input, and put the change in the queue. |

## The world in force (world 4)

| No. | Feature | Source |
|-----|---------|--------|
| W1 | The world is one stone room. It is 8 m wide, 6 m long and 3 m high. | Initial specification |
| W2 | The entrance is a doorway in the south wall. A passage of 3 m goes from the doorway to the daylight. | Initial specification |
| W3 | A run starts just inside the doorway. The adventurer looks into the room, and the entrance is behind. | Initial specification |
| W4 | When the adventurer goes out through the entrance, the run ends. No player wins, and no player loses. | Initial specification |
| W5 | Two torches light the room. One is in the middle of the east wall, and one is in the middle of the west wall. | Initial build, change 4 |
| W6 | After each run, the player can propose one addition or one change to the world. | Initial specification |
| W7 | A stone lectern stands in the middle of the room. It is 1.1 m high. An open book lies on it, and a small warm light glows over the book. | Change 1 |
| W8 | When the adventurer comes within 2 m of the lectern, a soft paper sound plays and the text "E: Read" shows. | Change 1 |
| W9 | E opens a parchment panel in the middle of the screen. E again closes the panel, and a movement closes it. | Change 1 |
| W10 | The panel shows the last page of the field journal of Orla Venn. The page says that the room was not empty when she arrived, and that the north wall was a door. The page ends in the middle of a sentence. | Change 1 |
| W11 | At the start of each run, one line of text shows: "Find out what happened to Orla Venn." | Change 1 |
| W12 | A compass is at the top of the view during a run. It is the first instrument of the head-up display (HUD). Its marks move when the adventurer turns, and the pointer in the middle shows the direction of the look. At the start of a run, the adventurer looks north. | Change 2 |
| W13 | A torn journal page lies on the floor in the north-east corner, below a small warm glow. Within 1.5 m, the text "E: Read" shows, and E opens the parchment panel. The page says: "Stand at the book. Look east, then west, then north. Hold each look for a breath. The wall will hear you." | Change 4 |
| W14 | A stone eye is carved in the middle of the east wall, the west wall and the north wall, at a height of 1.6 m. Each eye is closed at the start of a run. On the east wall and the west wall, the eye is below the torch. | Change 4 |
| W15 | The first puzzle, the three sightings: the adventurer stands within 2 m of the lectern and keeps the compass pointer within 10 degrees of E for 1.5 seconds. The east eye opens and glows orange, a low stone tone plays, and the E mark of the compass becomes orange. Then the same occurs for W, and then for N. Each tone is higher than the one before. | Change 4 |
| W16 | If the adventurer holds a wrong direction of the three for 1.5 seconds, or goes more than 2 m from the lectern, all open eyes close with a dull sound, and the order starts again. Other directions do nothing. | Change 4 |
| W17 | When the north eye opens, the view shakes a little, a grinding sound plays for 3 seconds, and a slab in the middle of the north wall sinks into the floor. The slab is 1.2 m wide and 2.2 m high. It stays open until the run ends. | Change 4 |
| W18 | Behind the slab is a dark passage, 1.2 m wide and 4 m long. It goes north and ends at a plain wall. The adventurer can walk into it and back. | Change 4 |

The story of the world: the adventurer is the apprentice of the mapmaker Orla Venn. She went into this room one month ago to map it, and she did not come out.

## Defaults (world 4)

| No. | Default |
|-----|---------|
| D1 | The adventurer walks at 3.2 m/s and runs at 5.2 m/s. The eye height is 1.6 m. |
| D2 | The adventurer cannot go through a wall or through the lectern. The adventurer slides along them. |
| D3 | The run ends 2.3 m after the doorway, in the passage. |
| D4 | The lectern is 0.6 m wide and 0.5 m deep. The 2 m are from the centre of the adventurer to the centre of the lectern. A run starts 2.1 m from the lectern. |
| D5 | The paper sound plays each time that the adventurer comes within 2 m of the lectern. It does not play when the panel opens, and it does not play at the torn page. |
| D6 | W, A, S, D and the arrow keys up and down close the panel. A look with the mouse or a turn does not close it. E does not open the panel while the adventurer moves. |
| D7 | The start line shows for the first 8 seconds of a run, below the compass. |
| D8 | The north wall looks like a usual wall with a carved eye until the slab sinks. No thing other than the adventurer is in the room or in the dark passage. |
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

## Known properties (world 4)

- The gate bot leaves through the entrance after 1.1 s and 3.5 m. It uses the path search, and it does not solve the puzzle.
- In 200 random walks of 30 s, about 50 leave through the entrance.
- A test in `test/world.test.js` solves the puzzle with inputs only, walks to the end of the dark passage and leaves through the entrance.
- The shortest solution needs three looks of 1.5 seconds and two turns at the lectern. Then the slab needs 3 seconds.
- The title and the text of the journal panel have 90 words together.

## Change log

| Change | Run | Player | Text | World |
|--------|-----|--------|------|-------|
| 1 | 1 | earchibald | Add a stone lectern, 1.1 m high, in the middle of the room, with an open book and a small warm light. Within 2 m, a paper sound plays and "E: Read" shows. E opens a parchment panel with the last page of the field journal of Orla Venn, at most 90 words. E again or a movement closes it. Show "Find out what happened to Orla Venn." at the start of each run. The entrance stays the same. | 2 |
| 2 | 2 | earchibald | We should begin our HUD implementation. First: A compass! | 3 |
| 4 | 4 | earchibald | Add the first puzzle, the three sightings. A torn journal page in the north-east corner gives the order: east, west, north. A stone eye is carved in the east wall, the west wall and the north wall. Near the lectern, a look of 1.5 seconds within 10 degrees of a direction opens its eye. A wrong direction or a distance of more than 2 m closes the eyes. The north eye opens a slab of 1.2 m by 2.2 m in the north wall. Behind it is a dark passage of 4 m that ends at a plain wall. The text that the job got stops at "The entran". | 4 |

## Technical changes

| No. | Change | Version |
|-----|--------|---------|
| T1 | A job of the implementor can ask an advisor for text through the server: the route `POST /api/v1/job/ask`, the tool `tools/ask.js`, and a token for each job. The implementor had no permission to run `agy` (change 1, default D9). | 0.3.1 |
| T2 | The wiki in `wiki/`: lore, implementation notes, and the design lessons from the owner's other games. Each advisor gets `wiki/advisor-brief.md` in its prompt. The implementor keeps the lore pages current. | 0.3.2 |
| T3 | The text of a change can have 6000 characters (before: 1500) and keeps its paragraphs. A suggestion is no longer cut in the middle of a word, and the advisors know the limit of 3000 characters. Each advisor prompt asks for text only, with one more attempt when an advisor tried to use a tool. | 0.4.1 |
| T4 | An administrator restarts the server in the browser: Settings, section System, or the strip when the files of the server changed. `npm start` runs a supervisor (`server/start.js`) that starts the server again. The page continues by itself and says which version runs. The header shows the server version and the build. | 0.4.2 |
| T5 | A crosshair in the middle of the view shows the exact point that the adventurer looks at. The shell draws it, so each world has it. The preference "Crosshair" in Settings turns it off. A panel of the world covers it. | 0.4.3 |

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
