---
type: Topic
title: A world that changes after each run
description: How the earlier projects kept a game sound and interesting while its rules or its world changed.
tags: [topic, changing-rules, gate, versions]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T05:00:00Z }
---

# Summary

Five projects of the owner let the rules change between runs. Amendment 3D is the sixth. They agree on a small set of protections.

Each lesson comes from the pages that its line names. Those pages give the sources in the projects.

# Lessons

1. Keep a small fixed core that no change can touch. Nomic has immutable rules, evolving-rpg has the Covenant, and Amendment 3D has three fixed points. Evidence: [nomic](/references/nomic.md), [evolving-rpg](/experiments/evolving-rpg.md), [auto-battler](/experiments/auto-battler.md), [rule-vocabulary-prior-art](/references/rule-vocabulary-prior-art.md).
2. Each change must pass a simulation gate before a player sees it. Amendment plays 300 games, and evolving-rpg runs four trials. Evidence: [amendment](/experiments/amendment.md), [evolving-rpg](/experiments/evolving-rpg.md), [grimoire](/experiments/grimoire.md).
3. A gate must look for exploits, not only for faults. A rule "+1 might for each wait" reached +18 before a trial refused it. Evidence: [evolving-rpg](/experiments/evolving-rpg.md).
4. Refuse a change that never has an effect. One accepted rule had an effect zero times in three lives. Count the uses of each new thing. Evidence: [evolving-rpg](/experiments/evolving-rpg.md), [amendment](/experiments/amendment.md).
5. A random test bot cannot judge a thing that needs a plan. It still finds a choice that is always best. Evidence: [amendment](/experiments/amendment.md).
6. Make each version a new copy, and never edit an old one. Evidence: [amendment](/experiments/amendment.md), [evolving-rpg](/experiments/evolving-rpg.md), [hide-and-seek](/experiments/hide-and-seek.md).
7. Keep rules, gap-filling defaults and technical inputs in separate lists. Record each interpretation, and select the smaller reading. Evidence: [amendment](/experiments/amendment.md).
8. Players ask for clarity and feel as often as for rules. Most of the 66 technical inputs of Amendment are marks, animations, pace and history. Evidence: [amendment](/experiments/amendment.md), [evolving-rpg](/experiments/evolving-rpg.md).
9. Players build in stages, and they delegate. One system arrived over three amendments. Three times the player gave a theme only, and the AI designed the content. Evidence: [amendment](/experiments/amendment.md).
10. Players accept most proposals. The objection was used once in 39 games. Thus the automatic gate gives most of the protection. Evidence: [amendment](/experiments/amendment.md).
11. Too many active things overwhelm the player. A game that lives long also changes, twists and removes. evolving-rpg permits 16 active rules. Evidence: [rule-vocabulary-prior-art](/references/rule-vocabulary-prior-art.md), [auto-battler](/experiments/auto-battler.md), [grimoire](/experiments/grimoire.md).
12. Generated variety becomes "oatmeal" when it does not refer to the player and to a mechanic. Say the cause of each change, and prefer an empty category to a near copy. Evidence: [llm-generated-game-content](/references/llm-generated-game-content.md), [auto-battler](/experiments/auto-battler.md).
13. Keep the proposer, the judge and the player who accepts as different parties. Equal model agents vote for their own rules. Evidence: [nomic](/references/nomic.md), [amendment](/experiments/amendment.md).
14. The engine owns the state. A model or a player proposes only, and a repair step must not invent what the input did not say. Evidence: [unlimited-possibilities-framework](/references/unlimited-possibilities-framework.md), [marinara-engine](/references/marinara-engine.md), [sillytavern](/references/sillytavern.md).
15. Checks of each change miss a fault of the combination. In maze-solver, only an audit of the full loot arc found the budget fault. Evidence: [maze-solver](/experiments/maze-solver.md).

# What this means for a change to Amendment 3D

- Suggest one thing. A change that adds a thing to see comes before a change that adds its mechanic.
- Suggest a change, a twist or a removal as often as an addition.
- Say how the player will notice the change in the first run. A change that a player can miss is a weak change.
- A suggestion that uses what the last change added (the journal, the compass) is better than a new unrelated thing.
- Do not suggest a thing that makes the stay in the room free of all cost and all interest. The run has no winner, so interest must come from discovery.
