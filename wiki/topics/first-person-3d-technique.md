---
type: Topic
title: First-person 3D technique in three.js
description: Numbers and methods from the owner's earlier three.js work that a change to the view can use.
tags: [topic, threejs, first-person, rendering, performance]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T05:00:00Z }
---

# Summary

The owner built a first-person descent in three.js before (the Deep, in The Works). Its numbers are a tested start for Amendment 3D, which also draws its textures on a canvas.

Each lesson comes from the pages that its line names. Those pages give the sources in the projects.

# Lessons

1. Room scale of the Deep: chambers 4 m apart, rooms of 3.1 m, the eye at 1.45 m, a horizontal field of view of about 100 degrees. Evidence: [s1-battle](/experiments/s1-battle.md).
2. Step-and-turn movement there uses tweens: a turn of 250 ms, a step of 350 ms, a bob of 0.045 m. A reduced-motion mode ends each tween at once. Evidence: [s1-battle](/experiments/s1-battle.md).
3. Lamp and fog: a spotlight on the camera, with black linear fog that ends just after the reach of the lamp. Evidence: [s1-battle](/experiments/s1-battle.md).
4. Textures: UVs in metres, one cache of textures and materials by key, seeded variants of one wall drawing, one ramp of five colours for each region, decals drawn on a canvas. Evidence: [s1-battle](/experiments/s1-battle.md).
5. Performance: render on demand, a pixel ratio of 2 at most, merged static geometry, pooled particles, instanced debris, a bloom threshold that only lets emissive things glow. Evidence: [s1-battle](/experiments/s1-battle.md).
6. Unlit stone is black, and a creature gets its own light. Evidence: [agent-adventures-2](/experiments/agent-adventures-2.md).
7. ml-maze uses three.js for a maze with agents, and checks reachability when the player builds a wall. Evidence: [ml-maze](/experiments/ml-maze.md).
8. Sound: short made sounds with restraint. Callouts in the arena went from about 42 to about 8 for each match. Evidence: [s1-battle](/experiments/s1-battle.md), [hide-and-seek](/experiments/hide-and-seek.md).

The limits of the view are on the page [what a change can do](/implementation/what-a-change-can-do.md).

# What this means for a change to Amendment 3D

- Amendment 3D moves freely with W, A, S and D, not by steps. The tween numbers apply to doors, lids and panels, not to the walk.
- A change that adds a second region can give it its own colour ramp and its own sound, so the player knows where they are.
- A change that adds many equal things (bricks, bones, coins) should say "many", and the implementor can use instancing.
- Ask for a reduced-motion behaviour when a change adds camera movement.
