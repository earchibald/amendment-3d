---
okf_version: "0.2"
---

# Start here

* [The Amendment 3D wiki](README.md) - What this wiki holds, who reads it, and the rules for a new page.
* [Advisor brief](advisor-brief.md) - The short digest for an advisor: the game, the canon, the limits, and the strongest lessons from the owner's earlier games.

# Topics

One page for each design subject, with the lessons from all sources.

* [A world that changes after each run](topics/a-world-that-changes.md) - How the earlier projects kept a game sound and interesting while its rules or its world changed.
* [Danger and creatures](topics/danger-and-creatures.md) - How to add danger that a player can read and learn, in a game whose ending has no loser.
* [First-person 3D technique in three.js](topics/first-person-3d-technique.md) - Numbers and methods from the owner's earlier three.js work that a change to the view can use.
* [Generated places and the way out](topics/generation-and-reachability.md) - How the dungeon projects generate rooms and prove that the player can always get through.
* [Lore and history in the world](topics/lore-and-history-in-the-world.md) - How the projects make a place feel that it has a past, and how a player finds that past.
* [Puzzles, doors and riddles](topics/puzzles-doors-and-riddles.md) - Rules for a puzzle that is fair, has one answer, and that a headless check can prove.
* [Signals, light and instruments](topics/signals-light-and-instruments.md) - How to tell the player about nearness, danger and direction without a number that solves the game.
* [Stakes, rewards and pacing](topics/stakes-rewards-and-pacing.md) - What gives a run interest when the ending has no winner and no loser.
* [Tests, gates and playtests](topics/tests-and-playtests.md) - What automatic checks proved in the earlier projects, and what only a person found.

# Lore

The canon of the world of Amendment 3D.

* [Orla Venn](lore/orla-venn.md) - The mapmaker who went into the stone room one month before the first run and did not come out.
* [The camp of Orla Venn](lore/the-camp.md) - The stair behind the east archway of the Survey Gallery, and the low room at its foot with a dish of coal, a bedroll, a satchel with a flint and steel, a tally of 26 coal strokes, two chalk drawings and a way into the dark.
* [The Draught Room](lore/the-draught-room.md) - The third room, east of the Listening Chamber, with two pits, three pedestals, a shelf for the lantern, the coal that shows in the dark, and a door to a place that no change has built.
* [The Listening Chamber](lore/the-listening-chamber.md) - The second room, at the end of the dark passage, with the lantern of Orla Venn, her chalk words, and the Listener, the first adversary.
* [The Shaft Head](lore/the-shaft-head.md) - The way behind the east archway of the camp, and the room at its end with a shaft, a stone curb, the rope of Orla Venn that answers two pulls, her chalk drawing of the rope and an open eye, and the brass tube with her note: she is alive, below.
* [The stone room](lore/the-stone-room.md) - The first room of the world, with its entrance, torches, lectern, three stone eyes and the slab in the north wall.
* [The Survey Gallery](lore/the-survey-gallery.md) - The fourth room, east of the Draught Room, with the draught that blows the lantern out, the survey table and sheet of Orla Venn, the sealed shaft to the north and a way into the dark.
* [The three sightings](lore/the-three-sightings.md) - The first puzzle: three stone eyes that open to a look from the lectern, and the slab that sinks when the third eye opens.

# Implementation

How the game is built and what a change can do.

* [How Amendment 3D is built](implementation/overview.md) - The parts of the game, the path of a change from a run to a new world, and where the exact rules are.
* [What a change can do](implementation/what-a-change-can-do.md) - The technical limits and the existing building blocks that an advisor must know before it suggests a change.

# Design

The design guide: the style of each thing that a player sees, hears or reads, and the sketchbook.

