# Amendment 3D: evolution record

This document tracks the world as it changes. Git holds the version history of this file and of the game.

- Game: a local web service. `README.md` gives the start command.
- Description of the world in force: `worlds/<n>/notes.json` of the active world. The World tab of the service shows it.
- Current version: **0.3.2**
- Current world: **3**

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

## The world in force (world 3)

| No. | Feature | Source |
|-----|---------|--------|
| W1 | The world is one stone room. It is 8 m wide, 6 m long and 3 m high. | Initial specification |
| W2 | The entrance is a doorway in the south wall. A passage of 3 m goes from the doorway to the daylight. | Initial specification |
| W3 | A run starts just inside the doorway. The adventurer looks into the room, and the entrance is behind. | Initial specification |
| W4 | When the adventurer goes out through the entrance, the run ends. No player wins, and no player loses. | Initial specification |
| W5 | Two torches on the east wall and the west wall light the room. | Initial build |
| W6 | After each run, the player can propose one addition or one change to the world. | Initial specification |
| W7 | A stone lectern stands in the middle of the room. It is 1.1 m high. An open book lies on it, and a small warm light glows over the book. | Change 1 |
| W8 | When the adventurer comes within 2 m of the lectern, a soft paper sound plays and the text "E: Read" shows. | Change 1 |
| W9 | E opens a parchment panel in the middle of the screen. E again closes the panel, and a movement closes it. | Change 1 |
| W10 | The panel shows the last page of the field journal of Orla Venn. The page says that the room was not empty when she arrived, and that the north wall was a door. The page ends in the middle of a sentence. | Change 1 |
| W11 | At the start of each run, one line of text shows: "Find out what happened to Orla Venn." | Change 1 |
| W12 | A compass is at the top of the view during a run. It is the first instrument of the head-up display (HUD). Its marks move when the adventurer turns, and the pointer in the middle shows the direction of the look. At the start of a run, the adventurer looks north. | Change 2 |

The story of the world: the adventurer is the apprentice of the mapmaker Orla Venn. She went into this room one month ago to map it, and she did not come out.

## Defaults (world 3)

| No. | Default |
|-----|---------|
| D1 | The adventurer walks at 3.2 m/s and runs at 5.2 m/s. The eye height is 1.6 m. |
| D2 | The adventurer cannot go through a wall or through the lectern. The adventurer slides along them. |
| D3 | The run ends 2.3 m after the doorway, in the passage. |
| D4 | The lectern is 0.6 m wide and 0.5 m deep. The 2 m are from the centre of the adventurer to the centre of the lectern. A run starts 2.1 m from the lectern. |
| D5 | The paper sound plays each time that the adventurer comes within 2 m. It does not play when the panel opens. |
| D6 | W, A, S, D and the arrow keys up and down close the panel. A look with the mouse or a turn does not close it. E does not open the panel while the adventurer moves. |
| D7 | The start line shows for the first 8 seconds of a run, below the compass. |
| D8 | The north wall is a usual wall. It is a door in the journal only. No thing other than the adventurer is in the room. |
| D9 | The journal text is a temporary text of 84 words. Claude Code wrote it from the outline, because the job could not run agy. Gemini must write the final text. |
| D10 | The compass is a strip, not a dial. It shows 120 degrees of the horizon, with a mark each 15 degrees and the names N, NE, E, SE, S, SW, W and NW. The mark for north is orange. |
| D11 | The compass shows always during a run, also when the journal panel is open. It shows only the direction. It does not show the entrance or the lectern. |
| D12 | The HUD has only the compass. Each other instrument needs its own change. |

## Known properties (world 3)

- The gate bot leaves through the entrance after 1.1 s and 3.5 m.
- In 200 random walks of 30 s, about 50 leave through the entrance.
- The title and the text of the panel have 90 words together.

## Change log

| Change | Run | Player | Text | World |
|--------|-----|--------|------|-------|
| 1 | 1 | earchibald | Add a stone lectern, 1.1 m high, in the middle of the room, with an open book and a small warm light. Within 2 m, a paper sound plays and "E: Read" shows. E opens a parchment panel with the last page of the field journal of Orla Venn, at most 90 words. E again or a movement closes it. Show "Find out what happened to Orla Venn." at the start of each run. The entrance stays the same. | 2 |
| 2 | 2 | earchibald | We should begin our HUD implementation. First: A compass! | 3 |

## Technical changes

| No. | Change | Version |
|-----|--------|---------|
| T1 | A job of the implementor can ask an advisor for text through the server: the route `POST /api/v1/job/ask`, the tool `tools/ask.js`, and a token for each job. The implementor had no permission to run `agy` (change 1, default D9). | 0.3.1 |
| T2 | The wiki in `wiki/`: lore, implementation notes, and the design lessons from the owner's other games. Each advisor gets `wiki/advisor-brief.md` in its prompt. The implementor keeps the lore pages current. | 0.3.2 |

## Version history

| Version | World | Server | Date | Content |
|---------|-------|--------|------|---------|
| 0.1.0 | 1 | 1.0.0 | 2026-12-19 | The first room, the web service, the change procedure and the gate. |
| 0.2.0 | 2 | 1.0.0 | 2026-12-19 | Change 1: the lectern, the field journal of Orla Venn, the reading panel and the start line. |
| 0.3.0 | 3 | 1.0.0 | 2026-12-19 | Change 2: the compass, the first instrument of the HUD. |
| 0.3.1 | 3 | 1.1.0 | 2026-12-19 | T1: a job can ask an advisor for text. A server does not remove the job lock of another server. |
| 0.3.2 | 3 | 1.1.0 | 2026-12-19 | T2: the wiki, and the advisor brief in each suggestion prompt. |
