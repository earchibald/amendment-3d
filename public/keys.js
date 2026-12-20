// The keys of the shell: the hotkeys of the tabs, and Enter for the start of a run.
// This file has no DOM and no Node API, so the browser and a test in Node can both use it. The shell (shell.js) gives it facts, and it gives one decision.
// The keys of a run are not here. The view of the world reads them: W, A, S, D, Q, E, F, Shift, the arrow keys and Escape.

// One digit for each tab, in the order of the tabs in the top bar.
// A digit with no modifier key is not a key of a run, and no usual browser has a shortcut for it.
// With Ctrl, Alt or the command key, a digit selects a tab of the browser in some browsers. Thus a hotkey of the shell has no modifier key.
export const TAB_KEYS = { play: '1', world: '2', settings: '3', chat: '4' };

// The elements that have their own use for Enter or for a typed character. A hotkey does nothing while one of them has the focus.
export const TYPING = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]';
export const CONTROL = 'button, a[href], summary, [role=button], [role=tab], [role=link], [role=menuitem], [role=option]';

// Decides what a key press does in the shell. It returns { action: 'tab', name }, { action: 'enter' } or null.
//   ev: the fields of the keyboard event: key, code, ctrlKey, altKey, metaKey, shiftKey, repeat, isComposing.
//   at: the facts of the page at the time of the key press:
//     typing    true when the focus is in a text field.
//     control   true when the focus is on a button, a link, a tab or a similar control. That control has its own use for Enter.
//     dialog    true when a dialog is open, or when the focus is in one.
//     phase     'idle' (the start panel shows), 'running' (the user walks) or 'over' (the result panel shows).
//     tab       the name of the tab that shows.
//     tabs      the names of the tabs that this user has.
//     ready     true when the start panel or the result panel shows and the world can start.
//     draft     true when the result panel holds a change that is not in the queue and not waived. A new run loses that change.
export function shortcut(ev, at) {
  if (!ev || !at) return null;
  if (ev.ctrlKey || ev.altKey || ev.metaKey || ev.repeat || ev.isComposing) return null;
  // During a run, each key belongs to the world. A dialog and a text field keep their keys.
  if (at.phase === 'running' || at.typing || at.dialog) return null;
  if (ev.key === 'Enter') {
    // Shift+Enter is not Enter. A control with the focus has its own use for Enter: the browser gives it a click.
    if (ev.shiftKey || at.control || at.tab !== 'play' || !at.ready) return null;
    if (at.phase === 'idle') return { action: 'enter' };
    // In the result panel, Enter starts a new run only when no change can get lost.
    if (at.phase === 'over' && !at.draft) return { action: 'enter' };
    return null;
  }
  if (ev.shiftKey) return null;
  for (const [name, digit] of Object.entries(TAB_KEYS)) {
    // "code" is the place of the key on the keyboard. It finds the digit also on a layout that needs Shift for digits.
    if (ev.key !== digit && ev.code !== 'Digit' + digit) continue;
    return (at.tabs || []).includes(name) ? { action: 'tab', name } : null;
  }
  return null;
}
