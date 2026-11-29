'use strict';
// Record is the last control in "Review and record", and the optional questions come before it.
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

const start = html.indexOf('<h2 id="current-selection-heading"');
assert.ok(start > -1, 'Review and record heading exists');
const end = html.indexOf('</section>\n\n  <section id="recordConfirmation"', start);
assert.ok(end > start, 'Review and record section is followed by the confirmation');
const section = html.slice(start, end);

const position = id => {
  const at = section.indexOf(`id="${id}"`);
  assert.ok(at > -1, `${id} is inside Review and record`);
  return at;
};
const record = position('recordButton');
for (const id of ['appropriatePanel', 'expectedIntensityPanel', 'actualIntensityPanel', 'sensationsPanel', 'tagsPanel', 'valuesPanel', 'bucketPanel', 'entryNoteSection', 'entryComment']) {
  assert.ok(position(id) < record, `${id} comes before Record in the page order`);
}

// Record is the last control: no input, button, select, textarea, link or summary follows it, except Reset selection in the same group.
const after = section.slice(record + 'id="recordButton"'.length);
const controls = [...after.matchAll(/<(button|input|select|textarea|a|summary)\b[^>]*>/g)].map(match => match[0]);
assert.strictEqual(controls.length, 1, 'only Reset selection follows Record');
assert.match(controls[0], /id="resetButton"/, 'Reset selection is the only control after Record');

// The Add detail after Record behaviour is gone.
for (const gone of ['addDetailSection', 'addDetailHeading', 'skipToAddDetail', 'saveDetailButton', 'detailEntry', 'closeAddDetail']) {
  assert.ok(!html.includes(gone), `${gone} is removed`);
}

// Tim's decisions stay: Record uses aria-disabled, and Record keeps focus after saving.
assert.match(html, /recordButton\.setAttribute\('aria-disabled'/, 'Record uses aria-disabled');
assert.match(html, /\.button-grid button\[aria-pressed="true"\]::before/, 'selected step buttons keep the tick');
assert.match(html.match(/lastRecordedEntry = entry;[\s\S]*?\n\}\);/)[0], /recordJustSaved = true;[\s\S]*recordButton\.focus\(\);/, 'Record flags a successful save and keeps focus on Record as the fallback');
// Tim, 2026-11-28 (Q-EW14 a): after a successful save focus moves to the search box, replacing Q-EW2 a.
assert.match(html, /const saved = recordJustSaved;[\s\S]*?if \(saved && !input\.disabled && input\.getClientRects\(\)\.length\) input\.focus\(\);/, 'focus moves to the search box after a successful save');

// Capture settings stay at the top of the entry panel.
assert.ok(html.indexOf('id="capture-settings"') < html.indexOf('id="visual-wheel"'), 'Capture settings stay at the top');

// Edit mode still loads the saved answers into the questions.
assert.match(html.match(/function prepareEntry\([\s\S]*?\n}/)[0], /clearEntryForm\(\);[\s\S]*renderValues\(entry\.values \|\| \[\]\);/, 'edit mode loads saved values');
console.log('PASS: Record is last in Review and record, optional questions come first, Add detail is removed.');
