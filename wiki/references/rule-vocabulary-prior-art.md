---
type: Reference
title: Rule vocabulary prior art
description: Games and research that show how a set of rules or rule words can grow and stay readable, as surveyed in the evolving-rpg project.
tags: [self-modifying-rules, closed-rule-vocabulary, fluxx, baba-is-you, mutators, keywords, legibility]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: vocabulary, resource: evolving-rpg/docs/design/VOCABULARY.md }
  - { id: rule, resource: evolving-rpg/src/canon/rule.ts }
---

# Summary

One design note of evolving-rpg surveys games in which the rules change or grow.[^vocabulary]
Each entry here is a short summary of that note. [Nomic](/references/nomic.md) has its own page.

| Reference | What it does | What holds it together |
|---|---|---|
| Fluxx (1997) | Each rule card replaces the base rule. The win condition is also a card. | Four card types (Rule, Keeper, Goal, Action). A player knows which axis moved before the player reads the value. |
| Magic: The Gathering keywords | Hundreds of keywords in 30 years. | Three tiers: evergreen (always in use), deciduous (in the toolbox), set-only. The evergreen list stays small. Complexity is a budget. A keyword is made only when reuse saves more than the cost to teach the word. |
| Roguelike mutators (the note names DCSS, ToME, Risk of Rain 2, Hades, Slay the Spire) | Rule changes as items in a menu. | The set is finite and has categories. Changes are ranked, priced, capped or in strict order. Scarcity is design: one game gives exactly two "prodigies" for each character. |
| World generation settings of two simulation games | The physics of the world is set before play. | Bounded sliders and rejection parameters. Rule bundles are files that players share. |
| Baba Is You | Rules are objects in the level that the player pushes. | One channel for all: to change a rule is the same verb as to push a rock. Its designer named a failure mode: too many active rules overwhelm the player, also when each rule is simple. |
| Ludi and Ludii (Browne) | Games evolve from small rule parts and are scored by self-play before a human sees them. | The vocabulary comes from the classes of the implementation. It can grow only when a person adds a class. |
| NomicLaw (2025) | Language model agents propose and vote on rules. | Equal agents collude. Free-text proposals had wrong form. |
| Burgun, "Clockwork Game Design" | An observation on rulesets with a long life. | They extend their life when they rebalance what exists. They do not only add. |

# Design lessons

The note turns the survey into nine principles.[^vocabulary]

1. **Categories over instances.** A new word fills an existing slot (trigger, condition, effect). A word that needs a new axis, such as a resource or a timer, is a design step and not a vocabulary entry.
2. **An immutable core** that changes only with high cost.
3. **Bound the range, not only the type.** Each number has a range that fits its meaning.
4. **Legibility is a budget.** Each word must have a plain sentence in the language of the player. A word that has no plain sentence is not ready.
5. **Promote sparingly, retire actively.** The prompt of the proposer is the "evergreen list". A word can leave the prompt and old rules still work.
6. **Simulate before you ratify**, in a world where the new word can occur at all.
7. **No proposer is the sole beneficiary.** The proposer, the judge and the player who ratifies are different parties.
8. **The case with no solution has a legal exit.** A rejection has a type and shows on screen. It is never an exception in the code.
9. **Rebalance before you expand.** Widen only after play shows an absence.

The rule file of evolving-rpg gives the matching experience: "Widening again is cheap. Narrowing after a model has learned to reach for something is not."[^rule]

# Where we used it

- [evolving-rpg](/experiments/evolving-rpg.md): the rule language has 8 triggers, 17 conditions and 7 effects, a limit of 16 active rules, and a range row for each number.[^rule][^vocabulary]
- [auto-battler](/experiments/auto-battler.md) plans a mutation grammar with the same slots (scope, trigger, condition, effect, lifetime). That project does not cite this survey.
- [amendment](/experiments/amendment.md) has no closed vocabulary. Its amendments are free text, and Claude Code writes code for each one. The simulation gate and the objection are its guards.

# Ideas for Amendment 3D

1. Sort each change into a type that the player sees at once: a room, an object, a creature, a light or sound, a rule of the world. The World tab can then show which axis moved.
2. Set a budget for active special behaviours in one world. When the budget is full, a new one must replace an old one.
3. A player can propose to rebalance or to remove an old feature. Advisors must offer such changes and not only additions.
4. Each feature in `notes.json` must have one plain sentence. If the implementor cannot write the sentence, the feature is not ready.
5. Prefer data to code, as the contract of Amendment 3D says: a new room or object is an entry in `MAP`, and only a new behaviour needs code.
6. A player can propose a rule that is an object in the world, as in Baba Is You: for example a lever that turns one feature of the world on and off.

[^vocabulary]: evolving-rpg/docs/design/VOCABULARY.md
[^rule]: evolving-rpg/src/canon/rule.ts
