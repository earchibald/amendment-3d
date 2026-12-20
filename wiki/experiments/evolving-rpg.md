---
type: Experiment
title: evolving-rpg
description: A turn-based grid dungeon game that proposes a new rule after each run, tests the rule with exploiter bots, and lets only the player ratify it.
tags: [roguelike, self-modifying-rules, closed-rule-vocabulary, exploit-detection, event-log, balance, playtest-feedback]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: readme, resource: evolving-rpg/README.md }
  - { id: walkthrough, resource: evolving-rpg/WALKTHROUGH.md }
  - { id: design, resource: evolving-rpg/docs/superpowers/specs/2026-07-24-self-evolving-rpg-design.md }
  - { id: covenant, resource: evolving-rpg/src/assay/covenant.ts }
  - { id: rule, resource: evolving-rpg/src/canon/rule.ts }
  - { id: assay, resource: evolving-rpg/src/assay/ruleAssay.ts }
  - { id: vocabulary, resource: evolving-rpg/docs/design/VOCABULARY.md }
  - { id: balance, resource: evolving-rpg/docs/design/BALANCE.md }
  - { id: maps, resource: evolving-rpg/docs/design/MAPS.md }
  - { id: bones, resource: evolving-rpg/docs/design/BONES.md }
  - { id: gestalt, resource: evolving-rpg/docs/design/GESTALT.md }
  - { id: living, resource: evolving-rpg/docs/superpowers/specs/2026-07-29-living-dungeon-design.md }
  - { id: agents, resource: evolving-rpg/AGENTS.md }
  - { id: nightlog, resource: evolving-rpg/NIGHTLOG.md }
  - { id: notes, resource: evolving-rpg/runs/notes.jsonl }
  - { id: feedback, resource: evolving-rpg/runs/feedback }
project: ~/Code/evolving-rpg
relevance: high
---

# Overview

The player walks a grid dungeon, fights, gets levels and goes down. A warden stands on each third floor.[^readme]
When a run ends, the game reads the run and proposes one rule. On a death, the proposal comes with no request.[^walkthrough]
Exploiter bots play the rule before the player sees it. Only the player can accept, edit or reject it.[^walkthrough]
All history is an append-only event log with a hash chain, so each run replays exactly and can fork.[^design]
The first engine is TypeScript in a browser. A later Godot engine reproduces the same run from the same seed.[^nightlog]

# Design decisions

| Decision | Reason |
|---|---|
| A rule is data in a closed vocabulary: 8 triggers, 17 conditions, 7 effects. The game never runs generated code. | The worst result of a bad proposal is a rejection. This is the full safety argument.[^rule] |
| The vocabulary started with 4 triggers, 4 conditions and 3 effects, and it was too small. | No rule could react to "you were hit" or to "health below 50%". The designers widened it after play showed the absence.[^rule] |
| "Widen late": add a word only when play shows an absence. | To widen is cheap. To narrow after a model learned a word is not.[^rule][^vocabulary] |
| Each number has its own range row. Strength is a number in a range, not a second word (`heal 1..20`, no `greaterHeal`). | A distance is not a percentage. Balance stays in one table.[^vocabulary] |
| At most 16 rules are active (`MAX_RULES`). No rule can fire another rule. | Too many active rules overwhelm the player, also when each rule is simple.[^vocabulary] |
| The Covenant: a list of invariants (M1 to M9, T1 to T3, L1). Each invariant names the function that enforces it. | "An invariant with no enforcer is a wish." A new facility adds its invariant first.[^covenant] |
| Trial of greed (M2): a bot repeats the trigger 120 actions. A gain of 6 or more in one stat refuses the rule. | A rule such as "+1 might for each wait" is an engine, not a rule.[^assay] |
| The greed trial measures the marginal gain: the same world with and without the rule. | A bot that gets a level in the trial gets stats in an honest way.[^nightlog] |
| Trial of the coward (M1): a strong creature stands adjacent and the player only waits. If the player lives, the rule is refused. | Death must stay possible for a player who does nothing.[^assay] |
| Trial of function (M3): a rule that never fires in any trial is refused. | A ratified rest rule fired zero times in three lives. The designer ruled that the rule has the burden of proof.[^covenant] |
| Trial of proportion (M6): a mean swing of 6 hit points or more, or 4 of 6 fight results changed, refuses the rule. A smaller swing shows beside the offer. | Too heavy rules continued to arrive. "Baseline balance is the tables' to set, never the Forge's to spend."[^covenant][^balance] |
| The way out must be reachable in each generated world (M5). The map joins each room to the nearest connected room. | The map is connected by construction, and a test proves it.[^covenant][^maps] |
| The proposer, the judge and the player who ratifies are three different parties. | One research report found that equal proposer agents vote for their own rules.[^vocabulary] |
| Balance is a set of measured bands on fixed seeds, for example 70 to 100% survival on floor 1 and 5 to 50% to floor 5. | A value outside a band is a defect. A move inside a band is tuning.[^balance] |
| The strongest creature of a floor stands at the stairs. | Corridors made each fight avoidable: a bot that ran lived longer (11 to 9) than a bot that fought. After the change the result was 3 to 13.[^maps] |
| The exit distance comes from three bands with weights 6, 3 and 1: far, middle, and close (25 steps at most, 8 at least). | Before, the exit was always the farthest tile. In 480 large floors it was never nearer than 78 steps.[^balance] |
| The body of a dead run stays in the world. It gives information only: the map that the dead adventurer saw. It gives no items and no stats. | This has no exploit surface. The research rule was "emotionally hot, mechanically cold".[^bones] |
| Traps are mostly found: two detection rolls, tuned to 68 to 78% found. A known trap gives a warning before the step. | A sibling project found that a hidden trap is a chore and a visible trap is a puzzle.[^living][^balance] |
| The first floor teaches: one weapon on the direct path at 8 steps, no patrols, no traps, only weak creatures. | Patrols on floor 1 cost 4 of 10 bot runs.[^balance] |
| Each system must say what it decided, with the real numbers (L1). Each floor records a story, for example "7 rooms, 2 loops". | The player ratifies rules, so the player must be able to read the reasons.[^covenant][^maps] |
| Each proposal shows its reason, its citations and the trial verdict beside the accept button. | The player must not weigh a rule blind.[^walkthrough][^assay] |
| The player can type a note to the "designer" at any time. Each note keeps floor, turn, level and hit points. | "Floor 8, 9 of 36 hit points" changes what a sentence means.[^agents][^notes] |

