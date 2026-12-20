---
type: Topic
title: Signals, light and instruments
description: How to tell the player about nearness, danger and direction without a number that solves the game.
tags: [topic, exploration, hud, light, hints]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T05:00:00Z }
---

# Summary

The room has a compass since world 3, and each other instrument needs its own change. The dungeon projects learned which signals help and which signals remove the game.

Each lesson comes from the pages that its line names. Those pages give the sources in the projects.

# Lessons

1. A number that changes with each step becomes a compass. Agents climbed a per-step "trend" signal straight to the goal. Evidence: [maze-solver](/experiments/maze-solver.md), [agent-adventures](/experiments/agent-adventures.md).
2. Tell nearness in bands, with words, light or sound. Players praised six "draught" bands. Hide & Seek uses distance bands, not numbers. Evidence: [maze-solver](/experiments/maze-solver.md), [hide-and-seek](/experiments/hide-and-seek.md), [agent-adventures](/experiments/agent-adventures.md).
3. Give each unexplored door a "tell": score marks, dust, a chalk arrow, a draught, quiet. Then the route is a decision from partial information. Evidence: [s1-battle](/experiments/s1-battle.md).
4. Let the scenery carry meaning. In Hide & Seek, the terrain was the largest thing on the screen and said nothing, until a mode made it a distance signal. Evidence: [hide-and-seek](/experiments/hide-and-seek.md).
5. Light is the reveal in 3D. The reach of the lamp can equal the draw distance: a spotlight on the camera, and black fog that ends just after its reach. Evidence: [s1-battle](/experiments/s1-battle.md), [agent-adventures-2](/experiments/agent-adventures-2.md).
6. A thing that makes the light reach farther is an upgrade that the player sees at once. Oil and chalk are resources of this kind. Evidence: [s1-battle](/experiments/s1-battle.md), [maze-solver](/experiments/maze-solver.md).
7. An instrument can be ambiguous, but it must never be false. A text said "weigh the prize" while the game took the prize on entry. Evidence: [maze-solver](/experiments/maze-solver.md).
8. Silence is the worst answer. Each action, also a refused one, must give a result that the player can see. Evidence: [ambition](/experiments/ambition.md), [urr-design-essays](/references/urr-design-essays.md).
9. Most decision moments in a crawl are "something came into view". In 44 logged games: item in view 531, hostile in view 462, junction 8. Evidence: [dcss-multi-agent](/experiments/dcss-multi-agent.md), [dungeon-crawl-stone-soup](/references/dungeon-crawl-stone-soup.md).

# What this means for a change to Amendment 3D

- A new HUD instrument must show a band or a direction, not the answer. The compass shows the look only, and that is correct.
- Good next instruments from the evidence: a lamp or lantern with oil, chalk to mark a wall, a draught that the player hears or sees near an opening.
- A suggestion that makes part of the room dark, and gives the player a light, uses the strongest tool of a 3D view.
- Each use of E must answer, also when nothing opens.
