---
type: Reference
title: The Art of Game Design lenses
description: The numbered design lenses from the book by Jesse Schell, which two local projects use as named measures of game quality.
tags: [game-design, lenses, interest-curve, critic, metrics, essential-experience]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: design, resource: evolving-rpg/docs/superpowers/specs/2026-07-24-self-evolving-rpg-design.md }
  - { id: lenses, resource: evolving-rpg/src/critic/lenses.ts }
  - { id: balance, resource: evolving-rpg/docs/design/BALANCE.md }
  - { id: nightlog, resource: evolving-rpg/NIGHTLOG.md }
  - { id: walkthrough, resource: evolving-rpg/WALKTHROUGH.md }
  - { id: vision, resource: auto-battler/docs/01-vision-and-ideas.md }
---

# Summary

"The Art of Game Design" by Jesse Schell gives a list of numbered "lenses". Each lens is a set of questions about a game.[^lenses]
The local projects use the lens numbers and titles only. The code file states that it does not copy the text of the book.[^lenses]
A copy of the book text for reference is in another local project (`maze-solver`).[^lenses]

evolving-rpg uses two tiers of lenses.[^design]

| Tier | Lens | Measure |
|---|---|---|
| Computed | #61 Interest Curve | Tension for each turn (threat distance, health fraction, scarcity), compared with a target shape. |
| Computed | #71 Freedom | For each decision point, the mean count of options whose observed results differ by more than a threshold. |
| Computed | #33 Triangularity | For each kind of encounter, the count of different approaches that worked. |
| Computed | #2 Surprise | The rate of events whose modelled probability was below 0.15. |
| Judged | #63 Beauty, #65 The Story Machine, #81 Character Transformation | A model reads the run now and then. No metric exists. |

The computed tier gives the direction for change. The judged tier is the "conscience": it catches a game with good numbers that is dull.[^design]

auto-battler uses the lens of essential experience: remove the genre and ask what the player must feel. Its answer is "It noticed."[^vision]

# Design lessons

- Name the lens and show the number. "#61, and here is the curve" is better than a general opinion.[^lenses]
- A lens that is not measured stays in the list as "deferred". A missing lens and a passed lens must not look the same.[^lenses]
- A metric can be gamed. "Freedom" grows when the designer adds doors with no meaning. So an option counts only when its measured results differ.[^design]
- The risk "the critic optimises a proxy for fun" has three guards: the veto of the player, the judged tier, and metrics from real results.[^design]
- The target shape of the interest curve in evolving-rpg is a rising sawtooth: tension goes up in a floor, a level gives ease, and the next floor is harder than the ease.[^balance]
- Lens #33 reads the deep floors as open to one approach only, the fighter. The walkthrough lists this as an open question for the owner.[^walkthrough]
- A lens can find an absence. The "dead air" reading (to wait is never a good choice) led to three of four rule proposals in one round.[^nightlog]

# Where we used it

- [evolving-rpg](/experiments/evolving-rpg.md): the critic and the balance report (`npm run balance` gives lenses #33 and #71).[^design]
- [auto-battler](/experiments/auto-battler.md): the first section of the vision document.[^vision]

# Ideas for Amendment 3D

1. Write the essential experience of Amendment 3D in one sentence, and give it to the advisors as the test for each suggestion.
2. The check can record a simple interest curve of the bot run: distance to the nearest danger and time since the last new thing. A flat curve is a note for the advisors.
3. Count the different ways to reach the entrance or a goal (lens #33). A change that leaves only one way is weaker than a change that adds a second way.
4. An advisor can name the lens that a suggestion serves, for example "Surprise: the first hidden door".
5. Count a new choice only when it changes the result of a run. A new door to an empty room adds no freedom.

[^design]: evolving-rpg/docs/superpowers/specs/2026-07-24-self-evolving-rpg-design.md
[^lenses]: evolving-rpg/src/critic/lenses.ts
[^balance]: evolving-rpg/docs/design/BALANCE.md
[^nightlog]: evolving-rpg/NIGHTLOG.md
[^vision]: auto-battler/docs/01-vision-and-ideas.md
[^walkthrough]: evolving-rpg/WALKTHROUGH.md

See also [the-art-of-game-design](/references/the-art-of-game-design.md), which gives the use of the same book in maze-solver and agent-adventures.
