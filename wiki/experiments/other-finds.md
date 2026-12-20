---
type: Experiment
title: Other finds from the workspace
description: Small game-design finds from projects of the owner that are not games of the dungeon type, with one section for each project.
tags: [sweep, pressure-plates, branching-story, onboarding, hand-input, input-mapping, physics, scoring]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: mlp-readme, resource: ml-playground/README.md }
  - { id: mlp-code, resource: ml-playground/index.html }
  - { id: quest-lab, resource: cfop-quest/docs/quest-cube-lab.md }
  - { id: onboarding, resource: cfop-quest/docs/onboarding.md }
  - { id: cross-drill, resource: cfop/docs/cross-drill.md }
  - { id: yoto-cards, resource: yoto-mcp/skills/interactive-cards/SKILL.md }
  - { id: yoto-plan, resource: yoto-smart-stream/docs/PLANNING_QUESTIONS.md }
  - { id: concept-lab, resource: claude-marketplace/plugins/interactive-reports/skills/interactive-reports/references/concept-lab-pattern.md }
  - { id: kumite-notes, resource: agent-researchers/agent-kumite/research_notes/spectacle-identity-and-gamefeel.md }
  - { id: lego-spec, resource: lego-mario-bridge/docs/superpowers/specs/2026-06-27-lego-mario-bridge-design.md }
  - { id: lego-code, resource: lego-mario-bridge/gestures.py }
  - { id: dice-log, resource: airpods-dice/.git }
  - { id: dice-tuning, resource: airpods-dice/DiceCore/Sources/DiceCore/Tuning.swift }
project: ~/Code
relevance: low
---

# Overview

This page collects small finds from a sweep of the workspace. No project here is a first-person game.
Each section gives the design decisions of one project. The last section gives the ideas for Amendment 3D.

# Design decisions

## ml-playground (an obstacle course that learning agents solve)

- The user paints a course on a grid of 20 by 20. Eight agents learn it by tabular Q-learning.[^mlp-code]
- The course pieces are: wall, trap (sends the agent back to the start), spinner (throws the agent in a random direction), pressure plate.[^mlp-code]
- All pressure plates must be active before the goal counts. The reason from the README: plates make the course harder and more interesting.[^mlp-readme]
- Default rewards: goal +100, plate +5, step -0.1, wall -1, trap -10, goal before all plates -5.[^mlp-code]
- With the jump option, an agent can jump a trap that is 2 tiles wide or less. A jump onto a wall fails.[^mlp-code]
- The help text says "+5" for a jump but the code uses -0.01. This is a fault in the text.[^mlp-code]

## cfop-quest (a Rubik's cube trainer with a mixed-reality lab)

- The word "quest" names a headset here. It is not a quest system.[^quest-lab]
- A button fires only when the fingertip goes through its face from the front, one time for each poke.[^quest-lab]
- The exit needs a second poke in 3 s, so a stray finger does not end the session.[^quest-lab]
- The hands are not drawn, because the drawn joints got in the way.[^quest-lab]
- The onboarding had 10 dated reworks. One rule from them: show no symbol on a page before the page that teaches it.[^onboarding]
- A reload lost the progress of the learner. The correction keeps the level and the place at each step.[^onboarding]
- Half turns confused a newcomer, so the demonstration uses quarter turns only.[^onboarding]
- A screen for each solved stage was added at the request of the owner.[^onboarding]
- Random sampling cannot give a puzzle of an exact difficulty. The generator selects a position at an exact distance from a table of 190,080 positions.[^cross-drill]

## yoto-mcp and yoto-smart-stream (branching audio stories)

- The author writes a story graph and never the raw device events. A compiler makes the events.[^yoto-cards]
- There are three node types: a choice (two exits), a segment (one exit) and an end.[^yoto-cards]
- The author declares one expected walk for each promised path. The compile fails if a walk differs.[^yoto-cards]
- The reason: a jump to a missing key fails silently on the player.[^yoto-cards]
- The plan starts with 2 to 4 choices. For more than two options it presents two and permits a replay.[^yoto-plan]

## claude-marketplace (the concept-lab pattern)

- A game concept goes to the owner as three pages: a decision form, an animated wireframe, and scenario examples.[^concept-lab]
- One failure is recorded: the form data was read as the wrong game type, and a full specification was built for it.[^concept-lab]
- The rule since then: repeat the parsed choices to the owner before work starts.[^concept-lab]

## agent-researchers (the Agent Kumite research mission)

- The game page is [agent-kumite](/experiments/agent-kumite.md). The research notes add guidance on sound.[^kumite-notes]
- The sound follows the match state: a calm layer while agents plan, a pulse at the reveal, a hit with a decay tail at an elimination.[^kumite-notes]

## lego-mario-bridge (a toy figure as a game controller)

- Tilt steers. The tilt value is smoothed (0.5 of the last value) and has a threshold of 20 on a range of about 55.[^lego-code][^lego-spec]
- A gesture fires one time when its bit rises. It fires again only after the bit clears.[^lego-code]
- When two gestures rise together, a priority order decides: jump, then shake, then flip.[^lego-code]
- Noise bits such as "moving" and "crash" are ignored.[^lego-spec]

## airpods-dice (dice that a shake of the earphones throws)

- A shake starts the throw. A calm period of 0.075 s releases the dice.[^dice-log]
- Eight table surfaces change restitution, friction, roughness and softness. Each has one line of text that says how it behaves.[^dice-tuning]
- The dice keep their real size in the physics. The tray gets narrower when the user makes the dice larger.[^dice-log]

# What worked and what did not

The evidence is in the sections above: the ten onboarding reworks, the wrong game type in the concept lab, and the help text of ml-playground.
No playtest notes exist for the other projects.

# Ideas for Amendment 3D

- Add pressure plates that must all be down before a door opens. The entrance must not be behind that door.
- Add a spinner floor that turns the adventurer to a random direction. Use `rnd(S)` so the run stays the same for the same seed.
- Add a trap that sends the adventurer back to the start room and does not end the run.
- Write each new puzzle as data, and let `tools/check.js` walk each promised path, as the story compiler does.
- Make a hidden button fire one time for each press, and only from the front.
- Make the ambient sound follow the state of the run: calm in a safe room, a pulse near a hazard.
- Give floor surfaces different friction or sound, with one line of text for each in the notes of the world.
- Do not show a symbol or a word before the room that teaches it.

[^mlp-readme]: ml-playground/README.md
[^mlp-code]: ml-playground/index.html
[^quest-lab]: cfop-quest/docs/quest-cube-lab.md
[^onboarding]: cfop-quest/docs/onboarding.md
[^cross-drill]: cfop/docs/cross-drill.md
[^yoto-cards]: yoto-mcp/skills/interactive-cards/SKILL.md
[^yoto-plan]: yoto-smart-stream/docs/PLANNING_QUESTIONS.md
[^concept-lab]: claude-marketplace/plugins/interactive-reports/skills/interactive-reports/references/concept-lab-pattern.md
[^kumite-notes]: agent-researchers/agent-kumite/research_notes/spectacle-identity-and-gamefeel.md
[^lego-spec]: lego-mario-bridge/docs/superpowers/specs/2026-06-27-lego-mario-bridge-design.md
[^lego-code]: lego-mario-bridge/gestures.py
[^dice-log]: `git log` of airpods-dice and DiceCore/Sources/DiceCore/RollDetector.swift
[^dice-tuning]: airpods-dice/DiceCore/Sources/DiceCore/Tuning.swift
