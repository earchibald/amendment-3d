# Amendment 3D: evolution record

This document tracks the world as it changes. Git holds the version history of this file and of the game.

- Game: a local web service. `README.md` gives the start command.
- Description of the world in force: `worlds/<n>/notes.json` of the active world. The World tab of the service shows it.
- Current version: **0.1.0**
- Current world: **1**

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

## The world in force (world 1)

| No. | Feature | Source |
|-----|---------|--------|
| W1 | The world is one stone room. It is 8 m wide, 6 m long and 3 m high. | Initial specification |
| W2 | The entrance is a doorway in the south wall. A passage of 3 m goes from the doorway to the daylight. | Initial specification |
| W3 | A run starts just inside the doorway. The adventurer looks into the room, and the entrance is behind. | Initial specification |
| W4 | When the adventurer goes out through the entrance, the run ends. No player wins, and no player loses. | Initial specification |
| W5 | Two torches on the east wall and the west wall light the room. | Initial build |
| W6 | After each run, the player can propose one addition or one change to the world. | Initial specification |

## Defaults (world 1)

| No. | Default |
|-----|---------|
| D1 | The adventurer walks at 3.2 m/s and runs at 5.2 m/s. The eye height is 1.6 m. |
| D2 | The adventurer cannot go through a wall. The adventurer slides along it. |
| D3 | The run ends 2.3 m after the doorway, in the passage. |

## Known properties (world 1)

- The gate bot leaves through the entrance after 1.1 s and 3.5 m.
- In 200 random walks of 30 s, about 56 leave through the entrance.

## Change log

| Change | Run | Player | Text | World |
|--------|-----|--------|------|-------|

No change is in the world yet.

## Technical changes

| No. | Change | Version |
|-----|--------|---------|

## Version history

| Version | World | Server | Date | Content |
|---------|-------|--------|------|---------|
| 0.1.0 | 1 | 1.0.0 | 2026-12-19 | The first room, the web service, the change procedure and the gate. |
