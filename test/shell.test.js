// Tests for the keys of the shell. The rules are in public/keys.js, which has no DOM. The page and shell.js are checked as text.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../server/config.js';
import { TAB_KEYS, TYPING, CONTROL, shortcut } from '../public/keys.js';

const TABS = ['play', 'world', 'settings', 'chat'];
// The page with the start panel: the Play tab shows, no run is active, and the focus is on the page.
const idle = { typing: false, control: false, dialog: false, phase: 'idle', tab: 'play', tabs: TABS, ready: true, draft: false };
const key = (k, more = {}) => ({ key: k, code: /^\d$/.test(k) ? 'Digit' + k : k.length === 1 ? 'Key' + k.toUpperCase() : k, ...more });

test('Enter enters the world from the start panel, and does nothing at each other place', () => {
  assert.deepEqual(shortcut(key('Enter'), idle), { action: 'enter' });
  // In a text field, in a dialog, on a button or a link, and during a run, Enter is not a key of the shell.
  assert.equal(shortcut(key('Enter'), { ...idle, typing: true }), null);
  assert.equal(shortcut(key('Enter'), { ...idle, dialog: true }), null);
  assert.equal(shortcut(key('Enter'), { ...idle, control: true }), null);
  assert.equal(shortcut(key('Enter'), { ...idle, phase: 'running', ready: false }), null);
  // In another tab, or before the view loaded, Enter does nothing.
  for (const tab of ['world', 'settings', 'chat']) assert.equal(shortcut(key('Enter'), { ...idle, tab }), null);
  assert.equal(shortcut(key('Enter'), { ...idle, ready: false }), null);
  // A modifier key, a held key and a text input method are not Enter.
  for (const more of [{ ctrlKey: true }, { altKey: true }, { metaKey: true }, { shiftKey: true }, { repeat: true }, { isComposing: true }]) assert.equal(shortcut(key('Enter', more), idle), null);
});

test('Enter starts a new run from the result panel only when no change can get lost', () => {
  const over = { ...idle, phase: 'over' };
  assert.equal(shortcut(key('Enter'), { ...over, draft: true }), null, 'a draft is open: a new run loses it');
  assert.deepEqual(shortcut(key('Enter'), { ...over, draft: false }), { action: 'enter' });
  assert.equal(shortcut(key('Enter'), { ...over, draft: false, typing: true }), null);
  assert.equal(shortcut(key('Enter'), { ...over, draft: false, control: true }), null);
});

test('one digit selects each tab, and no hotkey operates in a text field, in a dialog or during a run', () => {
  assert.deepEqual(TAB_KEYS, { play: '1', world: '2', settings: '3', chat: '4' });
  for (const t of TABS) {
    assert.deepEqual(shortcut(key(TAB_KEYS[t]), idle), { action: 'tab', name: t });
    // From each tab, and from the result panel, with or without a draft.
    assert.deepEqual(shortcut(key(TAB_KEYS[t]), { ...idle, tab: 'settings', phase: 'over', draft: true }), { action: 'tab', name: t });
    // With the focus on a button or a tab, a digit still selects the tab: a button has no use for a digit.
    assert.deepEqual(shortcut(key(TAB_KEYS[t]), { ...idle, control: true }), { action: 'tab', name: t });
    assert.equal(shortcut(key(TAB_KEYS[t]), { ...idle, typing: true }), null);
    assert.equal(shortcut(key(TAB_KEYS[t]), { ...idle, dialog: true }), null);
    assert.equal(shortcut(key(TAB_KEYS[t]), { ...idle, phase: 'running' }), null);
    // With a modifier key, the digit belongs to the browser or to the system.
    for (const more of [{ ctrlKey: true }, { altKey: true }, { metaKey: true }, { shiftKey: true }, { repeat: true }]) assert.equal(shortcut(key(TAB_KEYS[t], more), idle), null);
  }
  // A layout that gives another character for the digit key with no Shift: the place of the key counts.
  assert.deepEqual(shortcut({ key: '&', code: 'Digit1' }, idle), { action: 'tab', name: 'play' });
  // A user who is not an administrator has no Chat tab: its key does nothing.
  assert.equal(shortcut(key('4'), { ...idle, tabs: ['play', 'world', 'settings'] }), null);
  assert.equal(shortcut(key('5'), idle), null);
});

test('a hotkey of the shell is not a key of a run, and each key of a run does nothing in the shell', () => {
  const runKeys = ['w', 'a', 's', 'd', 'q', 'e', 'f', 'Shift', 'Escape', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  for (const k of runKeys) {
    assert.equal(shortcut(key(k), idle), null, `the key ${k} does nothing in the shell`);
    assert.ok(!Object.values(TAB_KEYS).includes(k) && k !== 'Enter');
  }
  // Each hotkey is one digit, and no two tabs have the same one.
  assert.equal(new Set(Object.values(TAB_KEYS)).size, TABS.length);
  for (const d of Object.values(TAB_KEYS)) assert.match(d, /^[1-9]$/);
  // A missing or wrong event does not throw.
  for (const ev of [null, undefined, {}, { key: 5 }, { key: null }]) assert.doesNotThrow(() => shortcut(ev, idle));
  assert.equal(shortcut(key('1'), null), null);
});

test('the page shows each hotkey at its tab, and the shell uses the rules of keys.js', () => {
  const html = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(ROOT, 'public', 'shell.js'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'public', 'shell.css'), 'utf8');
  for (const t of TABS) {
    const tag = html.match(new RegExp(`<button role="tab" id="t-${t}"[^>]*>`));
    assert.ok(tag, `the tab ${t} is a button with the role "tab"`);
    assert.ok(tag[0].includes(`aria-keyshortcuts="${TAB_KEYS[t]}"`), `the tab ${t} names its key for a screen reader`);
  }
  // The shell adds the key to the tip of each tab, and it reads each key press through shortcut().
  assert.match(js, /import \{[^}]*shortcut[^}]*\} from '\/keys\.js'/);
  assert.match(js, /dataset\.tip = `\$\{b\.dataset\.tip\}\\nKey: \$\{TAB_KEYS\[t\]\}`/);
  assert.match(js, /shortcut\(e, \{/);
  // The two start buttons are buttons, so the Tab key gets to them, and the start button names Enter.
  assert.match(js, /h\('button', \{ class: 'btn primary', type: 'button', id: 'btn-enter', 'aria-keyshortcuts': 'Enter'/);
  assert.match(js, /h\('button', \{ class: 'btn', type: 'button', id: 'btn-again'/);
  // The focus is visible: the page has a ring for each element, a dark ring on the light panel, and a ring for a tab.
  assert.match(css, /:focus-visible \{ outline: 3px solid var\(--brass\)/);
  assert.match(css, /\.panel :focus-visible \{ outline-color: var\(--ink\); \}/);
  assert.match(css, /\.tabs \[role=tab\]:focus-visible \{/);
  // The lists of elements are selectors that a browser can read: no empty part.
  for (const sel of [TYPING, CONTROL]) for (const part of sel.split(',')) assert.ok(part.trim().length > 0);
  assert.ok(TYPING.includes('textarea') && TYPING.includes('input') && CONTROL.includes('button') && CONTROL.includes('a[href]'));
});
