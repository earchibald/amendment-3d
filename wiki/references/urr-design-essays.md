---
type: Reference
title: "URR author: design essays and game reviews"
description: Design lessons about exploration, secrets, puzzles, difficulty and procedural content from the essays and yearly game reviews on the blog of Mark R Johnson.
tags: [game-design, exploration, secrets, puzzles, procedural-generation, level-design, difficulty]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
resource: https://www.markrjohnsongames.com/blog/
sources:
  - { id: posts, resource: urr-blog-reader/site/posts.json }
  - { id: cache, resource: urr-blog-reader/cache }
---

# Summary

The blog of the author of [Ultima Ratio Regum](/references/ultima-ratio-regum.md) also holds essays and long yearly reviews of games that he played.[^posts]
This page keeps what these posts teach about design. Each statement is the opinion of that author and has the date of its post.[^cache]
A helper agent read twelve posts and I checked a sample of its notes against the text.

# Design lessons

**Generated dungeons: "Bloodborne, PCG, and the Unknowable" (2016-11-26)**

- A good dungeon needs two things: the player does not know what is round the corner, and the player trusts that it has a meaning.
- Generation gives the first thing only when the content is interesting. It does not give the second thing.
- The Chalice Dungeons of Bloodborne failed for him. They had a small set of rooms, standard corridors, and special rooms that were too rare and came too late.
- A dead end with no good reward teaches the player to stop exploring. A generator must make no dead ends, or put value in each one.
- A place that shows a balcony with no way to it breaks a promise.
- Mystery needs things that the game holds back, and a sense of age.
- His good example is the Abyss of [Dungeon Crawl Stone Soup](/references/dungeon-crawl-stone-soup.md): fixed hand-made parts mixed with generated parts, and a fiction that explains why the place changes.

**First-person levels: "Perfect Dark Retrospective" (2014-07-27)**

- Almost each locked door leads somewhere: in a later mission on the same map, at a higher difficulty, or after an unusual action. A locked door becomes a thing to remember.
- Three missions use parts of one map that overlap. A door that was locked in mission one is the exit in mission three.
- An act in one level has a result in the next level, and the game never explains it.
- A higher difficulty adds other areas and objectives, not only stronger enemies.
- The safe hub is attacked later. The player knows the place, and this gives urgency.
- Against disorientation, make regions different or make levels linear. Only one of the two is necessary.

**Secrets and stakes: "Westworld and Immersive Games" (2017-01-14)**

- The idea of a deeper game below the surface game attracts players. A rumour of a secret changes how people play.
- Make situations that feel dangerous and closed, but always keep a hidden way out.
- Freedom with no result turns a world into a show. Something to lose gives meaning.

**Other essays**

- A new player took a blue bar for health. Signs such as "red is health" come only from games, so a designer must not assume them (2017-05-15).
- In a contest for generated Minecraft settlements, he praised variety inside one clear style, rooms with furniture, and details that imply a story, such as a generated town chronicle. He criticised generators that ignore the terrain (2021-08-18).
- An old fighting game wrote a news report after each fight from about four templates. This cheap record made the game seem to watch the player (2025-08-03).
- A generated record of what the player did is better than a written quest journal, because it also covers acts that nobody planned (2025-08-03).
- A puzzle that is generated for each player makes a community share methods and not answers (2025-08-03).

**From the yearly reviews**

| Game | Lesson that he draws | Post |
|---|---|---|
| Outer Wilds | Knowledge is the only key. A log records what was found and shows that more exists, but not where to go. A cheap restart keeps exploration attractive. | 2022-06-11 |
| La-Mulana | A hard "what?" is good and a hard "where?" is bad. He proposes a hint that names an area and says nothing about the puzzle. | 2022-12-31 |
| Tunic | Secrets in plain sight reward the player who looks. A manual in an invented language is a second game. | 2025-01-05 |
| Return of the Obra Dinn | The game confirms answers in groups of three, which limits guessing. A choice between two can be forced. | 2025-12-20 |
| Antichamber | The player could not tell a dead end from a puzzle. Give a local reset and show the state. | 2021-01-17 |
| HyperRogue | Each land has only two or so special elements, but they connect tightly. Death in one hit is fair because the rules are clear. | 2022-06-11 |
| Environmental Station Alpha | A key that leads directly to a second lock frustrates. Do not test a solved cipher again. | 2024-01-06 |
| Nuclear Throne, Enter the Gungeon | A death that the player did not see come, and an easy repeated start, make permadeath dull. | 2022-06-11, 2024-01-06 |
| Infra Arcana | Death from ignorance frustrates. Death from an error is acceptable. | 2025-12-20 |
| Returnal | The game announced its "hidden" content with a message, which spoiled the secret. | 2025-01-05 |
| Cryptic crosswords | A small set of clue types that the solver knows turns the impossible into a skill. | 2025-12-20 |

# Where we used it

- No local experiment cites these essays. They are context for the advisors.
- [ambition](/experiments/ambition.md) found the same lesson about feedback in play: the player must see what an action did.

# Ideas for Amendment 3D

- Each new room must hold something. Do not accept a change that adds an empty dead end.
- Let a later world open a door that an earlier world showed as locked. The player remembers the door across versions.
- Keep rare things rare: one special object for each world is stronger than five.
- After each run, write two generated sentences about what the adventurer did. The result panel of the shell can show them.
- Make a puzzle hard in "what to do", never in "where it is". The journal can name the room.
- Use a small, fixed set of clue types and tell the player the types.
- Give each room one distinct feature (a light colour, a door shape), because repeated stone textures disorient in first person.
- Do not announce a secret on the HUD. Let the adventurer find it.

[^posts]: `posts`
[^cache]: `cache`
