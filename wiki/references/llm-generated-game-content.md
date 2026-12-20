---
type: Reference
title: LLM-generated game content
description: Games and research papers in which a language model makes rules or content at run time, and the lessons that the auto-battler research took from them.
tags: [llm, generated-content, closed-rule-vocabulary, oatmeal-problem, simulation-gate, quality-diversity, model-drift]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: market, resource: auto-battler/docs/02-market-research.md }
  - { id: itch, resource: auto-battler/docs/research/itch-idle-and-llm-games.md }
  - { id: vision, resource: auto-battler/docs/01-vision-and-ideas.md }
---

# Summary

The auto-battler research looked for games in which a model changes the rules and not only the dialogue.[^itch]
All statements here come from those reports. This wiki did not check the citations again.
The reports found no game with commercial success whose rules a model makes at run time.[^market]

| Game or prototype | What the model makes | Result in the reports |
|---|---|---|
| AI Dungeon | Free text | The reference for unbounded text, and for why unbounded text is incoherent. |
| Hidden Door | Story passages between choices | A design review said "no truth behind it": the world changes after the fact to fit the choices. |
| Vaudeville | Suspects in a mystery | Players preferred to break the AI. The inference bill was large, and outages occurred. |
| Retail Mage | A judge of improvised actions, and items | The AI characters solved problems for the player. Structured generation cut the cost 1000 times. |
| Suck Up! | Characters that the player persuades | "Hilarious but repetitive." A community claim says that reviews fell after a model change. |
| AI Roguelite | Locations, enemies, items, mechanics | The clearest shipped example, with 82% positive reviews. |
| Infinite Craft | The result of each pair of elements | It works because each pair is computed one time and stored, and the rule (combine two things) never changes. |
| Everchanging Grimoire | Tags from a fixed vocabulary | The engine does the calculation. |
| Pharos Night | Cards with levels low, medium, high | The designers map levels to numbers. Players in a test of 13 persons still had problems with predictability and control. |
| Nomic with language models | Rule amendments | Strong models used scoring loops that refer to themselves. Older models forgot rules. |

Research results that the reports cite.[^market][^itch]

- **The oatmeal problem** (Compton): a generator can make 10,000 bowls of oatmeal that are each unique and all the same to a person. A later paper says that more variety for each unit of encoded knowledge gives blander results.
- **MORTAR skill-ordering test**: a rule change is sound if a stronger agent still wins against a weaker agent.
- **GAVEL, quality-diversity archive**: sort results by behaviour features and prefer empty bins.
- **Game description languages**: models gave 100% valid descriptions only with the full grammar and examples in the prompt, and with a language that reads like natural language.
- **A studio loop**: simulate at mass, let a model read the aggregate statistics, let the model adjust parameters.
- **A study of 508,000 reviews**: disclosed generative AI correlates with worse reviews. The stigma is strongest for art and weakest for personalization and dynamic balance.

# Design lessons

1. Let the model compose from a closed grammar. Let the engine do the calculation.[^market]
2. Simulate before the content reaches a player. "The model proposes; the sim disposes."[^vision]
3. Keep model calls out of the path of a turn. Fill a queue in advance, and store each result.[^vision]
4. Pin the model version. Run the gate again after a model change.[^vision]
5. Tie generated content to mechanics and to the persistent state of the world. Decoration alone is oatmeal.[^market]
6. Keep the AI from play for the player. It proposes and asks.[^vision]
7. Use AI for mechanics and dialogue, not for art. Disclose it, and show that a person curates.[^market]
8. No shipped game has characters in the fiction who interview the player to feed the design. The reports call this open territory.[^market]

# Where we used it

- [auto-battler](/experiments/auto-battler.md): the grammar, the gatekeeper and the Director come from these lessons.[^vision]
- [evolving-rpg](/experiments/evolving-rpg.md) and [grimoire](/experiments/grimoire.md) built the same pattern: closed data, a gate, and a person who ratifies. Their files do not cite this research.
- [amendment](/experiments/amendment.md) differs: its amendments are free text and become code. Its guards are the simulation gate, the objection, and versioned rulesets that permit a return.

# Ideas for Amendment 3D

1. Amendment 3D turns free text into code, which the research calls the hard path. So the guards matter most: the check, the fixed points, and a new world directory for each change.
2. A change must touch the mechanics or the persistent state of the world. Advisors must not suggest decoration only, three times in sequence.
3. Advisors can keep a small archive of features sorted by kind (room, object, creature, sound, rule) and suggest for an empty kind.
4. A skill test for the gate: a bot that searches well must still do better than a bot that walks at random, after each change.
5. A character in the world can ask the player one short question at the exit, and the answer goes to the advisors. Ask at most one question in a run.
6. Show the player who made each part of a change: the player, an advisor or the implementor.

[^market]: auto-battler/docs/02-market-research.md
[^itch]: auto-battler/docs/research/itch-idle-and-llm-games.md
[^vision]: auto-battler/docs/01-vision-and-ideas.md
