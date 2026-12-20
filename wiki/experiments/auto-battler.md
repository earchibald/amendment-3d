---
type: Experiment
title: auto-battler
description: Design and market research for a single-player phone auto-battler whose rules are changed between sessions by language models, with no code written yet.
tags: [auto-battler, idle-game, self-modifying-rules, closed-rule-vocabulary, market-research, feedback-loop, llm]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: readme, resource: auto-battler/README.md }
  - { id: vision, resource: auto-battler/docs/01-vision-and-ideas.md }
  - { id: market, resource: auto-battler/docs/02-market-research.md }
  - { id: itch, resource: auto-battler/docs/research/itch-idle-and-llm-games.md }
  - { id: gitlog, resource: auto-battler/.git }
project: ~/Code/auto-battler
relevance: medium
---

# Overview

The project is a plan for an auto-battler on a phone with a "living ruleset".[^readme]
Language models propose rules, obstacles and puzzles in a closed grammar. A deterministic simulator tests each proposal.[^readme]
Characters in the fiction ask the player short questions, and the answers go to the developer as a design brief.[^vision]
The status is ideation. The vision document says that nothing is decided, and the repository has no code.[^readme][^vision]

The target feeling is "It noticed": the game changed because of something that the player did, and the game says so in character.[^vision]

# Design decisions

All decisions here are proposals in a brainstorm document.

| Decision | Reason |
|---|---|
| Generate into a grammar, not into code. A mutation has `scope`, `trigger`, `condition`, `effect` and `lifetime`. | Free text from a model is incoherent, and players exploit it. Closed-grammar composition is the only pattern that worked in the games that the research found.[^vision][^market] |
| The model gives a quality word (minor, notable, major). A table of the designer maps the word to a number. | Balance stays with the designer.[^vision] |
| The grammar must read like natural language, with examples in the prompt. | Research on game description languages found 100% valid output only under these conditions.[^market] |
| A gatekeeper simulates each proposal against about 30 reference boards. | It rejects a win-rate change outside about ±15 points, a round over a step cap, a unit that dominates, and a near copy of a live mutation.[^vision] |
| Skill-ordering test: after the change, a stronger reference board must still win against a weaker board. | A rule that removes the effect of skill is not sound.[^vision] |
| A quality-diversity archive: sort accepted mutations by behaviour features and prefer empty bins. | This acts against "10,000 bowls of oatmeal": content that is different in a technical sense and the same to the player.[^vision] |
| Each mutation states its cause in its text ("because you lean on this unit"). | A mutation is interesting in proportion to how much it refers to the player.[^vision] |
| Three kinds of change: a rule is offered with a choice, an obstacle is triggered in play, a puzzle is queued. | A puzzle has a solution that the simulator can verify ahead of time. A rule is the co-design surface of the player.[^vision] |
| Each offered rule has three answers: Keep, Banish, Twist. Twist takes one line of text from the player. | The document calls this the best design signal for the least effort.[^vision] |
| A Director decides when to show content. It is a small state machine, not a model. It fills queues at night. | Cloud calls must not be in the path of a turn. Other games had large bills, outages and waits of 3 to 4 seconds.[^vision] |
| Rules of thumb for the Director: a new mutation about each 2 runs, at most one interview in a session, a puzzle after 8 hours away, an obstacle after 3 easy wins. | Interviews must not feel like a survey.[^vision] |
| A fixed set stays out of reach of mutations: the six verbs, the board geometry, the shape of the economy, two stats for each unit, and the bands of the gatekeeper. | "The models cannot loosen their own leash."[^vision] |
| Characters propose and ask. They never act on the board. | In one reference game the AI characters solved the game for the player.[^vision] |
| The fiction must explain why the rules change. | Then players accept change as the point and not as instability.[^vision] |
| "Seal the codex": freeze the rules of an epoch as a named era, then start a new set. | This limits balance drift and removes bad mutations.[^vision] |
| Pin the model version and run the gatekeeper again after an upgrade. | A community claim says that one game lost about half of its review score after a silent model change.[^vision] |
| The first prototype steps use hand-written mutations with Keep, Banish and Twist, before any AI. | This shows if the premise is fun before money goes to inference.[^vision] |

# What worked and what did not

The project has no playtest, no code and no postmortem, so it has no evidence of its own.
Its evidence is from other games; see [auto-battler market](/references/auto-battler-market.md) and [LLM-generated game content](/references/llm-generated-game-content.md).
The second of two commits corrected the documents after an audit.[^gitlog]

# References that it uses

- [Auto-battler market](/references/auto-battler-market.md): which small auto-battlers stayed alive and why.[^market]
- [LLM-generated game content](/references/llm-generated-game-content.md): games and papers on model-made rules.[^itch]
- [Idle and incremental design](/references/idle-and-incremental-design.md): offline progress and "unfolding" games.[^itch]
- [The Art of Game Design lenses](/references/art-of-game-design-lenses.md): the lens of essential experience.[^vision]

# Ideas for Amendment 3D

1. Each change in the World tab can state its cause: which run and which act of the adventurer led to it.
2. An advisor can offer a "Twist" of an earlier feature (one line that changes it), not only a new feature.
3. A player can propose to banish a feature. The record must then keep the feature as banished, so no advisor proposes it again.
4. An advisor must check a suggestion against the list of features and avoid a near copy.
5. Ask the "oatmeal" question at intervals: after 20 worlds, can the player name five changes from memory?
6. A player can propose an obstacle for one run only (fog in one room), in contrast to a change that stays.
7. Keep a list of things that no change can touch. Amendment 3D has this list already as its fixed points.
8. The fiction can explain the change of the world: a journal, a builder or the dungeon itself can say why the room is different today.

[^readme]: auto-battler/README.md
[^vision]: auto-battler/docs/01-vision-and-ideas.md
[^market]: auto-battler/docs/02-market-research.md
[^itch]: auto-battler/docs/research/itch-idle-and-llm-games.md
[^gitlog]: `git log` in auto-battler
