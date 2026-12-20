---
type: Design
title: The shell
description: The look of the page around the world: the top bar and the tabs, the panels, the buttons, the colours, the focus ring and the keys.
tags: [design, shell, interface, keyboard]
status: stable
generated: { by: amendment-3d/claude-fable-5-2, at: 2026-12-20T20:00:00Z }
sources:
  - { id: css, resource: amendment-3d/public/shell.css }
  - { id: html, resource: amendment-3d/public/index.html }
  - { id: keys, resource: amendment-3d/public/keys.js }
  - { id: guide, resource: amendment-3d/CLAUDE.md }
---

# What the shell is

- The shell is the page around the world: the sign-in, the top bar with four tabs, the start panel, the result panel, the World tab, the settings and the chat.[^html]
- The shell is stable. A change to the world does not change it.
- Its look comes from the sibling project Amendment: a dark table, ivory cards, ink and brass.

# The colours

The colours are variables in `public/shell.css`.[^css] The [palette](/design/palette.md) has the full table.

- The page is almost black (`--rim`). The text on it is `--text`.
- A panel with content to read is ivory (`--ivory`) with ink text (`--ink`).
- Brass (`--brass`, `#f0a843`) is the one accent: the main button, the line below the tab that shows, the focus ring, the top edge of a panel.

# The parts

| Part | Look |
|---|---|
| Name of the game | Bodoni Moda, 26 points, bold. The letters "ment" are brass and lighter. |
| Tab | Text with no box. The tab that shows has a brass line of 3 points below it and bold text. The other tabs are muted. |
| Button | A pill with a border of 1.5 points. The main button is brass with ink text. |
| Start panel and result panel | Ivory, 520 or 680 points wide, with a brass top edge of 5 points and round corners of 14 points. The title is in Bodoni Moda, 30 points. |
| Part of the world in the result panel | Since world 49, the result panel can have one part that the view of the world gives: a node below the title and above the text of the ending. The shell gives it a plain block with no frame, and no data. The first use is the field sheet: a parchment of 640 by 440 points with a title above it. The part is not a control: it takes no focus and has no key. |
| Sheet (World tab, Settings) | Ivory, with round corners of 14 points. |
| Strip | A dark panel with a brass left edge of 4 points. It tells the state of the queue. |
| Button that waits | A button whose action runs now stays in the tab order, with `aria-disabled` and half opacity. A second use gives a text that tells the state. A disabled button loses the keyboard focus, so the shell does not use one for this (version 0.20.1, the button "Compact the brief now"). |
| Panel "Autonomous improvement" | The first sheet of the World tab, full width. It has one status line with a tag (off, runs, paused), the three steps, the controls, the notes of the administrator, one row for each cycle, and the ideas for a later step. An idea is a block with a grey left edge of 4 points. The idea with the best rank has a brass edge and the tag "best rank". The name of an author shows only after the review (version 0.21.1). |
| Step pill | A step of a cycle is a small pill with its number: "1 Ideas", "2 Review", "3 Build". The step that the cycle is at has an ink border and bold text. While it runs, the pill is ink with ivory text. |
| Toast | Ivory, with a brass left edge of 5 points. |
| Tooltip | Each control with `data-tip` shows a tip. A tip can have two lines. |
| Crosshair | A small pale dot in the middle of the view. A preference turns it off. |

# The focus

- Each element with the keyboard focus has a ring: 3 points, brass, 3 points away from the element.[^css]
- On an ivory panel, the ring is ink, because brass does not show on ivory and on the brass button (version 0.15.1).
- A tab has its ring inside its area.
- A link "Skip to the content" is the first element of the page.
- A part that an event of the server changes gets new texts in place. The shell does not draw the part again, because that removes the focus (version 0.20.1).

# The keys

The rules are in `public/keys.js`.[^keys]

| Key | Effect | Since |
|---|---|---|
| 1, 2, 3, 4 | Select the tab Play, World, Settings or Chat | 0.15.1 |
| Enter | Enter the world from the start panel. From the result panel, only when no change can get lost. | 0.15.1 |
| Arrow left and right, Home, End | Move between the tabs when a tab has the focus | 0.1.0 |

- A key of the shell does nothing in a text field, in a dialog and during a run.
- Each hotkey shows in the tip of its control and has `aria-keyshortcuts`.
- The keys of a run belong to the world: W, A, S, D, Q, E, F, Shift, the arrow keys and Escape.

# Rules for a change to the shell

1. Each part of the shell that a change touches must be operable with the keyboard, with a focus that the user can see. The mouse look in the 3D view is the exception.[^guide]
2. Use the variables for a colour. Brass is the only accent.
3. A panel with text to read is ivory. A panel with a state is dark.
4. A button is a pill. One panel has one main button.
5. Write each text in Simplified Technical English.
6. A motion obeys "prefers-reduced-motion".
7. The shell draws nothing in the 3D picture apart from the crosshair. The view owns the stage.
8. The shell owns the result panel. A world puts a thing there only through the function `result` of its view, which gives one node or nothing. A world must not reach into the page of the shell in any other way.

# Wireframes of the shell

Empty for now. The [wireframe of the view](/design/images/hud-wireframe.svg) shows the stage during a run. No wireframe shows the start panel, the result panel, the World tab or the Settings. A session that changes one of these parts can add its wireframe to `wiki/design/images/`.

[^css]: `public/shell.css`.
[^html]: `public/index.html`.
[^keys]: `public/keys.js`, with tests in `test/shell.test.js`.
[^guide]: `CLAUDE.md`, the section "A change to the shell or the server".
