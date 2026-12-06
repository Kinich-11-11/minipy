'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { zipRead, zipWrite } = require('../../_work/sb3lib.js');
const { validate } = require('../validate.cjs');
const patch = require('../patches/traceback-console.cjs');
const [input, output] = process.argv.slice(2);
assert(input && output, 'usage: node v5/tools/build-traceback-console.cjs INPUT.sb3 OUTPUT.sb3');
assert.notEqual(path.resolve(input), path.resolve(output));
const hash = (buf) => createHash('sha256').update(buf).digest('hex');
assert.equal(hash(fs.readFileSync(input)), 'fdb36118e559104f6a6be500b98a8012540c50c6cb56e99e36b27018c9c8b0d9',
  'requires the v5.4 round13 scrollbar build');
const entries = zipRead(input), entry = entries.find(e => e.name === 'project.json'), project = JSON.parse(entry.data);
const changes = patch.apply(project);
validate(project, entries);
project.meta.agent = 'MiniPy v5.4 / traceback console';
entry.data = Buffer.from(JSON.stringify(project));
zipWrite(entries, output);
console.log(JSON.stringify({ changes, sha256: hash(fs.readFileSync(output)), bytes: fs.statSync(output).size }, null, 2));
