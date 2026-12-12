'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { zipRead, zipWrite } = require('../../_work/sb3lib.js');
const { validate } = require('../validate.cjs');
const patch = require('../patches/report-repairs-round21.cjs');

const [input, output] = process.argv.slice(2);
assert(input && output, 'Usage: node v5/tools/build-report-repairs-round21.cjs INPUT.sb3 OUTPUT.sb3');
assert.notEqual(path.resolve(input), path.resolve(output));
const digest = data => createHash('sha256').update(data).digest('hex');
assert.equal(digest(fs.readFileSync(input)),
  '881220ab5c6791c232225e1b293b5b7e575988d6c095cbbfa8112ea7122d82cc',
  'Round 21 requires the Round 20 build');

const entries = zipRead(input);
const entry = entries.find(item => item.name === 'project.json');
const project = JSON.parse(entry.data);
const changes = {
  repairs: patch.apply(project),
  numeric: require('../patches/numeric21.cjs').apply(project)
};
validate(project, entries);
project.meta.agent = 'MiniPy v5.4 / common regression repairs round21';
entry.data = Buffer.from(JSON.stringify(project));
zipWrite(entries, output);
console.log(JSON.stringify({
  changes,
  sha256: digest(fs.readFileSync(output)),
  bytes: fs.statSync(output).size
}, null, 2));
