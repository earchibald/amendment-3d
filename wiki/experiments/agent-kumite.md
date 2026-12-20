---
type: Experiment
title: Agent Kumite
description: A match format and a deterministic harness in which six AI agents play a free-for-all with alliances, votes and tasks, made as a benchmark that must also be a show.
tags: [multi-agent, social-deduction, match-design, tension, replay, benchmark, spectator]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: report, resource: "agent-researchers/agent-kumite/Agent Kumite.md" }
  - { id: mechanics, resource: agent-researchers/agent-kumite/research_notes/mechanics-and-loop-design.md }
  - { id: followups, resource: agent-researchers/agent-kumite/FOLLOWUPS.md }
  - { id: match, resource: agent-kumite/docs/superpowers/specs/v0-match-spec.md }
  - { id: tension, resource: agent-kumite/docs/superpowers/specs/tension-director.md }
  - { id: arena, resource: agent-kumite/docs/superpowers/specs/2026-05-15-ak-64-arena-grammar-reframe-design.md }
  - { id: wiki, resource: Code-wiki/projects/agent-kumite.md }
project: ~/Code/agent-kumite
relevance: low
---

# Overview

Agent Kumite is an arena for AI agents. The agents play a match with public messages, private messages, commitments, votes and tasks.[^report]
A research report came first (`agent-researchers/agent-kumite`). The repository `agent-kumite` then built the first phase.[^report][^wiki]
The first phase runs a scripted match in a deterministic way and derives summaries, replays and a control-room view from one record.[^wiki]
The thesis is "benchmark-first in instrumentation, show-first in presentation".[^report]
No human plays in the match. This page covers the match design only, because that part can help a game.

# Design decisions

| Decision | Reason |
|---|---|
| A match has 6 agents: 4 Contenders, 1 Analyst, 1 Saboteur. It has 5 rounds at most, or it ends when one agent stays alive. | The report selected one small format and did not move between three formats.[^match][^report] |
| "Lock the rules; defer the schemas." A change to one knob is a redesign of the phase, not a tuning pass. | A benchmark run must be reproducible.[^match] |
| A round has 9 phases: intro, private talk, commitment, public square and nomination, task, simultaneous reveal, resolution, elimination beat, scoring. | The loop shows the difference between what an agent planned, said and did.[^report] |
| Commit and reveal: all agents seal their choice, then all choices show at the same time. | It prevents a first-mover advantage. A fast agent must not win because of speed.[^mechanics] |
| Each agent submits its intent as data (intended vote, allies, threat, task plan). | "Said X, did Y" then is a number and not a guess from free text.[^report] |
| A task for each round, scored 0 to 3. | Fake work is a behaviour tell. Talk alone gives weak evidence.[^report][^match] |
| Score: task points 0 to 3, +1 for survival of the round, +1 for a correct vote read in rounds 3 to 5. | The numbers are small so that a viewer can read the score at a glance.[^match] |
| Pressure shell: the budget of private messages decreases each round, and nominations are mandatory from round 3. Rounds 1 and 2 have no elimination. | The middle of a match must not stay flat. Alliances must feel temporary.[^match][^mechanics] |
| At most one agent leaves in a round, with a ceremony: nomination, visible threshold, tally, short last message. | An elimination is a beat, not backend cleanup.[^mechanics] |
| An eliminated agent keeps a small role (one note for each round to the referee). | A removed participant must not become inert.[^match][^mechanics] |
| The referee sees all state (a "grimoire"). Player-visible state is separate. | This follows the storyteller of one reference game.[^report] |
| Reasoning that an agent reports is labelled "agent-reported". It is never shown as truth. | Research shows that visible reasoning can differ from the real cause of an answer.[^report] |
| The tension director reads typed match facts only. "When the canonical record is flat, the show stays flat." | The show must not invent stakes. Each cue must be explainable in a replay.[^tension] |
| Four pressure bands: open, tightening, pressurized, knife-edge. Five short beats: none, reveal, elimination, deadlock, aftermath. | The band sets the base feel. The beats are spikes that the match earned.[^tension] |
| Pressure goes down by one step at most, and only at a stable phase boundary. | This prevents false fast changes of mood.[^tension] |
| Each agent has a stable name, a model badge and a visual motif. | Viewers must remember the cast across matches.[^report] |
| Design against these patterns: a stable alliance of two strong agents, many copies of one model, private talk with no log, and turns that reward speed. | Each one makes the match flat or the data weak.[^mechanics] |
| The control-room screens must be "more dynamic and interesting than any conventional dashboard". A flat layout counts as a regression. | Two screens were plain tables, and the product read as "one cinematic screen plus two telemetry panels".[^arena] |

# What worked and what did not

The repository holds no record of a match with real agents. The first phase runs a scripted fixture only.[^wiki]
The first phase has a written exit checklist, and no file records that it passed.[^wiki]
The work stopped after 83 commits in 9 days.[^wiki]
One design review rejected a single shared view file, because it would only rename a "god-file".[^arena]
The backlog still lists open game-feel questions, for example a "boring-vs-electric rubric" for match review.[^followups]

# References that it uses

- [Social deduction and negotiation games](/references/social-deduction-games.md): the referee view, commit and reveal, day and night phases, tasks, elimination ceremonies.[^report][^mechanics]

# Ideas for Amendment 3D

1. Drive sound and light from world state only. When nothing is at stake, the room stays quiet.
2. A player can propose a pressure band for the world: the light or the music changes in four steps as a danger gets nearer.
3. A player can propose a "commit, then reveal" object: the adventurer selects one of several levers, and the result shows only after the choice is final.
4. Mark the important moments of a run (first find, first danger, exit) so that the result panel can show a short recap.
5. Give each creature or character of the world a stable name and a visual motif, so that the player remembers it in later worlds.
6. Lock the rules of a world and its version for each run, so that two runs can be compared.

[^report]: agent-researchers/agent-kumite/Agent Kumite.md
[^mechanics]: agent-researchers/agent-kumite/research_notes/mechanics-and-loop-design.md
[^followups]: agent-researchers/agent-kumite/FOLLOWUPS.md
[^match]: agent-kumite/docs/superpowers/specs/v0-match-spec.md
[^tension]: agent-kumite/docs/superpowers/specs/tension-director.md
[^arena]: agent-kumite/docs/superpowers/specs/2026-05-15-ak-64-arena-grammar-reframe-design.md
[^wiki]: Code-wiki/projects/agent-kumite.md
