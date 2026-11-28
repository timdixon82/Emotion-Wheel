'use strict';
// Patch 1.11.5: What's new notice, search layout and the Record focus hand-off.
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const source = read('assets/whats-new.js');
const { decide, KEY } = require('../assets/whats-new.js');

// Decision table.
const base = { seen: null, version: '9.9.9', hasEntries: false, upgradeVisible: false };
assert.strictEqual(decide({ ...base }), 'remember', 'first ever visit: remember, show nothing');
assert.strictEqual(decide({ ...base, hasEntries: true }), 'show', 'existing data and no key: show');
assert.strictEqual(decide({ ...base, seen: '9.9.8' }), 'show', 'older version seen: show');
assert.strictEqual(decide({ ...base, seen: '9.9.9', hasEntries: true }), 'skip', 'same version: skip');
assert.strictEqual(decide({ ...base, seen: '9.9.8', upgradeVisible: true }), 'wait', 'data upgrade dialog first');
assert.strictEqual(decide({ ...base, hasEntries: true, upgradeVisible: true }), 'wait', 'data upgrade dialog first, existing data');
assert.ok(!/personal|email/i.test(KEY), 'key holds no personal data');

// Run the real script against a small fake page.
function run({ store = {}, entries = [], upgradeHidden = true }) {
  const els = {};
  const el = id => (els[id] = els[id] || { id, hidden: true, textContent: '', children: [], listeners: {}, disabled: false,
    appendChild(c) { this.children.push(c); }, addEventListener(t, f) { this.listeners[t] = f; }, focus() { ctx.focused = id; } });
  els.dataUpgradeDialog = { hidden: upgradeHidden };
  const ctx = vm.createContext({
    window: { EMOTION_WHEEL_VERSION: '1.2.3', EMOTION_WHEEL_WHATS_NEW: ['One thing', 'Another thing'] },
    document: { getElementById: el, createElement: () => ({ textContent: '' }) },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } },
    logEntries: entries, focused: null
  });
  vm.runInContext(source.replace("}(typeof window !== 'undefined' ? window : globalThis));", '}(window));'), ctx);
  return { els, store, ctx };
}
let r = run({});
assert.strictEqual(r.els.whatsNewNotice.hidden, true, 'not shown on a first visit');
assert.strictEqual(r.store[KEY], '1.2.3', 'first visit still remembers the version');
r = run({ entries: [{}] });
assert.strictEqual(r.els.whatsNewNotice.hidden, false, 'shown after an update');
assert.strictEqual(r.els.whatsNewList.children.length, 2, 'lists every bullet');
assert.strictEqual(r.store[KEY], undefined, 'key is not saved on show');
assert.match(r.els.liveStatus.textContent, /What’s new in version 1\.2\.3 is at the top of the page/, 'show makes one polite announcement');
assert.strictEqual(r.ctx.focused, null, 'show does not move focus');
assert.match(r.els.whatsNewHeading.textContent, /1\.2\.3/, 'heading names the version');
const reload = run({ entries: [{}], store: r.store });
assert.strictEqual(reload.els.whatsNewNotice.hidden, false, 'reload before dismiss shows it again');
r.els.whatsNewDismiss.listeners.click();
assert.strictEqual(r.store[KEY], '1.2.3', 'dismiss stores only the version');
assert.strictEqual(run({ entries: [{}], store: r.store }).els.whatsNewNotice.hidden, true, 'not shown after dismiss and reload');
assert.strictEqual(r.els.whatsNewNotice.hidden, true, 'dismiss hides the notice');
assert.strictEqual(r.ctx.focused, 'searchInput', 'dismiss moves focus to the search box');
assert.match(r.els.liveStatus.textContent, /closed/, 'dismiss makes one announcement');
r = run({ entries: [{}], store: { [KEY]: '1.2.3' } });
assert.strictEqual(r.els.whatsNewNotice.hidden, true, 'not shown twice for one version');
r = run({ entries: [{}], store: { [KEY]: '1.2.2' }, upgradeHidden: false });
assert.strictEqual(r.els.whatsNewNotice.hidden, true, 'waits while the data upgrade dialog shows');
assert.strictEqual(r.store[KEY], '1.2.2', 'and does not mark the version as seen');

// Markup: after the data upgrade dialog, hidden, labelled, with a real button.
assert.match(html, /<\/section>\n  <p class="intro">[^\n]*<\/p>\n  <section hidden id="whatsNewNotice" aria-labelledby="whatsNewHeading"[^>]*>[\s\S]*?<button type="button" id="whatsNewDismiss">/, 'notice markup follows the intro');
assert.match(html, /#dataUpgradeDialog, #whatsNewNotice \{/, 'notice reuses the existing dialog tokens');

// Search layout (option A): grid, stacked at 22.5rem, smaller indents at 40rem, no wrapping flex.
assert.match(html, /\.result-row \{ display: grid; grid-template-columns: minmax\(0, 1fr\) auto;/, 'result row is a two column grid');
assert.ok(!/\.result-row \{[^}]*flex-wrap/.test(html), 'result row no longer wraps');
assert.match(html, /\.result-select:only-child \{ grid-column: 1 \/ -1; \}/, 'a result with no description takes the full row');
assert.match(html, /@media \(max-width: 22\.5rem\) \{\s*\.result-row \{ grid-template-columns: minmax\(0, 1fr\);/, 'stacked at the narrowest widths');
assert.match(html, /@media \(max-width: 40rem\) \{[\s\S]*?level-middle \{ margin-left: \.5rem; \}[\s\S]*?level-outer \{ margin-left: 1rem; \}/, 'smaller indents on narrow screens');
const rowAt = html.indexOf("row.className = 'result-row'");
const built = html.slice(rowAt, html.indexOf('function runSearch', rowAt));
assert.ok(built.indexOf('row.appendChild(b)') > -1 && built.indexOf('row.appendChild(b)') < built.indexOf('row.appendChild(t)'), 'Tab order: result then Description');

console.log('PASS: what’s new notice, search layout and Record focus hand-off.');