# What worked and what did not

- The greed trial refused a real model proposal with no human: "+1 might for each wait beside a creature" reached +18 in the trial.[^nightlog]
- Three of four proposals in one round answered the same absence: to wait was never a good choice. The first ratified rule punished a long wait on a cleared floor.[^nightlog]
- The trials found an engine fault before a player did: a creature that walked into a wall stopped the turn counter.[^nightlog]
- Play in a browser found a fault that the tests could not see: the health maximum fell to the current health on a descent.[^nightlog]
- The first increment had 19 defects. The largest class was tests that could not fail. The project then required a mutation proof for each guard.[^design]
- The first build order followed dependencies and gave "graph paper with an audit trail". The owner moved the playable loop and the feedback forward.[^design]
- The owner called a large first floor "quite boring": 3 creatures on 4 times the ground. The fix doubled the count to 6 weak creatures. The cause was the mix of creatures, not only the count.[^balance]
- An alarm trap called no creature, because 81 to 83% of creatures were guards on a leash. A longer alarm changed nothing. The cut of the leash did.[^balance]
- Player reports are correct about the feel and frequently wrong about the cause. "The stairs are always in the northeast" was false for northeast and true for corners (69%).[^agents][^balance]
- A player made a new world of one turn only to send a bug note. The report path was the fault, not the game.[^feedback]
- A refused pickup wrote no event, so no later reader could see it. A later change made the world say each refusal in the journal.[^feedback][^nightlog]
- A new world inherits creature names from an earlier world. Names with no plan across floors gave coherent moments only by luck, so one "world bible" at the start now sets names and promises.[^gestalt]

# References that it uses

- [Nomic](/references/nomic.md) and [rule vocabulary prior art](/references/rule-vocabulary-prior-art.md): how a closed rule language grows.[^vocabulary]
- [The Art of Game Design lenses](/references/art-of-game-design-lenses.md): the critic measures lenses #61, #71, #33 and #2.[^design]
- [Corpse and grave mechanics](/references/corpse-and-grave-mechanics.md): what a found body gives.[^bones]
- [Roguelike map generation survey](/references/roguelike-map-generation-survey.md): rooms, loops, depth motifs.[^maps]
- [Marinara Engine](/references/marinara-engine.md): operational practice for model output that enters game state.

# Ideas for Amendment 3D

1. Before a change goes live, the gate bot can run two exploit policies: stand still for a long time, and repeat the new action 100 times. A stat that grows without limit refuses the change.
2. Refuse a change that the bot never triggers in any run. Report the count of triggers in the notes.
3. A player can propose a guard that stands at the entrance. The fixed point still holds: the adventurer must be able to pass, for example by a second path or by a distraction.
4. A player can propose that the body of the last run stays in the world and shows what that adventurer saw. It must give no items.
5. A player can propose a secret passage: a wall that opens when the adventurer walks into it, and that stays marked afterward.
6. A player can propose a trap that is visible after a first look, with a warning before the step. Do not add a trap that the player cannot see at all.
7. Put the first new object of a world on the direct path from the start, a few steps in. Let rare things be rare: a larger world needs more things, in proportion to path length and not to area.
8. Give the player a note key in the run. Store each note with position, time and state, and give the notes to the advisors.

[^readme]: evolving-rpg/README.md
[^walkthrough]: evolving-rpg/WALKTHROUGH.md
[^design]: evolving-rpg/docs/superpowers/specs/2026-07-24-self-evolving-rpg-design.md
[^covenant]: evolving-rpg/src/assay/covenant.ts
[^rule]: evolving-rpg/src/canon/rule.ts
[^assay]: evolving-rpg/src/assay/ruleAssay.ts
[^vocabulary]: evolving-rpg/docs/design/VOCABULARY.md
[^balance]: evolving-rpg/docs/design/BALANCE.md
[^maps]: evolving-rpg/docs/design/MAPS.md
[^bones]: evolving-rpg/docs/design/BONES.md
[^gestalt]: evolving-rpg/docs/design/GESTALT.md
[^living]: evolving-rpg/docs/superpowers/specs/2026-07-29-living-dungeon-design.md
[^agents]: evolving-rpg/AGENTS.md
[^nightlog]: evolving-rpg/NIGHTLOG.md
[^notes]: evolving-rpg/runs/notes.jsonl
[^feedback]: evolving-rpg/runs/feedback (listener reports of submitted runs)
