---
type: Reference
title: Level-design skill
description: A general skill for coding agents that gives rules of thumb for level structure, pacing, guidance of the player and difficulty.
tags: [level-design, pacing, guidance, environmental-storytelling, difficulty, secrets]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: skill, resource: ~/.agents/skills/level-design/SKILL.md }
  - { id: lock, resource: ~/.agents/.skill-lock.json }
resource: https://github.com/pluginagentmarketplace/custom-plugin-game-developer.git
---

# Summary

The owner has a skill named `level-design` installed for coding agents. It is not in the workspace `~/Code`.[^skill]
The lock file says that it comes from a public plugin for game developers.[^lock]
The skill is general. It names no author and gives no sources, so its numbers are rules of thumb.[^skill]
Its other files (a guide, a configuration, a planner script) are stubs of some lines.

# Design lessons

## Five pillars

1. Flow: guide the player through the space.
2. Pacing: control intensity and moments of rest.
3. Discovery: reward exploration.
4. Clarity: the player always knows where to go.
5. Challenge: tests of skill that teach.[^skill]

## Structure

- A linear level is easy to pace but gives little reason to play again.[^skill]
- A hub with spokes gives choice but can feel disconnected.[^skill]
- A level with ability gates ("locked: need ability X") gives backtracking, and the player can get lost.[^skill]

## Pacing

- The intensity follows the pattern: build, peak, rest, and then again.[^skill]
- The build introduces a mechanic safely. The peak tests the skill. The rest is a safe zone with story, exploration and refill.[^skill]

## Teaching by design

1. Introduce the mechanic where the player cannot die.
2. Use the same mechanic with a consequence.
3. Add timing to the learned skill.
4. Combine mechanics.[^skill]

## Guidance

- Light: a bright path through dark areas leads to the objective. Warm light means safe and cold light means danger.[^skill]
- Landmarks: tall structures, a unique colour for a key place, a repeated motif.[^skill]
- Architecture: lines that lead to the objective, a frame around it, empty space around a key object.[^skill]

## Story in the environment

- Objects tell the story: things left behind, damage, belongings, notes.[^skill]
- There are three layers: the surface (obvious), the hidden (for the explorer), the deep (lore for the dedicated player).[^skill]

## Troubleshooting

- Players get lost: add light, landmarks, signs at each decision point, or a compass.[^skill]
- Players skip optional content: show a part of the secret, put a reward near the main path, add a sound cue.[^skill]
- A level is boring: add peaks and valleys, and add shortcuts for backtracking.[^skill]

## Rule-of-thumb numbers

- A puzzle level: 10 to 20 minutes, 0 to 2 deaths, 1 to 2 secrets.[^skill]
- An RPG level: 30 to 60 minutes, 1 to 3 deaths, 5 to 10 secrets, safe rooms as checkpoints.[^skill]

# Where we used it

No project of the owner cites this skill. Two projects use the same ideas:

- [s1-battle](/experiments/s1-battle.md): a taught first fight, a tell on each door, and a refuge as a rest.
- [hide-and-seek](/experiments/hide-and-seek.md): three biomes that each teach one rule.

# Ideas for Amendment 3D

- Put one warm light at the entrance, so the adventurer can always find the way out. This supports the third fixed point.
- Introduce each new hazard first in a form that cannot kill, and then with a consequence.
- Put a safe room after a room with a hazard, so the world has a peak and a rest.
- Add one landmark with a unique colour for each region of the world.
- Show a part of each secret from the main path: a crack, a light behind a grate, a sound.
- Keep three layers of story: a thing in plain view, a hidden note, and a deep detail for a later run.

[^skill]: ~/.agents/skills/level-design/SKILL.md (version 2.0.0)
[^lock]: ~/.agents/.skill-lock.json, as the sweep reported it
