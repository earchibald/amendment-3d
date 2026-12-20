---
type: Reference
title: Marinara Engine
description: An open-source platform for AI chat, roleplay and game-master play, which the evolving-rpg project studied for its practice with model output that enters game state.
tags: [llm, model-output, approval, proposals, failure-handling, provenance, reference-project]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T03:10:00Z }
sources:
  - { id: marinara, resource: evolving-rpg/docs/research/2026-07-25-marinara-engine-as-reference.md }
resource: https://github.com/Pasta-Devs/Marinara-Engine
---

# Summary

Marinara Engine is a local-first platform with three modes: conversation, roleplay, and a game mode with an AI game master.[^marinara]
The evolving-rpg project wrote a research note on it in July 2026. All statements here come from that note.[^marinara]
The note says that the platform has no event log, no determinism and no replay. Its value is operational: about 3,300 commits of experience with models that write into persistent game state.[^marinara]
The licence is AGPL-3.0. The note says "read it, do not copy it".[^marinara]

# Design lessons

- **Parse model output with a ladder.** First plain JSON. Then remove code fences. Then find balanced JSON regions in prose, last first. Then repair commas, comments and open brackets. Then unwrap JSON that is inside a JSON string.[^marinara]
- **Truncated is not malformed.** Truncated output needs a retry with more room. Malformed output needs repair and then a new request.[^marinara]
- **A proposed edit needs an anchor that the engine can verify.** Each edit carries the exact old text. If the old text is not present, the engine discards the edit and does not guess.[^marinara]
- **Proposals go stale.** The target can change between the draft and the approval. The platform marks such an edit as stale. An override adds text and does not replace text that no longer matches.[^marinara]
- **The approval has three answers: Accept, Regenerate, Discard.** The player can edit before the accept. An approval raises the version of the target and writes a history entry.[^marinara]
- **Graduated approval.** Cheap changes go through with no question. Expensive changes always stop for approval, and the player cannot turn this off.[^marinara]
- **Do not save while agents still run.**[^marinara]
- **A failure has a class.** The platform names nine: context limit, timeout, rejection, authentication, concurrency limit, rate limit, connection, invalid response, tool error. Each class needs a different answer. A retry after a content rejection wastes a call. A fallback after a rate limit wastes a call that was paid.[^marinara]
- **The engine commits, the model narrates.** "The AI cannot move the story merely by narrating that the party went somewhere." The location of record is in engine state.[^marinara]
- **Each generated item has a provenance label**: from the source text, inferred, or added by the AI. The label shows before the commit.[^marinara]
- **Generation never touches live state.** A draft goes to a preview, then to a working copy, then to an enable step, then to a save.[^marinara]
- **Two channels of data.** Each location has a public description and private notes for the AI only.[^marinara]
- **Bound the inputs of a generator.** The prompt takes at most 10 locations and 12 characters.[^marinara]

The note also says where the platform is not a model: it has no unit tests, and its state follows the prose. In evolving-rpg the mechanics resolve first and the prose follows.[^marinara]

# Where we used it

- [evolving-rpg](/experiments/evolving-rpg.md): the note compares the approval surface with its own "Forge" (accept, edit, reject) and finds the same policy: automatic for names, ratified for rules.[^marinara]
- [amendment](/experiments/amendment.md) met two of the same problems with no reference to this platform: an agent answer with no JSON object, and a proposal whose rule number was stale when it was implemented. This comparison is an observation of the researcher.

# Ideas for Amendment 3D

1. A change in the queue can go stale: an earlier change can remove the thing that it refers to. The implementor must read the newest world first and say when the text no longer fits.
2. The notes of a world can label each feature: asked by the player, inferred by the implementor, or added by the implementor.
3. Give the player a "Regenerate" answer for an advisor suggestion, not only use or ignore.
4. Sort advisor failures by class and show the class. A timeout needs a retry, and a refusal does not.
5. Keep private notes for the implementor apart from the text that the player sees, for example for a secret that the world must not show yet.
6. A character in the world must never narrate a change of the world that the simulation did not make.

[^marinara]: evolving-rpg/docs/research/2026-07-25-marinara-engine-as-reference.md
