---
type: Reference
title: Social deduction and negotiation games
description: Party, board and television formats with hidden roles, votes and betrayal that the Agent Kumite research used as models for its match design.
tags: [social-deduction, hidden-information, voting, commit-reveal, elimination, tension, pacing]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: report, resource: "agent-researchers/agent-kumite/Agent Kumite.md" }
  - { id: mechanics, resource: agent-researchers/agent-kumite/research_notes/mechanics-and-loop-design.md }
  - { id: tension, resource: agent-kumite/docs/superpowers/specs/tension-director.md }
---

# Summary

The Agent Kumite research report surveys games in which players hide information from each other.[^report]
All statements here come from that report and its notes.

| Reference | What the report takes from it |
|---|---|
| Blood on the Clocktower | A referee (the storyteller) who sees the full truth in a "grimoire". A vote in stages: nomination, second, final vote. False or degraded information for some players. Limited talk time. A small role for players who are out. |
| Diplomacy | Sealed orders that all show at the same time. This removes luck and order effects, so a betrayal is clear. |
| CICERO (an AI that plays Diplomacy) | Keep language and strategy connected in the structure. Alliances form against a shared threat and break when the threat is gone. |
| Werewolf and its AI benchmarks | A private phase and a public phase (night and day). Different roles. A win condition by parity, so tension goes up as the group gets smaller. |
| Among Us | Tasks beside talk. Fake work is a behaviour tell. |
| The Resistance: Avalon | A role that knows more than the others and cannot say it openly. |
| Reality competition shows | An elimination is a staged beat: accusation window, visible threshold, tally, last words. |
| Battle royale and auto-battler games | A structure that tightens with time, so the middle of a match is not flat. |
| AI agent game projects | A stable cast with names and visible model identity, replay archives, and a recap in place of a raw log. |
| Adaptive music practice | Music reacts to state. It does not script a false scene. |

# Design lessons

- A referee view and a player view must be separate by construction.[^report]
- Simultaneous reveal stops the pattern "the fastest player wins the phase".[^mechanics]
- A vote in several steps gives more moments with information than one ballot.[^mechanics]
- Pressure must increase by structure: fewer private messages each round, mandatory nominations later, scarce protection.[^mechanics]
- A participant who is out must still have something to do.[^mechanics]
- A stable alliance of the two strongest players makes the others spectators. The design must add pressure against it.[^mechanics]
- Visible reasoning of an AI is a report by the AI. It is not proof of its plan.[^report]
- Tension cues come from recorded facts only. "When the canonical record is flat, the show stays flat."[^tension]
- A dry presentation can suppress the behaviour that the designer wants to see. Pressure, identity and replay are part of the design.[^report]

# Where we used it

- [agent-kumite](/experiments/agent-kumite.md): the match of 6 agents with 9 phases in each round, the pressure shell and the tension director.[^report][^tension]

# Ideas for Amendment 3D

Amendment 3D has one adventurer and no opponent with a hidden role. These points apply to characters and to drama in the world.

1. A player can propose a character in the world who knows more than it says, and who gives hints only in an indirect way.
2. A player can propose a source of false information: a sign or a journal page that is wrong in one world. The notes must state it, so the advisors know the truth.
3. A player can propose a choice that seals before its result shows, for example two doors that close behind the adventurer. The way to the entrance must stay open.
4. Let pressure increase in steps that the player can see and hear, and let it decrease slowly. Tie each cue to a fact of the world state.
5. Stage the important events of a run as short beats with a start, a reveal and an aftermath, not as an instant change.
6. The advisors (claude, agy, hermes) can act as a stable cast with names and motifs in the World tab, so the player remembers who suggested what.

[^report]: agent-researchers/agent-kumite/Agent Kumite.md
[^mechanics]: agent-researchers/agent-kumite/research_notes/mechanics-and-loop-design.md
[^tension]: agent-kumite/docs/superpowers/specs/tension-director.md
