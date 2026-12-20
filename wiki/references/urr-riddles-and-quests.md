---
type: Reference
title: "URR: riddles, quests, keys and the journal"
description: How Ultima Ratio Regum generates riddle quests, map clues, padlocks, keys, a player journal and a tutorial, and how it keeps each generated puzzle fair.
tags: [ultima-ratio-regum, riddles, quests, puzzles, keys, journal, tutorial, procedural-generation]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
resource: https://www.markrjohnsongames.com/blog/
sources:
  - { id: posts, resource: urr-blog-reader/site/posts.json }
  - { id: cache, resource: urr-blog-reader/cache }
---

# Summary

Since 2023, most posts on the blog of [Ultima Ratio Regum](/references/ultima-ratio-regum.md) are about one problem: how to generate a riddle quest that a player can solve.[^posts]
This page is a summary of those posts. Each statement has the date of its post and comes from the cached posts.[^cache]
A helper agent read 37 posts and I checked a sample of its notes against the text.

**The quest.** A quest is a chain of steps. A step has inputs, a riddle and outputs. An output is the next clue, a part of a clue, or money and items (post of 2026-08-30).
The only step type in 0.11 is "find a single spot" (posts of 2026-10-27 and 2026-11-10).
The distance from the start to the target sets the difficulty: 10 world tiles for easy, 25 for normal, 50 for hard (post of 2026-11-10).

**The rhyme.** A full riddle is a rhyme of four stanzas with two lines each (post of 2026-03-02).

| Stanza | It tells | How |
|---|---|---|
| 1. Civilization | Which nation | Two facts (a policy, a weapon, the flag, a coin, the throne). The generator repeats until only one nation fits. |
| 2. World tile | Which tile of the map | A cipher of the name of the tile, or a named feature that lies north, south, east or west. The player triangulates. |
| 3. Place | Which spot in the tile | An object (a door, an altar, a statue) and a relation to it. |
| 4. Instruction | What to do, and the reward | Eight actions were planned: dig, drop, hold up, pour, wear, wield, play a tune, wait (post of 2025-07-20). |

A step can also give two stanzas and a map. A world map clue has 5 by 5, 7 by 7 or 9 by 9 cells, and it can be rotated or damaged (posts of 2026-03-29 and 2026-04-10).
A local map clue shows the walkable tiles of one building and a red X (post of 2026-05-11).

**Locks.** There are four padlock kinds: one key; two or three keys; a key and a symbol that hints where the key is; and a combination lock with three wheels (post of 2025-05-24).
Wheels with 12 symbols give 1728 combinations, so nobody tries them all (post of 2025-05-24).

**The journal.** The journal of the player has five sections: narrative, clue categories, factions, languages and locks (posts of 2025-09-14 and 2025-10-12).
The narrative is in first person, by month, and is built from sentence parts (post of 2025-03-29). Each padlock gets one page (post of 2025-08-30).

# Design lessons

**Fair generated puzzles**

- The words can be cryptic. The meaning must have only one reading when the player understands it (post of 2025-06-09).
- With permadeath, a wrong answer that is as logical as the right answer is too costly. Thus the rule is strict (post of 2025-07-06).
- Generate, test for one answer, and generate again on a failure. Each step checks that it has all its parts (post of 2026-11-10).
- Measure the failures. A tile stanza failed about 800 of 1000 times in the wilderness and about 150 of 1000 in a settlement. So 0.11 puts all quests in settlements, and a backup generator catches the rest (post of 2026-12-07).
- Exclude things that point at more than one place. A river or a road gives a row of tiles, not one tile (post of 2026-03-15).
- Remove near-synonyms such as hawk and eagle, and rhyme words that imply a false fact (posts of 2025-06-09 and 2025-07-06).

**Difficulty**

- The easiest riddles were a large step up from the tutorial. He made them easier, with exact distances (post of 2026-11-10).
- The hardest level looked much too hard, so 0.11 stops at "hard" (posts of 2026-11-10 and 2026-12-07).

**Friction**

- The game tries all keys on a safe lock automatically. Manual tries give the same result with more frustration (post of 2025-05-24).
- A combination arrives as a whole. A partial answer invites the player to grind the rest (post of 2025-05-24).
- He built a display that showed the risk of a lock, then removed it as ugly and not intuitive (post of 2026-01-04).
- A lock with several keys lets the player follow branches in any order, so the player is stuck less often (post of 2025-05-24).

**What the game does not tell**

- A book has no highlighted quest text. The player must wonder what matters (post of 2023-10-21).
- He removed the encyclopedia. One source of truth makes false sources impossible (posts of 2025-03-02 and 2025-09-14).

**The tutorial**

- The tutorial quest has a fixed structure and generated content. It runs on the start campus (post of 2026-08-18).
- After tests, a wrong chest lets out smoke, signs stand at the doors, and the curator starts the talk (post of 2026-08-30).
- He rejected a locked door in the tutorial, because a player could be stuck behind it (post of 2026-08-30).

# Where we used it

- No local experiment cites these posts.
- The Lineage Journal of [ambition](/experiments/ambition.md) is a related idea: a record that the game writes from what the player did.

# Ideas for Amendment 3D

- Add a two-line rhyme on a wall that names one object in the room and one action. `solve(S)` must still reach the entrance.
- Use two clues that the player must combine, for example a rhyme for the room and a small map for the spot.
- Add a lock with a key in a later change. Try the key automatically when the adventurer touches the lock.
- Never put a lock between the adventurer and the entrance. A puzzle guards a reward, not the way out.
- Test a generated puzzle in `audit()` or in the gate: one answer, all parts present, or build it again.

[^posts]: `posts`
[^cache]: `cache`
