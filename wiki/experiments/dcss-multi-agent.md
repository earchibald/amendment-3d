---
type: Experiment
title: DCSS decision ladder
description: A tiered AI player for Dungeon Crawl Stone Soup in which a fast layer plays and harder decisions go up to larger models and to the person.
tags: [dcss, roguelike, ai-player, interrupts, decision-routing, cockpit, human-in-the-loop, pacing]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: readme, resource: dcss-multi-agent/README.md }
  - { id: claude-md, resource: dcss-multi-agent/CLAUDE.md }
  - { id: interrupts, resource: dcss-multi-agent/src/ladder/interrupts.py }
  - { id: routing, resource: dcss-multi-agent/src/ladder/routing.py }
  - { id: authority, resource: dcss-multi-agent/src/ladder/authority.py }
  - { id: jev, resource: dcss-multi-agent/src/ladder/jev.py }
  - { id: runs, resource: dcss-multi-agent/runs }
  - { id: gitlog, resource: dcss-multi-agent/.git }
project: ~/Code/dcss-multi-agent
relevance: medium
---

# Overview

This project does not make a game. It makes a player for an existing game, [Dungeon Crawl Stone Soup](/references/dungeon-crawl-stone-soup.md) (DCSS).[^readme]
The player is a "decision ladder". The Reflex tier runs the game and stops on each interrupt. Harder decisions go up: Jev (a fast judgment model), Tactics, Strategy, then the person.[^claude-md]
The repository holds the Reflex tier, a stub for the higher tiers, and a web "cockpit" that shows the game and asks the person for decisions.[^readme]
For Amendment 3D, the value is the list of moments in a dungeon crawl that need a decision, and the way that the project paces a game for a watcher.

# Design decisions

| Decision | Reason |
|---|---|
| The unit of play is the interrupt: something that stops routine steps. | Routine exploration needs no thought. Each interrupt is a moment where a decision can matter.[^interrupts] |
| An interrupt has a source. `dcss` means the game stopped by itself (explore, travel and rest stop). `ladder` means a detector of the project noticed it. | The game does not stop for all dangers, so the project adds its own detectors.[^interrupts] |
| Own detectors: HP slope (a loss of 30% of maximum HP in 5 turns), status change, no progress (limit 2), prompts, junctions. | These are dangers that build slowly and that the game does not announce.[^interrupts] |
| A junction is 3 or more separate groups of frontier cells within radius 7. | Three unexplored directions is a real choice of route.[^interrupts] |
| Features are decisions: downstairs (descend), branch stairs (enter a branch), portal, altar (select a god). | These choices change the whole run, so they go straight to the top tier.[^interrupts] |
| Code, not a model, decides which tier gets an interrupt. Five rules, first match wins. | The route must be predictable and testable. The model gives only narrow answers.[^routing] |
| The fast model answers fixed questions: threat (0 to 3: trivial, routine, serious, deadly), needs a plan, unfamiliar, worth the attention of the player, next routine goal. | The model "never names a tier". It gives judgments, and code applies thresholds.[^jev] |
| Thresholds: threat 2.0 or more, or needs-plan 0.6 or more, goes to Strategy. Player-worthy 0.7 or more goes to Strategy in recommend mode. | Serious danger gets the strongest thinker.[^routing] |
| A routine goal runs in Reflex only if threat is below 1.0, confidence is 0.8 or more, and the goal is on a list: fight in melee, pick up, keep exploring, rest. | Only safe, known goals run without thought.[^routing][^jev] |
| Each decision type has an authority rule. In assisted mode, "fight a unique monster" and "select a god" always go to the person. "Descend" goes to Strategy when the level is explored or the threat is 2.0 or more; if not, it asks the person. Flee, break off a fight, pick up and drop go to Strategy. | The person keeps the decisions that an experienced player wants to make personally.[^authority] |
| An idle switch gives a waiting decision to Strategy after a set number of minutes. | The game continues when the person goes away.[^readme] |
| A decision card offers only actions that Reflex can do. It marks the recommendation. It has two exits: "Take the wheel" and "End game". | The person never selects something that cannot happen.[^readme] |
| "Take the wheel" lets the person play the same save. "Hand back" gives it back to the bot. The cockpit records the keys of the person between game states. | The record shows how the person played. The project keeps it "to learn from".[^readme] |
| A pause between actions (0 to 5 s) slows the bot. Explore and travel then walk at 0.1 s per square or slower. | A watcher can follow, and "the player doesn't jump down a hallway".[^readme] |
| The Assist panel shows a maximum of three recommended moves, best first, each with its keys and a reason. | A new player learns what the moment offers.[^readme] |
| A stub decides for the missing tiers. When it has no safe answer, it raises an "escalation". | Games keep moving, and each escalation marks where a higher tier must work.[^readme] |
| Text from the game (messages, monster names, item names) is data, never an instruction. | A game text must not steer the AI that builds or plays.[^claude-md] |

# What worked and what did not

- The run directories hold 40 summaries with 44 games. No summary records a death. The deepest place is level 4 of the main dungeon.[^runs]
- 29 of the 44 games ended with "take over", when the person took the game.[^runs]
- Counted interrupts: item in view 531, hostile in view 462, feature in view 121, escalation 50, status change 34, HP slope 30, no progress 25, junction 8.[^runs]
- Thus items and monsters that come into view are most of the decision moments. Route junctions are rare.[^runs]
- The 25 no-progress interrupts show that the bot got stuck. Commits add a way out of webs and nets, and the "stuck" card recommends "Take the wheel".[^runs][^gitlog]
- Commits changed the order of play: visit shops before greedy explore, and ask "downstairs in view" only once per floor.[^gitlog]
- The Tactics and Strategy tiers are not wired to play. I found no evidence of how they perform.[^readme]

# References that it uses

- [Dungeon Crawl Stone Soup](/references/dungeon-crawl-stone-soup.md), version 0.34.0, on a local webtiles server.[^readme]

# Ideas for Amendment 3D

1. Use the interrupt list as a checklist for content. A good change adds something that stops routine walking: an item in view, a creature in view, a feature, a junction.
2. Add a junction with three unexplored ways. The run logs show that real route choices are rare, so each one is valuable.
3. Add a feature that asks a question with a lasting effect, as an altar does. One such choice per run is sufficient.
4. Add a warning before slow danger: a sound or a screen effect when the adventurer loses health quickly.
5. Add a "nothing happened for a long time" detector. The world can then give a hint, or the result panel can tell the player.
6. Record what the player did between states. An advisor can read the record and suggest a change from real play.
7. For an automatic walk (the bot of the gate, or a later demo mode), move at a pace that a person can follow.

[^readme]: dcss-multi-agent/README.md
[^claude-md]: dcss-multi-agent/CLAUDE.md
[^interrupts]: dcss-multi-agent/src/ladder/interrupts.py
[^routing]: dcss-multi-agent/src/ladder/routing.py
[^authority]: dcss-multi-agent/src/ladder/authority.py
[^jev]: dcss-multi-agent/src/ladder/jev.py
[^runs]: the `summary.json` files in dcss-multi-agent/runs, counted on 2026-12-19
[^gitlog]: `git log` of dcss-multi-agent
