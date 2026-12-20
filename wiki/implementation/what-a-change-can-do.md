---
type: Implementation
title: What a change can do
description: The technical limits and the existing building blocks that an advisor must know before it suggests a change.
tags: [implementation, limits, advisors]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T04:20:00Z }
sources:
  - { id: guide, resource: amendment-3d/CLAUDE.md }
  - { id: core3, resource: amendment-3d/worlds/3/core.js }
---

# Limits

- The implementor cannot see the 3D view. A change with simple geometry and exact numbers has the best result.[^guide]
- The view uses three.js r170 only. No other library is possible.[^guide]
- No image, sound or model files. The view draws textures on a canvas and makes sounds with the Web Audio API.[^guide]
- The simulation is pure and seeded. The same seed and the same inputs give the same run.[^guide]
- A bot must be able to leave through the entrance. For a lock, a key or a moving wall, the world gives the bot a solver.[^guide]
- One change is one thing. A list of five things is five changes.
- The server stores no state of the world between runs. Each run starts new. A thing that must stay from run to run needs a change to the server.

# Building blocks that exist (world 3)

| Block | In `MAP` | What it does |
|---|---|---|
| Floor | `floors` | A rectangle to walk on, with a kind of surface.[^core3] |
| Solid | `solids` | A box that blocks the adventurer: a wall, a lintel, the lectern.[^core3] |
| Object | `objects` | A thing to use with E inside a range. The use `read` opens a panel with a title and a text. It can have a prompt and a sound.[^core3] |
| Zone | `zones` | A rectangle on the floor. A zone with `ends` ends the run.[^core3] |
| Light | `lights` | A torch, daylight or a glow.[^core3] |
| HUD instrument | `hud` | An instrument on the screen. The compass is the only one.[^core3] |
| Start line | `intro` | One line of text at the start of a run.[^core3] |
| Ending | `ENDINGS` | A title and a text for each way that a run can end. A new ending is permitted.[^guide] |

# What is cheap and what is costly

- Cheap: a new solid, object, light or zone of a kind that exists; a new text; a new sound; a changed number.
- Medium: a new kind of object or use; a new HUD instrument; a door that opens; a second room; a new ending.
- Costly: a thing that moves by itself, a creature, state that stays between runs, more than one player.

This list is a judgement of the session that wrote this page, from the code of world 3. It is not a measured result.

# A good change text

- It says what the player sees, hears and can do.
- It gives sizes and positions in metres, or relative to a thing that exists ("on the north wall, in the middle").
- It says what stays the same.
- It adds to the lore or uses it. See [lore](/lore/).

[^guide]: `CLAUDE.md` of the repository, sections "Contracts that you must keep" and "How to implement a change".
[^core3]: `worlds/3/core.js`, `MAP`.
