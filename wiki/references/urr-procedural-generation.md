---
type: Reference
title: "URR: procedural generation of cultures and lore"
description: How Ultima Ratio Regum generates civilizations, religions, relics, books, statues, names and buildings so that one culture is visible in all its things.
tags: [ultima-ratio-regum, procedural-generation, cultures, religions, lore, names, world-building]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
resource: https://www.markrjohnsongames.com/blog/
sources:
  - { id: posts, resource: urr-blog-reader/site/posts.json }
  - { id: cache, resource: urr-blog-reader/cache }
---

# Summary

This page is a summary of the development blog of [Ultima Ratio Regum](/references/ultima-ratio-regum.md), from the local copy of 151 posts.[^posts]
It covers how the game generates cultures and their things. Each statement has the date of its post. All statements come from the cached posts.[^cache]
A helper agent read the posts and I checked a sample of its notes against the text.

The world generator makes civilizations of three kinds: feudal, nomadic and tribal (post of 2020-12-27).
Each feudal nation has a preferred shape (square, circle, octagon, cross or diamond), flag colours and policies.
These few values go into almost each other generator (posts of 2021-06-12 and 2021-08-31).

# Design lessons

**Shared culture parameters**

- The shape of a nation appears on throne tops, shield centres, weapon hilts, chest lids, shrine outlines, beds and the road plan of a university (posts of 2021-06-12, 2021-08-31 and 2024-09-01).
- Thus the player learns to read the origin of a thing from its shape and its colour (posts of 2021-06-12 and 2023-02-25).
- Almost each item has three quality levels. A low item has no mark. A medium item has the national shape. A high item adds gold symbols and flag colours (post of 2021-08-31).
- The author builds each generator in a test program with random inputs. Then he replaces each random input with the real value of the civilization (post of 2021-12-06).

**What each generator uses**

| Thing | Parameters | Post |
|---|---|---|
| Throne | Shape of the nation; gold, silver or platinum, rarely jade, lapis or ivory; the back repeats the motif of the coin | 2021-06-12 |
| Book | Eight types (religious, cult, philosophy, novel, history, biography, deaths, language); the spine shows the flag colours | 2021-10-26 |
| Written thing by culture | Feudal nations have books, nomads have scrolls with a seal, tribal nations have tablets with generated damage | 2024-07-21 |
| Cult | A nation with cults has 3 to 5; each one worships an animal, a place, a building or a thing in the sky | 2021-05-20, 2021-12-31 |
| Religion | Five categories: normal, demonic, Lovecraftian, animal, pantheon; each has a loyalty rule, two rewards, a punishment for leaving and forbidden things | 2023-04-01 |
| Rank in a religion | Four ranks from acolyte to high priest; a higher rank gives a better reward | 2023-08-07, 2024-06-30 |
| Pantheon | 4 to 7 gods on one theme; each god has a colour that returns on altars and relics | 2023-09-09 |
| Relic | Each religion selects one archetype, then generates the image and the name of each relic | 2023-06-03, 2023-12-19 |
| Prayer | An address, a request and a body; nine topics for each religion | 2024-03-23 |
| God statue | Torso, head and base parts combine to about four million results | 2023-07-12 |
| Mask | One group of people for each kind: cult, spy, battle, tribal, punishment | 2024-03-23, 2024-09-21 |
| Speech | Ten topics, three moods, one obsession for each person; facts from far away arrive wrong | 2026-08-04 |

**Principles that the author states**

- Each generated thing must be able to appear in a clue. Names and objects are data for riddles (posts of 2024-03-23 and 2024-05-19).
- Archetypes must differ strongly from each other, and each archetype needs large variation inside it (post of 2023-02-25).
- Force difference inside one world. A "do not generate similar" pool limits the relics of one type (post of 2023-12-19).
- Make rare types frequent enough to be found. He raised the rare religion types from about one fifth to one third, and each world has at least one of each (posts of 2023-04-01 and 2024-04-28).
- A rare result gives the player a feeling of a special find (post of 2023-09-09).
- Not each generator needs billions of results (post of 2021-10-26).
- Each new layer shows the next empty layer. Fill the gaps: name the farms, the slums, the oases, the roads and the junctions (posts of 2022-11-02, 2024-05-19 and 2024-06-30).
- Information must arrive quietly inside other content, not as a marked clue (post of 2023-09-30).
- A rule of a religion must be a clear act, such as "do not enter this shop type". A rule that the player must obey all the time becomes a grind (post of 2023-04-01).
- Put layouts in one data dictionary. More than 2000 building layouts moved into one dictionary so that clues can refer to them (post of 2026-09-12).
- Make flavour messages from the culture and the nearby buildings, with a guard against repeats (posts of 2022-11-29 and 2023-01-07).

**What did not work**

- Flails, text on bottle labels, skull relics and human faces on small statues did not read well as generated images (posts of 2021-05-29, 2021-08-31, 2023-12-19 and 2024-09-21).
- Lovecraftian gods had free-form looks. He cut them to ten look archetypes so that a statue could show one (post of 2024-04-28).

# Where we used it

- [hamlet](/experiments/hamlet.md) uses a related idea with other means: each land feature keeps the mark of the god that made it, and names come from a lost tongue.
- [ambition](/experiments/ambition.md) gives each culture its own layout algorithm and its own rule of decay.
- Neither project cites URR in its files. The links are my comparison.

# Ideas for Amendment 3D

- Give the world a builder culture with three values: one shape, two colours, one motif. Use them on each door, torch holder, floor tile and book.
- Add a second culture in a later change. The adventurer can then tell which rooms are older from the shapes.
- Give found objects three quality levels that differ by visible marks only. All textures are drawn on a canvas, so this costs no image file.
- Generate a relic for the room: one archetype, a generated name, and one sentence about its religion in the journal.
- Name each room and each corridor. A later riddle can then refer to the name.
- Add a small set of gods, each with one colour. A coloured light in a room then tells whose room it is.
- Keep the layouts of rooms as data in `MAP`, so a clue can point at "the room with the octagon floor".

[^posts]: `posts`
[^cache]: `cache`
