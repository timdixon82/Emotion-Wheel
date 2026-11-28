'use strict';
// Patch 1.11.4: Undo keeps the entry when saving fails, and focus visits the values panel.
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function handler(startMarker) {
  const at = html.indexOf(startMarker);
  assert.ok(at > -1, `${startMarker} exists`);
  return html.slice(at, html.indexOf('\n});', at));
}

for (const [marker, retry] of [["undoRecordButton.addEventListener('click'", 'Undo'], ["undoDeleteButton.addEventListener('click'", 'Undo delete']]) {
  const body = handler(marker);
  assert.match(body, /const originalEntries = logEntries;/, `${marker}: keeps the original list`);
  const tryAt = body.indexOf('try {');
  assert.ok(tryAt > -1 && body.indexOf('saveLog()') > tryAt, `${marker}: saveLog runs inside try`);
  const catchBody = body.slice(body.indexOf('catch (error)'));
  assert.match(catchBody, /logEntries = originalEntries;/, `${marker}: restores the list on failure`);
  assert.match(catchBody, new RegExp(`liveStatus\\.textContent = .*Choose ${retry} to try again`), `${marker}: announces the failure once`);
  assert.match(catchBody, /return;/, `${marker}: stops before rendering as if it worked`);
  assert.ok(body.indexOf('renderAll()') > body.indexOf('return;'), `${marker}: success path renders after the failure return`);
}
// Pending undo state is only cleared after a successful save.
const del = handler("undoDeleteButton.addEventListener('click'");
assert.ok(del.indexOf('deletedEntryForUndo = null') > del.indexOf('catch (error)'), 'delete undo state survives a failed save');
const rec = handler("undoRecordButton.addEventListener('click'");
assert.ok(rec.indexOf('lastRecordedEntry = null') > rec.indexOf('catch (error)'), 'record undo state survives a failed save');

// Focus follows page order: tags, values, bucket, then the note.
const fn = html.match(/function focusNextRecordingControl[\s\S]*?\n\}/)[0];
const order = ['tagsPanel', 'valuesPanel', 'bucketPanel', 'entryComment'].map(id => fn.indexOf(id));
assert.ok(order.every(n => n > -1), 'focus function covers tags, values, bucket and note');
assert.deepStrictEqual([...order].sort((a, b) => a - b), order, 'focus order matches page order');
const dom = ['tagsPanel', 'valuesPanel', 'bucketPanel'].map(id => html.indexOf(`<div id="${id}"`));
assert.deepStrictEqual([...dom].sort((a, b) => a - b), dom, 'panels are in the same order in the page');

console.log('PASS: undo failure handling and values focus order.');
