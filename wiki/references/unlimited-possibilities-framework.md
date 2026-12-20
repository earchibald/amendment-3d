---
type: Reference
title: Unlimited Possibilities Framework (UPF)
description: A Rust desktop role-playing workbench in which an LLM narrates and proposes events and an engine applies them, studied by the owner as a pattern library.
resource: https://github.com/Gohzio/Unlimited_possibilies_framework
tags: [llm-rpg, engine-owned-state, structured-events, reference-software, negative-example]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: upf, resource: agent-adventures/docs/research/19-upf-deep-dive-2026.md }
  - { id: deep-dive, resource: agent-adventures/sillytavern-deep-dive.md }
  - { id: crosswalk, resource: agent-adventures/docs/research/20-upf-event-taxonomy-crosswalk.md }
---

# Summary

UPF is a desktop application in Rust. One person edits the world, the character and the party, and types free text. A local LLM answers with narrative and a list of events. An engine applies the events to the game state.[^upf]
The owner studied the source code on 2026-05-22 for agent-adventures. The study compiled and started the application and ran its tests. It did not finish a play session, because no local model was reachable.[^upf]
The README of UPF states the principle: "The engine owns game state; the LLM proposes, the engine applies."[^upf]
The verdict of the study: UPF is "a subsystem pattern library, not a product template".[^upf]

# Design lessons

1. **Engine-owned state.** The text of a model is never the game state. The model proposes a change, and the engine decides if the change is valid.[^upf]
2. **Repair-bounds rule.** A step that repairs model output can format, extract or clean. It must not invent an event type that the raw output did not contain. UPF rejects such a repair.[^deep-dive]
3. **Keep unknown events.** When UPF cannot decode an event, it stores it as `Unknown` with the raw text. The evidence stays for debugging, but it does not change the game.[^deep-dive]
4. **Quarantine.** The study adds a rule for the owner's game: model payloads, repaired or not, never become authoritative state in the core loop.[^deep-dive]
5. **Structure does not validate itself.** UPF has typed events and a normalisation pass, and still ships a failing decoder test. A decoder needs test inputs that are malformed, partial and hostile.[^deep-dive]
6. **A large event vocabulary drifts.** UPF has about 50 event types. The study says: add a type only when it has a clear place where it is emitted, a meaning in the log, a value for the viewer and explicit invariants.[^deep-dive]
7. **Narrow event names are better.** `combat.hit` and `move` are better than general `Combat` and `Travel`. Narrow names keep the replay exact.[^deep-dive]
8. **Field locks.** A person can lock a field so that the model must not change it. The study extends this to classes of origin: derived by the engine, set through play, overridden by an operator, locked by the author.[^deep-dive]
9. **Manual edits blur the source of truth.** UPF lets the interface change state directly in some places. The study recommends a sharp line between authored setup, engine events and operator overrides.[^deep-dive]
10. **Do not copy the product shape.** A chat-centred workbench for one person weakens determinism, replay and readability for a watcher.[^upf]

The event list of UPF served as a checklist, not as a list to copy. The study kept these families: boss state, progression (a granted power), quest scaffolding, and unknown-payload storage.[^deep-dive][^crosswalk]

# Where we used it

- [agent-adventures](/experiments/agent-adventures.md): research briefs 19 and 20 and three review rounds.

# Ideas for Amendment 3D

Amendment 3D already follows lesson 1: `step()` is the only function that changes the state, and the view decides nothing.

1. Implementor rule: when a change text from a player is unclear, implement the smaller reading and say so. Do not invent features that the text did not ask for. This is the repair-bounds rule for change requests.
2. Each new event that `step()` returns needs a clear trigger, a text for the view and a check in `audit(S)`.
3. Use narrow event names (`door.opened`, `journal.read`), not general names (`interaction`).
4. Mark parts of the world that later changes must not alter, as a lock. The three fixed points are locks of this kind.
5. A player could propose a "quest line" as data: a short ordered list of goals in `MAP`, which the world reveals one at a time.

[^upf]: agent-adventures/docs/research/19-upf-deep-dive-2026.md
[^deep-dive]: agent-adventures/sillytavern-deep-dive.md, section 7
[^crosswalk]: agent-adventures/docs/research/20-upf-event-taxonomy-crosswalk.md
