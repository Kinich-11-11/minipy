'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { zipRead, zipWrite } = require('../../_work/sb3lib.js');
const { validate } = require('../validate.cjs');
const patch = require('../patches/report-repairs-round20.cjs');
const cleanup = require('../patches/reference-frame-cleanup.cjs');

const [input, output] = process.argv.slice(2);
assert(input && output, 'Usage: node v5/tools/build-report-repairs-round20.cjs INPUT.sb3 OUTPUT.sb3');
assert.notEqual(path.resolve(input), path.resolve(output));
const digest = data => createHash('sha256').update(data).digest('hex');
assert.equal(digest(fs.readFileSync(input)),
  '8a5a94e671404ad6c8c0ce7c4f7cdaadfc524faaae84b08fdb1c605eb5db7808',
  'Round 20 requires the Round 19 build');

const entries = zipRead(input);
const entry = entries.find(item => item.name === 'project.json');
const project = JSON.parse(entry.data);
const changes = {
  repairs: patch.apply(project),
  references: cleanup.apply(project)
};
validate(project, entries);
project.meta.agent = 'MiniPy v5.4 / common regression repairs round20';
entry.data = Buffer.from(JSON.stringify(project));
zipWrite(entries, output);
console.log(JSON.stringify({
  changes,
  sha256: digest(fs.readFileSync(output)),
  bytes: fs.statSync(output).size
}, null, 2));
