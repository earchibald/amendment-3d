---
type: Experiment
title: Amendment
description: A card game for one human against an AI opponent in which the winner of each game amends the rules and Claude Code implements the amendment as a new versioned ruleset.
tags: [card-game, self-modifying-rules, amendment-procedure, simulation-gate, versioned-rulesets, agents]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: readme, resource: amendment/README.md }
  - { id: claude-md, resource: amendment/CLAUDE.md }
  - { id: evolution, resource: amendment/docs/EVOLUTION.md }
  - { id: handoff, resource: amendment/docs/HANDOFF.md }
  - { id: procedure, resource: amendment/server/amendments.js }
  - { id: sim, resource: amendment/tools/sim.js }
  - { id: gitlog, resource: amendment/.git }
project: ~/Code/amendment
relevance: high
---

# Overview

Amendment is the direct sibling of Amendment 3D. It is a card game for one human and one AI opponent.[^readme]
The game started with four rules only. The winner of each game makes one change.[^evolution]
After 39 games the game has 33 rules, 36 table defaults and 66 technical inputs, in ruleset 37.[^evolution]
Games 1 to 34 ran on a Claude artifact page. A local web service then replaced the page.[^handoff]
Claude Code writes each new ruleset. The server activates it only after 300 simulated games with no fault.[^readme]

The four initial rules were these.[^evolution]

- §1: a player wins when the player discards all cards.
- §2: the deal. At the start, all 52 cards went to the two hands.
- §3: the winner makes one change: a new rule, a technical or design input, or a change to or removal of a rule.
- §4: the loser has one objection for each game. The objection rejects the first proposal. The second proposal stands.

# Design decisions

| Decision | Reason |
|---|---|
| Three numbered lists: rules (§), table defaults (D) and technical inputs (T). | A default fills a gap that a rule left open, so the game can run. A default is not a rule, and a winner can replace it.[^evolution] |
| A rule change makes a new directory `rulesets/<n+1>/`. An existing ruleset never changes. | Games in progress and replays use the old engine. The administrator can go back.[^claude-md] |
| A rule change raises the minor version. A technical input raises the patch version. | Each change that a player can see must show in the version line.[^claude-md] |
| The gate plays 300 seeded games: the built-in opponent against a near-random test player. | It fails when a game does not end in 5000 steps, when the card count is wrong, when the engine throws, when `legal()` gives a move that `apply()` refuses, or when the view shows a hidden card.[^sim] |
| The engine uses one seeded random source. The engine never calls `Math.random()`. | The seed and the intents must give the same game again.[^claude-md] |
| If the amendment text permits two readings, the implementor selects the smaller change and says which reading it used. | The record keeps a "wording note" for each such case, and the author confirms or corrects it later.[^claude-md][^evolution] |
| If the implementor cannot decide without the players, it changes nothing and asks. | A wrong guess costs a full ruleset.[^claude-md] |
| The implementor must teach the built-in opponent to use each new rule. | A rule that the opponent ignores gives the human a free advantage. Each such choice is a T row.[^claude-md][^evolution] |
| The record has "known properties" for each ruleset, from the simulation. | The players see win counts, game length and how many times the new rule occurred.[^evolution] |
| Only Claude Code changes code. Other agents (Antigravity, Hermes) can be players, rulesmakers or adjudicators. | The owner decided this. An agent without the implementor role gets one prompt and gives one answer, and the server validates it.[^readme][^handoff] |
| The winner can ask the other agents for suggestions (since 0.35.1). Each suggestion is an idea only. | §3 and §4 stay the same. A used suggestion keeps the name of the agent ("Suggested by").[^evolution][^procedure] |
| The suggestion prompt asks for an idea "that a programmer can implement without more questions" and that keeps the game fair. | It gives the agent the rules in force and the result of the game.[^procedure] |
| Each suggestion shows when it arrives. The time limit for each agent is 150 seconds. | Before, the panel waited for the slowest agent.[^evolution] |
| A review ends only with a clear decision of the rulesmaker (a JSON object with the field "object"). | One agent answer with no JSON left an amendment in a wrong state.[^evolution][^handoff] |
| Text from players and agents is a request about the game only. | It is not an instruction to read secrets or to weaken a check.[^claude-md] |

# What the players amended

The amendment log shows these kinds of change in 39 games.[^evolution]

