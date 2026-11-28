// Release gate: keep the user-facing explanation and data-safety checks in step
// with the version being published. This is intentionally dependency-free so it
// runs in the same CI environment as the browser-data compatibility tests.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = relativePath => fs.readFileSync(path.join(root, relativePath), 'utf8');
const versionSource = read('assets/version.js');
const app = read('index.html');
const help = read('pages/help.html');
const changelog = read('CHANGELOG.md');
const version = versionSource.match(/APP_VERSION = '([^']+)'/)?.[1];

assert.match(version || '', /^\d+\.\d+\.\d+$/, 'APP_VERSION must use major.minor.patch');
assert.match(changelog, new RegExp(`^## ${version.replaceAll('.', '\\.')}\\n`, 'm'), 'The current version needs a changelog entry');

const whatsNew = versionSource.match(/WHATS_NEW = \[([\s\S]*?)\];/)?.[1] || '';
assert.ok((whatsNew.match(/^\s*'/gm) || []).length >= 1, 'assets/version.js needs at least one What\u2019s new line for the current version');
assert.ok(app.includes('assets/whats-new.js?v=' + version), 'index.html must load the What\u2019s new notice script');

for (const file of ['index.html', 'pages/about.html', 'pages/accessibility.html', 'pages/help.html', 'pages/licence.html', 'pages/privacy.html']) {
  const source = read(file);
  assert.match(source, new RegExp(`assets/version\\.js\\?v=${version.replaceAll('.', '\\.')}`), `${file} must request the current version script`);
  // Every local script tag (src under assets/) must carry the current version query.
  for (const tag of source.match(/<script\b[^>]*\ssrc="[^"]*assets\/[^"]*"/g) || []) {
    assert.ok(tag.includes(`?v=${version}"`), `${file}: local script query must be ?v=${version}: ${tag}`);
  }
}

const updateNotice = app.match(/<section hidden id="dataUpgradeDialog"[\s\S]*?<\/section>\n  <p class="intro">/)?.[0] || '';
assert.match(updateNotice, /Multiple values frameworks are here!/i, 'The data-update notice must name the current values-framework feature');
assert.match(updateNotice, /up to five main items from each selected framework/i, 'The data-update notice must explain the per-framework top-five selector');
assert.match(updateNotice, /Stability, Connection, Autonomy, Development and Impact/, 'The data-update notice must name every values theme');
assert.match(updateNotice, /Wisdom, Courage, Humanity, Justice, Temperance and Transcendence/, 'The data-update notice must name every VIA category');
assert.match(updateNotice, /Personalvalu\.es/i, 'The data-update notice must link to values discovery guidance');
assert.match(updateNotice, /VIA/, 'The data-update notice must link to VIA discovery guidance');
assert.match(updateNotice, /existing records and older backups remain supported/i, 'The data-update notice must explain backwards compatibility');

assert.match(help, /Phase 4 also lets you record the values or character strengths involved\./, 'Help must describe Phase 4 values and strengths');
assert.match(help, /one or more frameworks, then up to five main items from each framework/i, 'Help must explain the per-framework top-five selector');
assert.match(help, /Stability, Connection, Autonomy, Development and Impact/, 'Help must name every values theme');
assert.match(help, /Wisdom, Courage, Humanity, Justice, Temperance and Transcendence/, 'Help must name every VIA category');
assert.match(help, /Personalvalu\.es/i, 'Help must link to values discovery guidance');
assert.match(help, /VIA character strengths/, 'Help must link to VIA discovery guidance');

assert.match(app, /const dataSchemaVersion = 5;/, 'The framework release must retain its schema version');
assert.match(app, /if \(version > dataSchemaVersion\)/, 'Newer unsupported datasets must remain protected');
assert.match(app, /save an original backup/i, 'Schema updates must retain the original-backup safeguard');

console.log(`PASS: release readiness for v${version}: update notice, Help, cache references and schema safety are present.`);