* [Design guide - start here](design/design-guide.md) - The one source for the style of Amendment 3D: how to use the guide, its pages, the rule that keeps it current, and the list of the parts that are still empty.
* [Geometry](design/geometry.md) - The sizes that repeat in the world: the walls, the openings, the passages, the furniture and the ranges, with the floor plan of world 18.
* [Light](design/light.md) - The table LIGHT of the view, the lamps of the world, the shadows, the dark and the exposure, and the bloom.
* [Line art and designs on things](design/line-art.md) - The eyes, the chalk of Orla Venn, the carved draught lines, the coal, the pages and the soot: how the code draws each one, where it is, what it means, and the rules for a new design.
* [Materials and textures](design/materials-and-textures.md) - How the world makes stone, wood, iron, brass and glass with no image file, the scale of a texture, and the rules for a new material.
* [Palette](design/palette.md) - Each colour of the world and of the shell, with its value, its use and its meaning, and the rules for a new colour.
* [Sketchbook](design/sketchbook.md) - The soft part of the design guide: sketches, wireframes, ideas that we kept and ideas that we did not keep, each with its reason and its world.
* [Sound](design/sound.md) - Each made sound of the world, how the code makes it, its character, and the rules for a new sound.
* [Text in the world and in the HUD](design/text-and-hud.md) - The prompts, the parchment panel, the compass, the start line and the fonts, with the rules for the wording of a text.
* [The shell](design/shell.md) - The look of the page around the world: the top bar and the tabs, the panels, the buttons, the colours, the focus ring and the keys.
* [The taste of the owner](design/taste.md) - What the owner said about style in the changes and in the chat, as rules for a designer: restraint, visual hints with no words, and a dark that is not black.

# Experiments

The owner's game projects: decisions, results, ideas.

* [agent-adventures (Python engine)](experiments/agent-adventures.md) - A tick-based crypt roguelike in which LLM agents are the players and persons watch the run in a browser viewer. (relevance: high)
* [agent-adventures (Unreal port)](experiments/agent-adventures-2.md) - The Unreal Engine 5.8 version of agent-adventures, in which AI characters explore a generated crypt in 3D while the player watches. (relevance: high)
* [Amendment](experiments/amendment.md) - A card game for one human against an AI opponent in which the winner of each game amends the rules and Claude Code implements the amendment as a new versioned ruleset. (relevance: high)
* [evolving-rpg](experiments/evolving-rpg.md) - A turn-based grid dungeon game that proposes a new rule after each run, tests the rule with exploiter bots, and lets only the player ratify it. (relevance: high)
* [Hearth (hamlet)](experiments/hamlet.md) - A colony simulation in one HTML file where primal gods make the valley, people decide for themselves, and the player is a god who sets goals and gives fire. (relevance: high)
* [maze-solver (the Dungeon)](experiments/maze-solver.md) - A dungeon-exploration game server that AI agents play in first person without coordinates, improved by an automatic loop of play, feedback and release. (relevance: high)
* [S1 Arena and The Works](experiments/s1-battle.md) - A three.js robot arena with timed traps, and a branch that adds The Works, a larger game with a first-person descent through a dungeon of twelve levels. (relevance: high)
* [The Living Delve (ambition)](experiments/ambition.md) - A systemic dungeon crawler in Godot 4 where a generated history decides the content of each dungeon floor and a pure-data simulation runs the world. (relevance: high)
* [auto-battler](experiments/auto-battler.md) - Design and market research for a single-player phone auto-battler whose rules are changed between sessions by language models, with no code written yet. (relevance: medium)
* [DCSS decision ladder](experiments/dcss-multi-agent.md) - A tiered AI player for Dungeon Crawl Stone Soup in which a fast layer plays and harder decisions go up to larger models and to the person. (relevance: medium)
* [Grimoire (Arcade idle RPG)](experiments/grimoire.md) - The idle RPG inside a personal notebook app, in which an on-device model writes new floors and a template and a puzzle solver check all generated content. (relevance: medium)
* [Hide & Seek](experiments/hide-and-seek.md) - An iOS puzzle game in which the player finds a hidden friend on a grid with compass hints before the turns run out. (relevance: medium)
* [ml-maze (Maze Brains)](experiments/ml-maze.md) - Two browser toys in which Q-learning critters learn a maze, one in 2D and one as a 3D swarm of three tribes that share one table of knowledge each. (relevance: medium)
* [Agent Kumite](experiments/agent-kumite.md) - A match format and a deterministic harness in which six AI agents play a free-for-all with alliances, votes and tasks, made as a benchmark that must also be a show. (relevance: low)
* [Other finds from the workspace](experiments/other-finds.md) - Small game-design finds from projects of the owner that are not games of the dungeon type, with one section for each project. (relevance: low)

# References

External games, texts and research that the projects use.

