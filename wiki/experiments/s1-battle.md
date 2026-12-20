---
type: Experiment
title: S1 Arena and The Works
description: A three.js robot arena with timed traps, and a branch that adds The Works, a larger game with a first-person descent through a dungeon of twelve levels.
tags: [three-js, first-person, dungeon-crawl, arena, traps, lighting, canvas-texture, web-audio, playtest-by-model, design-book]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: readme, resource: s1-battle/README.md }
  - { id: gitlog, resource: s1-battle/.git }
  - { id: arena-scene, resource: s1-battle/src/render/scene.ts }
  - { id: deep, resource: s1-battle/.claude/worktrees/api-service/docs/works-book/src/deep.md }
  - { id: offices, resource: s1-battle/.claude/worktrees/api-service/docs/works-book/src/offices.md }
  - { id: decisions, resource: s1-battle/.claude/worktrees/api-service/docs/works-book/history/DECISIONS.md }
  - { id: open, resource: s1-battle/.claude/worktrees/api-service/docs/works-book/src/open.md }
  - { id: crawl-scene, resource: s1-battle/.claude/worktrees/api-service/works/places/deep/crawl/scene.ts }
  - { id: crawl-view, resource: s1-battle/.claude/worktrees/api-service/works/places/deep/crawl/view.ts }
  - { id: art, resource: s1-battle/.claude/worktrees/api-service/works/art/README.md }
  - { id: hatch, resource: s1-battle/.claude/worktrees/api-service/works/art/hatch.ts }
project: ~/Code/s1-battle
relevance: high
---

# Overview

The branch `main` holds S1 Arena. Four robots fight in a 3D arena that the player watches from an orbit camera.[^readme]
The arena has a pit, two kill saws and three traps. Each hazard runs on its own clock.[^readme]

The branch `works-prototype` holds The Works. It is a company-town game with seven places.[^decisions]
One place is the Deep: twelve levels below a factory, which the player sees in first person.[^deep]
Another place is the Offices: a stealth night with a watchman and no fights.[^offices]
A design book states the rules. A decision record states each decision, its reason and its evidence.[^decisions]

The design book says that no person has played The Works. All its figures come from scripts and models.[^open]

# Design decisions

## The Deep (first-person descent)

| Decision | Reason |
|---|---|
| A level is a fixed plan of about 16 chambers on a grid. The player moves one chamber at a time. | The plan fills in as the player goes. A plan stays the same for a full era, so a chart keeps its value.[^deep] |
| At each chamber the player chooses: go on, or go up. The cab has 18 cells and each chamber uses one cell. | A descent that wanders comes up short. The resource makes the way back a decision.[^deep] |
| Each door that is not charted gives a tell: score marks (a fight), dust (a cache), a chalk arrow (a refuge), a draught (the shaft down), quiet (a passage). | The player chooses the road from what the lamp shows and from what comes through each doorway.[^deep] |
| A refuge banks the carried loot. A wreck loses all loot that is not banked. | The risk is bounded, and the player decides when to bank.[^deep] |
| The twelve levels are four horizons of three. Each horizon has one rule of its own (plentiful caches, a tide, a hot floor, no plan and no light). | One new rule for each horizon gives variety without many systems.[^deep] |
| Each horizon rule has a lever that the player can work for one cell (sluice, damper wheel, roof props). | The lever moves the hazard. It does not remove it: the sluice drains the low galleries and floods the refuge roads.[^deep] |
| A higher grade of kit is a different rule with a cost, never the same rule with a larger number. | The lamp grades show this: forecast one beat, then show the floor timer for one cell fewer.[^deep] |
| The first fight is a taught set piece. A strip of three sentences says what to try. | In the first build, Level 1 fights were won with no order given. A follower of the strip wins 80 in 100; silence wins 49.[^deep][^decisions] |
| After a fight, one line marks the single beat where another order would have done most. | The player gets something to do differently next time.[^deep] |
| For the first 21 whistles each place shows only what the player can act on. A check fails the build above 90 named things. | A judge counted about 157 named things in the first hour, where about 20 are necessary.[^decisions] |

## First-person three.js technique in the Deep

