---
type: Reference
title: AI Town
description: A demo of LLM-driven characters who live in a small town, used by the owner as the warning example of a sandbox without stakes.
tags: [llm-agents, sandbox, engagement, negative-example, reference-game]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: fun, resource: agent-adventures/docs/research/06-fun-spectator-loop.md }
  - { id: review-gd, resource: agent-adventures/docs/reviews/2026-05-20-v1-adversarial-game-design.md }
  - { id: spec, resource: agent-adventures/docs/specs/2026-05-20-agent-adventures-design.md }
  - { id: disposition, resource: agent-adventures/docs/reviews/2026-05-20-v1-disposition.md }
---

# Summary

From general knowledge: AI Town shows characters that LLMs drive. They walk in a town and talk, and a person watches.
A research brief of agent-adventures gives an "honest read" of it. The brief says that no public report on engagement exists, so its numbers are anecdote.[^fun]
The read: persons watched for about 10 to 20 minutes, took screenshots of funny lines, and left. It was "a tech demo people toured, not a show they followed".[^fun]
A reviewer was harder: "a curiosity exhibit you read for 90 seconds".[^review-gd]

# Design lessons

1. The brief's main lesson: an "LLM-driven sandbox without stakes is a screensaver".[^fun]
2. The cause: no stakes, no win or loss, no scarcity, nobody to root for. The world has no goal, so the watcher has no goal.[^fun]
3. The owner set the product mix from this: story first, about 30% sport, 0% sandbox. "Sandbox is dead for retention."[^fun][^spec]
4. A tick length copied from AI Town (6 s) got the label "tourism dressed as research". AI Town has no combat, so its pace says nothing about combat.[^review-gd]
5. The owner kept 6 s and wrote a risk: the tick can be wrong for combat.[^disposition][^spec]
6. The owner added an entrance rule to the engagement test: the test runs only when a named monster, a death or a tombstone is live. A single agent that only walks is "the screensaver failure mode".[^spec]
7. The brief's closing line: without voice, narration, suspense and a reason to return, the project is "AI Town with HP bars".[^fun]

# Where we used it

- [agent-adventures](/experiments/agent-adventures.md): the product mix, the engagement test and its entrance rule.

# Ideas for Amendment 3D

Amendment 3D has a fixed ending with no winner and no loser. Thus it has the same risk as a sandbox. These ideas add stakes and keep the fixed points.

1. Give each run something to gain or to lose before the adventurer goes out through the entrance: a thing to carry out, a light that runs low, a door that shuts.
2. Give the player a goal that the world states, for example a text on a wall or a line in the notes of the world.
3. Add scarcity: one key, three marks, a lamp with limited oil.
4. Before a change adds a character that only talks, add a reason to care about the character.
5. An advisor can ask of each suggestion: "what can the player want in this run that the player did not want before?" If the answer is "nothing", the change is decoration.

[^fun]: agent-adventures/docs/research/06-fun-spectator-loop.md
[^review-gd]: agent-adventures/docs/reviews/2026-05-20-v1-adversarial-game-design.md
[^spec]: agent-adventures/docs/specs/2026-05-20-agent-adventures-design.md
[^disposition]: agent-adventures/docs/reviews/2026-05-20-v1-disposition.md