* [AI Town](references/ai-town.md) - A demo of LLM-driven characters who live in a small town, used by the owner as the warning example of a sandbox without stakes.
* [Auto-battler market](references/auto-battler-market.md) - The auto-battler and idle hybrid games that the auto-battler project studied in November 2026, and the design rules that separate the games that lasted from the games that died.
* [Corpse and grave mechanics](references/corpse-and-grave-mechanics.md) - What games give a player who finds the place of an earlier death, as surveyed for the evolving-rpg project.
* [Dungeon Crawl Stone Soup](references/dungeon-crawl-stone-soup.md) - A turn-based roguelike dungeon crawler that the owner uses as the test game for a tiered AI player.
* [Dwarf Fortress](references/dwarf-fortress.md) - A simulation game by Bay 12 Games that generates a world with a history; the owner studied version 0.47.04 from its data files and public documents.
* [Game taste of the owner](references/owner-game-taste.md) - The genres and games that the owner has and plays most, read from the Game Codex library as signals of design preference.
* [Idle and incremental design](references/idle-and-incremental-design.md) - Structures and formulas of idle games that the auto-battler research collected, with the "unfolding" structure as the part that fits a game that changes.
* [Labyrinth (board game)](references/labyrinth-board-game.md) - A board game with a maze of shifting tiles and hidden goals in sequence, which the owner studied for a dungeon that changes during play.
* [Level-design skill](references/level-design-skill.md) - A general skill for coding agents that gives rules of thumb for level structure, pacing, guidance of the player and difficulty.
* [LLM-generated game content](references/llm-generated-game-content.md) - Games and research papers in which a language model makes rules or content at run time, and the lessons that the auto-battler research took from them.
* [Marinara Engine](references/marinara-engine.md) - An open-source platform for AI chat, roleplay and game-master play, which the evolving-rpg project studied for its practice with model output that enters game state.
* [Moria (1983)](references/moria.md) - An early roguelike with a town, shops and a descent by stairs, which the owner used as the model for a loot economy.
* [Nomic](references/nomic.md) - A game by Peter Suber from 1982 in which a change of the rules is a legal move of the game.
* [Roguelike map generation survey](references/roguelike-map-generation-survey.md) - Methods that classic roguelike games use to make floors, and what the evolving-rpg project took from them, with measured numbers.
* [Rule vocabulary prior art](references/rule-vocabulary-prior-art.md) - Games and research that show how a set of rules or rule words can grow and stay readable, as surveyed in the evolving-rpg project.
* [SaltyBet](references/saltybet.md) - A permanent stream of fights between computer-controlled characters on which viewers bet a play currency, used by the owner as evidence for return habits.
* [SillyTavern and the RPG Companion extension](references/sillytavern.md) - A chat front end for LLM role-play and an extension that adds game trackers to it, studied by the owner for lore injection and tracked state.
* [Social deduction and negotiation games](references/social-deduction-games.md) - Party, board and television formats with hidden roles, votes and betrayal that the Agent Kumite research used as models for its match design.
* [The Art of Game Design - A Book of Lenses](references/the-art-of-game-design.md) - A game design book by Jesse Schell whose numbered "lenses" the owner used as a queue of design experiments.
* [The Art of Game Design lenses](references/art-of-game-design-lenses.md) - The numbered design lenses from the book by Jesse Schell, which two local projects use as named measures of game quality.
* [Twitch Plays Pokemon](references/twitch-plays-pokemon.md) - A 2014 stream in which a crowd controlled one Pokemon game through chat, used by the owner as evidence for what makes a watched game engaging.
* [Ultima Ratio Regum](references/ultima-ratio-regum.md) - A roguelike by Mark R Johnson with no combat focus, where the player explores a generated world of cultures and solves generated riddles to find hidden things.
* [Unlimited Possibilities Framework (UPF)](references/unlimited-possibilities-framework.md) - A Rust desktop role-playing workbench in which an LLM narrates and proposes events and an engine applies them, studied by the owner as a pattern library.
* [URR author: design essays and game reviews](references/urr-design-essays.md) - Design lessons about exploration, secrets, puzzles, difficulty and procedural content from the essays and yearly game reviews on the blog of Mark R Johnson.
* [URR: procedural generation of cultures and lore](references/urr-procedural-generation.md) - How Ultima Ratio Regum generates civilizations, religions, relics, books, statues, names and buildings so that one culture is visible in all its things.
* [URR: riddles, quests, keys and the journal](references/urr-riddles-and-quests.md) - How Ultima Ratio Regum generates riddle quests, map clues, padlocks, keys, a player journal and a tutorial, and how it keeps each generated puzzle fair.

# History

* [log](log.md) - Changes to this wiki, newest first.
