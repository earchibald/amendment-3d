---
type: Reference
title: SillyTavern and the RPG Companion extension
description: A chat front end for LLM role-play and an extension that adds game trackers to it, studied by the owner for lore injection and tracked state.
tags: [llm-roleplay, lore, world-info, state-tracking, reference-software]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: deep-dive, resource: agent-adventures/sillytavern-deep-dive.md }
  - { id: companion, resource: agent-adventures/rpg-companion-report.md }
  - { id: interrupt, resource: agent-adventures/docs/plans/interrupt-design-sillytavern-rpg-upf.md }
  - { id: critique, resource: agent-adventures/sillytavern-deep-dive-critique.md }
---

# Summary

SillyTavern is a chat front end in which a person plays a role with an LLM character. The RPG Companion extension adds game mechanics to the chat.[^deep-dive]
The owner studied both in the agent-adventures directory. The study files are not committed there. Their main purpose was a design for another agent project, not for the game.[^interrupt]
A critique file challenges the study on six points, one of which is "over-indexing on a single project".[^critique] Thus read the lessons as ideas, not as tested results.

What the local files say about the two programs:

- **World Info** (SillyTavern): knowledge entries with keyword triggers. An entry enters the prompt only when a trigger word appears in the recent chat. An entry can stay active for some turns ("sticky"), wait ("delay") or rest ("cooldown").[^interrupt]
- **Post-history instructions** (SillyTavern): one instruction block at the end of the prompt, which the model reads last.[^interrupt]
- **Trackers** (RPG Companion): numeric stats (health, energy and others), mood, conditions, skills, inventory; an info box with date, weather, temperature, time and location; a list of characters who are present, with relationship and thoughts; one main quest and a list of optional quests; a dice roll.[^companion]
- **Locks** (RPG Companion): the person can lock a field, and the model is told not to change it.[^deep-dive]
- **Chapter checkpoints** (RPG Companion): a marker hides all earlier messages from the context.[^deep-dive]

The local report says that the development of RPG Companion moved to Marinara Engine.[^companion] See [Marinara Engine](/references/marinara-engine.md).

# Design lessons

1. **Lore on a trigger.** Sparse knowledge that fires on a keyword gives exact recall of important facts. The study calls World Info the "most innovative feature" of SillyTavern.[^interrupt]
2. **Timed lore.** Sticky, delay and cooldown give lore a rhythm: a fact stays for a time, then rests.[^interrupt]
3. **The last word wins.** Models weight the end of a prompt most. Put the rule that must hold at the end.[^interrupt]
4. **The N-1 commit rule.** The model sees the tracked state from before its last answer, not its own fresh output. This prevents a feedback loop.[^deep-dive]
5. **Display and truth are two objects.** What the screen shows and what the model reads are kept apart.[^deep-dive]
6. **A state snapshot per message.** Each answer stores the tracker state. A person can ask "what were my stats at message 47?"[^deep-dive]
7. **Quests as light data.** One main quest and some optional quests, as titles only, are sufficient for flavour. The study says that this is too weak for reliable task tracking.[^deep-dive]
8. **The model decides too much.** In both programs the LLM decides what changed in the world. The study prefers an engine that owns the state. See [Unlimited Possibilities Framework](/references/unlimited-possibilities-framework.md).[^deep-dive]

# Where we used it

- [agent-adventures](/experiments/agent-adventures.md): study files only. I found no game rule that comes directly from them.

# Ideas for Amendment 3D

1. Lore that fires on a trigger: a journal page, a wall text or a sound that appears only when the adventurer does a specific thing or enters a specific zone. Keep the entries as data in `MAP`.
2. Give triggered lore a cooldown, so that a text does not repeat each time the adventurer passes.
3. A small info line in the view (class `hud`) with time of day or weather of the world, if a change adds these.
4. One main goal and one or two optional goals as short texts in the world. The entrance stays the only ending.
5. For the advisors: the notes of a world (`notes.json`) are the tracked state that they read. Keep them true and short, and put the most important rule last in a prompt.

[^deep-dive]: agent-adventures/sillytavern-deep-dive.md
[^companion]: agent-adventures/rpg-companion-report.md
[^interrupt]: agent-adventures/docs/plans/interrupt-design-sillytavern-rpg-upf.md
[^critique]: agent-adventures/sillytavern-deep-dive-critique.md