- Grid spacing is 4 m between chamber centres. A chamber is 3.1 m wide inside. The gallery between two chambers is 0.9 m long.[^crawl-scene]
- The room is 2.8 m high and the eye is at 1.45 m. The fourth horizon uses 2.15 m and 1.28 m to feel low.[^crawl-scene]
- The eye stands 0.55 m behind the chamber centre. Thus the player sees the object on the far wall whole.[^crawl-scene]
- The horizontal field of view is about 100 degrees. The vertical value is clamped from 60 to 84 degrees for each window shape.[^crawl-scene]
- Movement is a tween, not free motion: a turn takes 250 ms, a step takes 350 ms with a head bob of 0.045 m. Both use an ease-in-out curve.[^crawl-scene]
- The arrow keys step and turn. Each act has one letter key (B bank, M mend, O open a cache).[^crawl-view]
- The lamp is a `SpotLight` on the camera (intensity 12, angle 0.66, penumbra 0.9), plus a small `PointLight` for spill and an ambient light of 0.06.[^crawl-scene]
- The reach of the lamp is the draw distance. Black linear fog starts about 2 m before the reach and ends about 2.8 m after it.[^crawl-scene]
- All walls use `MeshLambertMaterial`. The UVs are set in metres (2 m for each repeat), so a wall of any size keeps the scale of the texture.[^crawl-scene]
- Textures and materials are cached by key. One wall plate makes many walls through a seeded variant (mirror, roll, soot, scratches).[^crawl-scene][^art]
- One colour ramp of five steps for each horizon tints each surface. Water blue and warning red are kept for water and hot plate only.[^crawl-scene]
- A full-screen pass draws darkness as cross-hatching, so objects still read in the dark.[^hatch]
- The scene renders on demand. It renders continuously only while something moves.[^crawl-scene]
- A `still` option, set by the reduced-motion preference of the browser, makes each tween end at once.[^crawl-scene][^crawl-view]

## The arena (third-person three.js)

- Each trap gives a telegraph before it fires: a vent ring blinks for 1 s, the launch pad charges for 1.6 s, a shock plate arcs for 2 s.[^readme]
- Trap timing is a pure function of the fight time, so a headless simulation gives the same result.[^readme]
- All sound on `main` is synthesized with the Web Audio API, with no asset files.[^readme]
- Bloom has a threshold of 1.45, so only emissive parts glow and lit paint does not.[^arena-scene]
- Static parts of a robot are merged for each material. Draw calls went from about 75 to about 40 for each robot.[^gitlog]
- Particles use a pool with no allocation in a frame. Debris is one `InstancedMesh`.[^gitlog]
- Collision uses oriented boxes that agree with the drawn mesh. Circles let the corners clip into each other.[^gitlog]

# What worked and what did not

- Comic callouts fired about 42 times in a match. New rules cut them to about 8, with a pause of 4 s between them.[^readme]
- The change to box collisions raised the win share of the ram to 35%. Its damage was cut by about 30% to correct this.[^gitlog]
- In the Offices, six versions and twelve blind playtests by models did not make the watchman feared without unfair losses.[^decisions]
- A machine with no orders wins 32 fights in 100. With a simple rule of thumb it wins 68. Thus the orders of the player have value.[^open]
- A descent with a neighbour is too easy on the deep levels: a pair wins about 92 fights in 100 on Levels 7 to 12.[^open]
- Five words (lamp, plate, card, cells, bond) each name two things. The book lists this as a weak point for a new player.[^open]
- A script chooses by pay and is never bored. The book says that scripts show nothing about whether a visit is worth the time.[^open]

# References that it uses

- A reader of Schell's "The Art of Game Design" proposed the theme of the Company and the weekly hearing.[^decisions]

# Ideas for Amendment 3D

- Give each door a tell that the adventurer can see or hear before the door opens: scratches, dust, a draught, a hum. The Deep draws its chalk marks on a canvas and uses them as wall decals.
- Make the lamp reach equal to the fog distance. A better lamp then changes how far the adventurer sees, which is a clear change for one run.
- Add a refuge room that banks what the adventurer carries. A death then loses only the loot that is not banked. The entrance stays the safe ending.
- Add one room rule with a lever that moves a hazard and does not remove it, for example a sluice that drains one corridor and floods another. The designer must keep one dry path to the entrance.
- Give each trap a telegraph of 1 to 2 s, and make its timing a pure function of the run time. This agrees with the seeded simulation.
- Set texture UVs in metres and cache each canvas texture by key. Use a seeded variant so one wall drawing gives many walls.
- After a run, show one line that names the moment where another choice had the largest effect.
- Count the named things that a new player meets, and keep the count low. Do not let one word name two things.

[^readme]: s1-battle/README.md
[^gitlog]: `git log` of s1-battle (commits a84035a, 402f746, 136b241)
[^arena-scene]: s1-battle/src/render/scene.ts
[^deep]: docs/works-book/src/deep.md on branch `works-prototype`
[^offices]: docs/works-book/src/offices.md on branch `works-prototype`
[^decisions]: docs/works-book/history/DECISIONS.md on branch `works-prototype`
[^open]: docs/works-book/src/open.md on branch `works-prototype`
[^crawl-scene]: works/places/deep/crawl/scene.ts on branch `works-prototype`
[^crawl-view]: works/places/deep/crawl/view.ts on branch `works-prototype`
[^art]: works/art/README.md on branch `works-prototype`
[^hatch]: works/art/hatch.ts on branch `works-prototype`
