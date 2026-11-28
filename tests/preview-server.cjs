'use strict';
// Patch 1.11.4: the preview server serves pages/ and no longer serves docs/.
const assert = require('node:assert');
const http = require('node:http');
const path = require('node:path');
const { spawn } = require('node:child_process');

const port = 20000 + Math.floor(Math.random() * 20000);
const child = spawn('python3', [path.join(__dirname, '..', 'scripts', 'preview-server.py'), '--port', String(port)], { stdio: ['ignore', 'pipe', 'inherit'] });
const get = p => new Promise((resolve, reject) => http.get({ host: '127.0.0.1', port, path: p }, res => { res.resume(); resolve(res.statusCode); }).on('error', reject));

child.stdout.once('data', async () => {
  try {
    const expected = { '/': 200, '/pages/help.html': 200, '/assets/theme.js': 200, '/docs/index.md': 404, '/docs/': 404, '/pages/../package.json': 404, '/.git/config': 404 };
    for (const [p, status] of Object.entries(expected)) assert.strictEqual(await get(p), status, `${p} returns ${status}`);
    console.log('PASS: preview server serves pages and blocks docs.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    child.kill();
  }
});
