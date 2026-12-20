---
type: Reference
title: Nomic
description: A game by Peter Suber from 1982 in which a change of the rules is a legal move of the game.
tags: [nomic, self-modifying-rules, amendment-procedure, immutable-rules, paradox]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: vocabulary, resource: evolving-rpg/docs/design/VOCABULARY.md }
  - { id: itch, resource: auto-battler/docs/research/itch-idle-and-llm-games.md }
  - { id: evolution, resource: amendment/docs/EVOLUTION.md }
---

# Summary

Nomic is a game in which the players change the rules as their moves.[^vocabulary]
The local files describe these properties.[^vocabulary]

- A rule change is a legal move. It is not a pause in the game.
- The rules have two classes. Rules 101 to 116 are immutable, and they protect the amendment procedure.
- To change an immutable rule, the players first "transmute" it to a mutable rule. That step needs a unanimous vote. Then they amend it like each other rule.
- One mutable rule or more must always exist.
- A ruleset with a contradiction is a defined end state: a player wins by paradox. It is not a crash.
- Rule 103: a change to the amendment procedure uses the same procedure. No special upper layer exists.

A research report from 2025, named NomicLaw, let language model agents play Nomic.[^vocabulary]
Agents of one equal kind voted for their own proposals (a self-vote rate of 0.87). Mixed groups did this much less (0.03 to 0.44).[^vocabulary]
Proposals in free text gave rules with wrong form, and a human had to correct them.[^vocabulary]
A second local note cites a web post on Nomic with language models: strong models kept the rules consistent and used scoring loops that refer to themselves, and older models forgot rules in the middle of a game.[^itch]

# Design lessons

- Protect the change procedure itself with a small core that is hard to change.[^vocabulary]
- Give the case "the rules contradict each other" a legal result. Do not let it stop the game.[^vocabulary]
- Do not let the proposer of a rule be the only party that gains from it or the only party that judges it.[^vocabulary]
- Give a model a closed form for a proposal. Free text needs repair by hand.[^vocabulary]

# Where we used it

- [evolving-rpg](/experiments/evolving-rpg.md) uses Nomic as the first entry of its survey on rule languages. Its "immutable core" is the validator, the limit of 16 rules and the ban on a rule that fires a rule. A change to these is a code change with the full test suite as the "unanimous vote".[^vocabulary]
- [amendment](/experiments/amendment.md) has the same frame: §3 lets the winner change one rule, and §4 gives the loser one objection.[^evolution] The files of that project do not name Nomic. The likeness is an observation of the researcher.
- In Amendment, a change to the procedure is a normal amendment. The first amendment of all changed how proposals reach the implementor.[^evolution] This agrees with rule 103.

# Ideas for Amendment 3D

1. The three fixed points of Amendment 3D are its immutable rules. A change text against them keeps the point and implements the rest.
2. A player can propose a change to the change procedure, for example "the advisors vote on the change". Treat it as a shell change, and keep the fixed points out of reach.
3. Use advisors of different kinds (claude, agy, hermes) for suggestions. The NomicLaw result says that a mixed group argues more and serves itself less.
4. Decide a legal result for a world with a contradiction, for example two changes that cannot both hold: the newer change wins, and the notes say so.
5. Do not let an advisor that proposed a change also be the only judge of it. The check and the player are the other two parties.

[^vocabulary]: evolving-rpg/docs/design/VOCABULARY.md
[^itch]: auto-battler/docs/research/itch-idle-and-llm-games.md
[^evolution]: amendment/docs/EVOLUTION.md
