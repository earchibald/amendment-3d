---
type: Guide
title: The Amendment 3D wiki
description: What this wiki holds, who reads it, and the rules for a new page.
tags: [meta]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T04:20:00Z }
---

# What this wiki is

This directory is a knowledge bundle in the [Open Knowledge Format 0.2](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md).
Each page is a markdown file with a YAML block at its top.
The wiki has two jobs:

1. It collects what the owner learned about game design in the other projects in `~/Code`.
2. It holds the lore and the implementation notes of Amendment 3D.

The readers are the advisors (Claude, Antigravity and Hermes), the implementor (Claude Code) and the owner.
An advisor reads the wiki before it gives a suggestion for a change.

# Where to start

- An advisor with little space reads [the advisor brief](/advisor-brief.md) only. The server sends it to each advisor and limits its size: `node tools/brief.js` gives the size.
- [index.md](/index.md) lists each page with one line.
- [topics](/topics/) holds one page for each design subject. Each topic page gives the lessons and links to the evidence.

# Directories

| Path | Content | Who writes it |
|---|---|---|
| `topics/` | One page for each design subject, across all sources. | A session in a terminal |
| `experiments/` | One page for each project of the owner that is a game or holds game design. | A session in a terminal |
| `references/` | One page for each external game, text or body of research that the projects use. | A session in a terminal |
| `lore/` | The canon of the world of Amendment 3D. | The implementor, with each change to the world |
| `implementation/` | How the game is built and what a change can do. | The implementor, when it changes |
| `design/` | The design guide: the style of each thing that a player sees, hears or reads, and the sketchbook. Start at [the design guide](/design/design-guide.md). | The implementor, with each change to a design; the owner |
| `design/images/` | The images of the design guide. This is the only directory with image files. | The same |
| `tools/reindex.py` | It writes each `index.md` and checks the bundle. | Seldom changed |

# Rules for a page

- The file name is lowercase with hyphens. A page in `experiments/` has the name of its project directory.
- The YAML block has `type`, `title`, `description`, `tags`, `status` and `generated`. Each value is on one line.
- `sources` lists the files that the page comes from. The paths are relative to `~/Code`.
- A link to another page starts at the root of the wiki: `[amendment](/experiments/amendment.md)`.
- Write in Simplified Technical English: one idea in each sentence, active voice, about 20 words.
- Write only what the sources say. Mark a guess as a guess.
- Never write a secret, a key, a password, an e-mail address or the name of a person who is not a public author.
- After a change, run `python3 wiki/tools/reindex.py`. It must print `OK`. Add a line to `log.md`.

# Rules for the design guide

- A page in `design/` has the rules that are true in the newest world. It gives the number, the colour or the name of the function, and the world that showed the design first.
- A part with no content says "Empty for now". Do not remove its heading.
- The sketchbook is not canon. It holds the ideas that we kept and the ideas that we did not keep, each with its reason and its world.
- An image is in `design/images/`. Prefer an SVG file that comes from the numbers of the code. A picture of the 3D view must be a real screenshot, not a drawing that pretends to be one.
- The table of the pages and the list of the empty parts are in [the design guide](/design/design-guide.md). Keep them current.

# Rules for lore

- A fact is canon only when a built world shows it. The page names the world that showed it first.
- A page in `lore/` has three parts: what is canon, what is open, and what a change must not contradict.
- A change can add canon. A change can answer an open question. A change that contradicts canon must say so in its text.
- Ideas that are not built go in the part "Open questions", not in the canon.