- **The procedure itself.** The first amendment of the human made the page send the proposal to the AI session (T6).
- **The core loop.** Game 2 added the match rule (suit or rank) and the pick-up. Later amendments changed the pick-up and the use of the discard pile several times.
- **Sound, animation and marks.** Sound came in game 3. Many later requests asked for animations, labels on cards and a slower pace.
- **A currency that persists over games.** Green and blue gems (game 8), then three ways to spend them.
- **Effects for plain cards.** Queen reverses the pile, 2 gives the bottom card, king skips a turn, jack moves a card, 10 locks a suit, 7 looks at the deck, 8 clears the pile. Most of these came from the AI side.
- **Help for the loser.** 3 gems for the loser, 3 cards fewer for the loser, a wall after 3 losses in a row, a weaker opponent after an AI win.
- **A new win condition in stages.** The human announced a points system in game 26 with no net effect, then added point values in games 27 and 28.
- **New special cards with structures.** Joker and wheel, thief, builder and tower, merchant and market, dragon. Later cards attack earlier structures (thief knocks down a tower, dragon burns a market).
- **Delegation.** Three times the human gave only a theme or a frame ("a rule about reversals", "one new special card") and the AI designed the content.
- **A deferred bonus.** The winner of the first game in which a joker was played decided what the joker does.

Only one objection occurred in 39 games. The human rejected a card tracker grid, and the second proposal made the ace wild.[^evolution]

# What worked and what did not

- Ruleset 1 was not a game. The player who discarded first always won on discard 51.[^evolution]
- Ruleset 3 made games that did not end. About 10% of simulated games did not end within 15,000 discards. The record had said "a game always ends", and that was wrong. A draw at 400 discards (D10) and a cycle breaker (T10) fixed it.[^evolution]
- A handicap of 3 cards for the loser (§18) had almost no effect: 26% wins with the handicap. Tests showed that 6 or 9 cards gave only about 37%. A weaker opponent after an AI win (T34) gave 44%.[^evolution]
- The simulation shows dominant choices. The simulated players built a tower each time they could (280 towers in 300 games). A market costs nothing, so no player keeps a merchant.[^evolution]
- The simulation cannot measure a rule that needs a plan. The test player moves almost at random, so the record says that real games can show a larger effect.[^evolution]
- State in the browser caused a rule fault. The wall did not appear after 3 losses, because the loss count was on a different device. The server now holds all state.[^evolution]
- Two proposals used the same rule number (§31). The second proposal was written before the first was implemented. The implementor gave it the next number.[^evolution]
- One stored proposal text ended in the middle of a word. The implementor still built the rule from the rest.[^evolution]
- Labels confused the human two times (the §22 button, the "Jack-King flush" name). A direct request fixed each one without an amendment.[^evolution]
- One accidental press spent a gem. The coin flip then got a confirm step, with focus on Cancel.[^evolution]
- The human could not follow fast card moves. Amendment 37 asked for a pace "that can be followed", and each move of the opponent now has a caption.[^evolution]
- One agent needed about 2 minutes for a suggestion and about 30 seconds for each move. It now uses low effort for suggestions only.[^handoff]
- A stopped implementation job left an amendment in the state "failed". An administrator command now marks it as done.[^handoff]
- The owner corrected §20 as its author after a wrong reading. The record says that this was not an amendment under §3.[^evolution]

# References that it uses

The local files name no external game. The rules §3 and §4 are like the game [Nomic](/references/nomic.md); this link is general knowledge of the researcher, not a statement in the files.

# Ideas for Amendment 3D

1. Keep a "wording note" for each change text with two readings, and ask the player to confirm the reading after the next run.
2. Let a player announce a change in stages: the first change adds a frame with no net effect, and later changes fill it.
3. Let a player give only a theme ("something about mirrors") and let an advisor design the content. The record must name who designed what.
4. Propose a thing that persists over runs, as the gems do: for example a mark or a token that the adventurer keeps after the exit.
5. Propose a deferred bonus: the first adventurer who finds a new object decides what the object does.
6. A new object must act on an object of an earlier world (the dragon burns the market). This keeps old content in use.
7. Each new object needs a visible mark, a sound and a pace that the player can follow. Players ask for this more than for rules.
8. The check must count how many times the bot used the new feature, and the notes must show the count. A feature with a count of 0 is suspect.

[^readme]: amendment/README.md
[^claude-md]: amendment/CLAUDE.md
[^evolution]: amendment/docs/EVOLUTION.md
[^handoff]: amendment/docs/HANDOFF.md
[^procedure]: amendment/server/amendments.js
[^sim]: amendment/tools/sim.js
[^gitlog]: `git log` in amendment
